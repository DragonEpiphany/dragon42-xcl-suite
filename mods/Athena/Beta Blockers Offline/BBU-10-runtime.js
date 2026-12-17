/* Beta Blockers: Offline - detector runtime.
 *
 * Loads onnxruntime-web and the Hotscreen YOLOX detector from the mod's own
 * asset folder and turns an <img> or <video> into a list of boxes.
 *
 * Why the runtime is fetched and injected instead of shipped as a .js file:
 * the mod loader concatenates every .js in the archive into one strict-mode
 * Function body, so a top-level `var ort` would never reach window. The
 * files are shipped with a .bin suffix (served as octet-stream) and injected
 * as an inline <script>, where a top-level var is a global again.
 *
 * Pre and post-processing are a straight port of tools/detect.py. When the
 * overlay looks wrong, run the same frame through that script first: same
 * boxes means the port is fine and the model is what it is.
 */
;(function () {
  "use strict";

  var NS = window.XCLBB;
  if (!NS) return;

  var SIZE = 320;
  var STRIDES = [8, 16, 32];
  var PAD_GREY = 114;
  var NMS_IOU = 0.45;

  var ASSETS = {
    ortJs: "ort/ort.webgpu.min.js.bin",
    ortMjs: "ort/ort-wasm-simd-threaded.asyncify.mjs.bin",
    ortWasm: "ort/ort-wasm-simd-threaded.asyncify.wasm",
    model: "model/hs-yx-real-320-fp32.onnx",
  };

  function assetUrl(rel) {
    try {
      return new URL("img/xclbb/" + rel, document.baseURI).href;
    } catch (e) {
      return "img/xclbb/" + rel;
    }
  }

  /* Grid tables for the raw YOLOX head: 40x40 + 20x20 + 10x10 = 2100 cells. */
  var GRID = (function () {
    var gx = [], gy = [], st = [];
    for (var s = 0; s < STRIDES.length; s++) {
      var stride = STRIDES[s];
      var n = SIZE / stride;
      for (var y = 0; y < n; y++) {
        for (var x = 0; x < n; x++) {
          gx.push(x);
          gy.push(y);
          st.push(stride);
        }
      }
    }
    return { x: gx, y: gy, s: st, n: gx.length };
  })();

  var state = {
    status: "idle", // idle | loading | ready | failed
    backend: null, // "webgpu" | "wasm"
    error: null,
    reason: null, // when failed: "file" | "tainted" | "assets" | "other"
    session: null,
    inputName: null,
    outputName: null,
    lastMs: 0,
    avgMs: 0,
    runs: 0,
    busy: false,
  };
  NS.runtime = state;

  var loadPromise = null;

  function fetchBytes(url) {
    return fetch(url, { credentials: "same-origin" }).then(function (r) {
      if (!r.ok) throw new Error("fetch " + url + " failed: " + r.status);
      return r.arrayBuffer();
    });
  }

  function fetchText(url) {
    return fetch(url, { credentials: "same-origin" }).then(function (r) {
      if (!r.ok) throw new Error("fetch " + url + " failed: " + r.status);
      return r.text();
    });
  }

  function injectScript(text) {
    var s = document.createElement("script");
    s.id = "xclbb-ort";
    s.textContent = text;
    document.head.appendChild(s);
  }

  function loadOrt() {
    if (window.ort && window.ort.InferenceSession) return Promise.resolve();
    return Promise.all([
      fetchText(assetUrl(ASSETS.ortJs)),
      fetchText(assetUrl(ASSETS.ortMjs)),
      fetchBytes(assetUrl(ASSETS.ortWasm)),
    ]).then(function (parts) {
      injectScript(parts[0]);
      if (!window.ort) throw new Error("onnxruntime did not define window.ort");
      var mjsUrl = URL.createObjectURL(
        new Blob([parts[1]], { type: "text/javascript" }),
      );
      var env = window.ort.env;
      env.wasm.numThreads = 1; // no COOP/COEP headers here, so no SharedArrayBuffer
      env.wasm.wasmPaths = { mjs: mjsUrl, wasm: assetUrl(ASSETS.ortWasm) };
      env.wasm.wasmBinary = parts[2];
      env.logLevel = "error";
    });
  }

  function createSession(modelBytes) {
    var ort = window.ort;
    var tryProviders = function (list) {
      return ort.InferenceSession.create(modelBytes, {
        executionProviders: list,
        graphOptimizationLevel: "all",
      });
    };
    var webgpuOk = typeof navigator !== "undefined" && !!navigator.gpu;
    var first = webgpuOk ? ["webgpu"] : ["wasm"];
    return tryProviders(first)
      .then(function (s) {
        state.backend = first[0];
        return s;
      })
      .catch(function (err) {
        if (first[0] === "wasm") throw err;
        console.warn("[BBU] WebGPU session failed, falling back to WASM:", err);
        return tryProviders(["wasm"]).then(function (s) {
          state.backend = "wasm";
          return s;
        });
      });
  }

  /* Loads everything once. Safe to call repeatedly; the promise is shared. */
  NS.load = function () {
    if (loadPromise) return loadPromise;
    state.status = "loading";
    NS.emit("runtime", state);
    loadPromise = loadOrt()
      .then(function () {
        return fetchBytes(assetUrl(ASSETS.model));
      })
      .then(function (bytes) {
        return createSession(new Uint8Array(bytes));
      })
      .then(function (session) {
        state.session = session;
        state.inputName = session.inputNames[0];
        state.outputName = session.outputNames[0];
        // Warm up: the first WebGPU run compiles shaders and can take a
        // second or two; better here than on the first bare breast.
        var zeros = new Float32Array(3 * SIZE * SIZE);
        var feeds = {};
        feeds[state.inputName] = new window.ort.Tensor("float32", zeros, [1, 3, SIZE, SIZE]);
        return session.run(feeds);
      })
      .then(function () {
        state.status = "ready";
        NS.emit("runtime", state);
        NS.log("runtime ready on", state.backend);
      })
      .catch(function (err) {
        state.status = "failed";
        state.error = String((err && err.message) || err);
        state.reason = classify(err);
        console.error("[BBU] runtime failed to load:", err);
        NS.emit("runtime", state);
        throw err;
      });
    return loadPromise;
  };

  /* Why it cannot run here, in words the settings tab and the in-game notice
   * can show. "file" is the big one: a game opened straight from a folder
   * runs under file://, where Chrome blocks fetch() of local files AND
   * blocks reading pixels back from a local image, so neither the runtime
   * nor the detector can work. The fix is Chrome's own switch for exactly
   * that, or running the game through the mod loader's server. */
  function classify(err) {
    var msg = String((err && err.message) || err || "");
    var isFile = false;
    try {
      isFile = window.location.protocol === "file:";
    } catch (e) {}
    if (err && err.name === "SecurityError") return isFile ? "file" : "tainted";
    if (isFile && /fetch|Failed to fetch|NetworkError|CORS/i.test(msg)) return "file";
    if (/fetch|Failed to fetch|NetworkError|404|CORS/i.test(msg)) return "assets";
    return "other";
  }

  NS.explainFailure = function () {
    var r = state.reason;
    if (r === "file") {
      return "Beta Blockers can't see your screen in this browser. The game is open straight from a folder (file://), and Chrome blocks pages like that from reading local files. Either play through the mod loader, or start Chrome from a shortcut with --allow-file-access-from-files and its own --user-data-dir (the switch is dropped if Chrome is already running). The mod's README has the exact shortcut.";
    }
    if (r === "tainted") {
      return "Beta Blockers can't read the pictures on screen in this browser (they are treated as coming from another site).";
    }
    if (r === "assets") {
      return "Beta Blockers could not load its detector files. The mod's img/xclbb folder is missing or not being served.";
    }
    return "Beta Blockers could not start its detector: " + (state.error || "unknown error");
  };

  /* ---- pre-processing --------------------------------------------------- */

  var scratch = document.createElement("canvas");
  scratch.width = SIZE;
  scratch.height = SIZE;
  var sctx = scratch.getContext("2d", { willReadFrequently: true });
  var input = new Float32Array(3 * SIZE * SIZE);

  function sourceSize(el) {
    if (el.tagName === "VIDEO") return { w: el.videoWidth, h: el.videoHeight };
    if (el.tagName === "IMG") return { w: el.naturalWidth, h: el.naturalHeight };
    return { w: el.width, h: el.height };
  }

  /* Letterbox into the top-left of a 320x320 grey canvas, then unpack to
   * planar BGR float32 0..255. Returns the resize ratio. */
  function preprocess(el) {
    var size = sourceSize(el);
    if (!size.w || !size.h) return 0;
    var r = Math.min(SIZE / size.w, SIZE / size.h);
    var nw = Math.max(1, Math.round(size.w * r));
    var nh = Math.max(1, Math.round(size.h * r));
    sctx.fillStyle = "rgb(" + PAD_GREY + "," + PAD_GREY + "," + PAD_GREY + ")";
    sctx.fillRect(0, 0, SIZE, SIZE);
    sctx.drawImage(el, 0, 0, size.w, size.h, 0, 0, nw, nh);
    var px;
    try {
      px = sctx.getImageData(0, 0, SIZE, SIZE).data;
    } catch (err) {
      // A tainted canvas: the browser will not hand back pixels of this
      // media. Under file:// that is every local image. Nothing to detect
      // with, so the runtime goes down with a reason the UI can show.
      state.status = "failed";
      state.error = String(err && err.message || err);
      state.reason = classify(err);
      NS.emit("runtime", state);
      throw err;
    }
    var plane = SIZE * SIZE;
    for (var i = 0, p = 0; i < plane; i++, p += 4) {
      input[i] = px[p + 2]; // B
      input[plane + i] = px[p + 1]; // G
      input[2 * plane + i] = px[p]; // R
    }
    return r;
  }

  /* ---- post-processing -------------------------------------------------- */

  function iou(a, b) {
    var x0 = Math.max(a.x0, b.x0), y0 = Math.max(a.y0, b.y0);
    var x1 = Math.min(a.x1, b.x1), y1 = Math.min(a.y1, b.y1);
    var inter = Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
    var ua = (a.x1 - a.x0) * (a.y1 - a.y0) + (b.x1 - b.x0) * (b.y1 - b.y0) - inter;
    return ua > 0 ? inter / ua : 0;
  }

  /* out: Float32Array [2100 * 21]. Returns boxes normalised to the source
   * image (0..1), so the overlay can map them onto any rendered size. */
  function postprocess(out, ratio, size, conf) {
    var ncls = NS.CLASSES.length;
    var stride = 5 + ncls;
    var cand = [];
    var invW = 1 / (ratio * size.w);
    var invH = 1 / (ratio * size.h);
    for (var i = 0; i < GRID.n; i++) {
      var o = i * stride;
      var obj = out[o + 4];
      if (obj < conf) continue; // score = obj * cls <= obj, so this is safe
      var best = 0, bi = 0;
      for (var c = 0; c < ncls; c++) {
        var v = out[o + 5 + c];
        if (v > best) { best = v; bi = c; }
      }
      var score = obj * best;
      if (score < conf) continue;
      var s = GRID.s[i];
      var cx = (out[o] + GRID.x[i]) * s;
      var cy = (out[o + 1] + GRID.y[i]) * s;
      var w = Math.exp(out[o + 2]) * s;
      var h = Math.exp(out[o + 3]) * s;
      cand.push({
        cls: NS.CLASSES[bi],
        ci: bi,
        score: score,
        x0: (cx - w / 2) * invW,
        y0: (cy - h / 2) * invH,
        x1: (cx + w / 2) * invW,
        y1: (cy + h / 2) * invH,
      });
    }
    cand.sort(function (a, b) { return b.score - a.score; });
    var keep = [];
    for (var k = 0; k < cand.length; k++) {
      var box = cand[k];
      var drop = false;
      for (var j = 0; j < keep.length; j++) {
        if (keep[j].ci === box.ci && iou(keep[j], box) >= NMS_IOU) { drop = true; break; }
      }
      if (!drop) {
        box.x0 = Math.max(0, Math.min(1, box.x0));
        box.y0 = Math.max(0, Math.min(1, box.y0));
        box.x1 = Math.max(0, Math.min(1, box.x1));
        box.y1 = Math.max(0, Math.min(1, box.y1));
        keep.push(box);
      }
    }
    return keep;
  }

  /* ---- public: one detection ------------------------------------------- */

  /* Resolves to an array of normalised boxes, or null when the element has
   * no pixels yet (a video before its first frame). Serialised: a second
   * call while one is in flight waits for the first. */
  var chain = Promise.resolve();
  NS.detect = function (el) {
    if (state.status !== "ready") return Promise.reject(new Error("runtime not ready"));
    var run = function () {
      var size = sourceSize(el);
      var ratio = preprocess(el);
      if (!ratio) return null;
      var conf = NS.settings.get().conf;
      var feeds = {};
      feeds[state.inputName] = new window.ort.Tensor("float32", input, [1, 3, SIZE, SIZE]);
      var t0 = performance.now();
      state.busy = true;
      return state.session.run(feeds).then(function (res) {
        state.busy = false;
        var ms = performance.now() - t0;
        state.lastMs = ms;
        state.runs += 1;
        state.avgMs = state.avgMs ? state.avgMs * 0.9 + ms * 0.1 : ms;
        return postprocess(res[state.outputName].data, ratio, size, conf);
      }, function (err) {
        state.busy = false;
        throw err;
      });
    };
    var p = chain.then(run, run);
    chain = p.catch(function () {});
    return p;
  };
})();
