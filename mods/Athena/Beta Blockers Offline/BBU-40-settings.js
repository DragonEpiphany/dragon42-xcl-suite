/* Beta Blockers: Offline - settings panel.
 *
 * Mounted into the mod's [mod_options] passage by an inline script there.
 * Everything here is plain DOM: the base settings screen re-renders its
 * tabs from passage markup, so the panel must be rebuildable from scratch
 * on every mount and must not assume an earlier instance is still around.
 */
;(function () {
  "use strict";

  var NS = window.XCLBB;
  if (!NS) return;

  var PREVIEW_SRC = "img/xclbb/preview.jpg";

  var css =
    "#xclbb-settings{color:#e6e6ea;font-size:14px;line-height:1.35;text-align:left}" +
    "#xclbb-settings .bbu-status{margin:6px 0 10px;padding:8px 10px;border-radius:8px;background:#1b1b22;border:1px solid #33333f;font-size:13px}" +
    "#xclbb-settings .bbu-status b{color:#ff6b81}" +
    "#xclbb-settings .bbu-section{margin:12px 0 4px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#a0a0ad}" +
    "#xclbb-settings .bbu-preview{display:flex;justify-content:center;padding:8px;background:#121217;border:1px solid #33333f;border-radius:10px}" +
    "#xclbb-settings .bbu-preview canvas{max-width:100%;height:auto;border-radius:6px}" +
    "#xclbb-settings .bbu-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}" +
    "#xclbb-settings .bbu-card{display:flex;align-items:center;gap:10px;padding:8px;border-radius:10px;border:1px solid #33333f;background:#1b1b22;cursor:pointer;text-align:left}" +
    "#xclbb-settings .bbu-card:hover{border-color:#66667a}" +
    "#xclbb-settings .bbu-card.on{border-color:#e0304a;background:#2a1b20;box-shadow:0 0 0 1px #e0304a inset}" +
    "#xclbb-settings .bbu-card canvas{width:44px;height:44px;border-radius:8px;flex:0 0 44px;background:#000}" +
    "#xclbb-settings .bbu-card .t{font-weight:600}" +
    "#xclbb-settings .bbu-card .d{font-size:12px;color:#a0a0ad}" +
    "#xclbb-settings .bbu-row{display:grid;grid-template-columns:170px 1fr 60px;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid #26262e}" +
    "#xclbb-settings .bbu-row label{color:#d0d0d8}" +
    "#xclbb-settings .bbu-row input[type=range]{width:100%}" +
    "#xclbb-settings .bbu-row .v{text-align:right;color:#a0a0ad;font-variant-numeric:tabular-nums}" +
    "#xclbb-settings .bbu-row input[type=text]{width:100%;background:#121217;color:#e6e6ea;border:1px solid #33333f;border-radius:6px;padding:4px 6px}" +
    "#xclbb-settings .bbu-toggle{display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid #26262e;cursor:pointer}" +
    "#xclbb-settings .bbu-toggle .sw{width:36px;height:20px;border-radius:10px;background:#3a3a46;position:relative;flex:0 0 36px}" +
    "#xclbb-settings .bbu-toggle .sw:after{content:'';position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:8px;background:#e6e6ea;transition:left .15s}" +
    "#xclbb-settings .bbu-toggle.on .sw{background:#e0304a}" +
    "#xclbb-settings .bbu-toggle.on .sw:after{left:18px}" +
    "#xclbb-settings .bbu-toggle .d{font-size:12px;color:#a0a0ad}" +
    "#xclbb-settings .bbu-parts{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:4px 12px}" +
    "#xclbb-settings .bbu-part{display:flex;align-items:center;gap:8px;padding:5px 0;cursor:pointer}" +
    "#xclbb-settings .bbu-part .sw{width:30px;height:18px;border-radius:9px;background:#3a3a46;position:relative;flex:0 0 30px}" +
    "#xclbb-settings .bbu-part .sw:after{content:'';position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:7px;background:#e6e6ea;transition:left .15s}" +
    "#xclbb-settings .bbu-part.on .sw{background:#e0304a}" +
    "#xclbb-settings .bbu-part.on .sw:after{left:14px}" +
    "#xclbb-settings .bbu-hint{font-size:12px;color:#a0a0ad;margin:2px 0 8px}" +
    "#xclbb-settings .bbu-part select{margin-left:auto;background:#121217;color:#e6e6ea;border:1px solid #33333f;border-radius:6px;padding:2px 4px;font-size:12px;max-width:130px}" +
    "#xclbb-settings .bbu-parts.uniform select{display:none}" +
    "#xclbb-settings .bbu-parts:not(.uniform){grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}" +
    "#xclbb-settings .bbu-part .t{white-space:nowrap}" +
    "#xclbb-settings .bbu-parts.locked select{opacity:.4;pointer-events:none}" +
    "#xclbb-settings .bbu-part:not(.on) select{opacity:.4}" +
    "#xclbb-settings .bbu-btn{margin-top:10px;padding:6px 12px;border-radius:8px;border:1px solid #33333f;background:#1b1b22;color:#e6e6ea;cursor:pointer}" +
    "#xclbb-settings .bbu-btn:hover{border-color:#66667a}";

  function ensureCss() {
    if (document.getElementById("xclbb-settings-css")) return;
    var s = document.createElement("style");
    s.id = "xclbb-settings-css";
    s.textContent = css;
    document.head.appendChild(s);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var previewImg = null;
  function loadPreview(cb) {
    if (previewImg && previewImg.naturalWidth) return cb(previewImg);
    var img = new Image();
    img.onload = function () {
      previewImg = img;
      cb(img);
    };
    img.onerror = function () {
      cb(null);
    };
    try {
      img.src = new URL(PREVIEW_SRC, document.baseURI).href;
    } catch (e) {
      img.src = PREVIEW_SRC;
    }
  }

  /* A gradient stand-in for the mini icons, so they animate without
   * waiting on the preview image. */
  var iconSrc = (function () {
    var c = document.createElement("canvas");
    c.width = c.height = 44;
    var x = c.getContext("2d");
    var g = x.createLinearGradient(0, 0, 44, 44);
    g.addColorStop(0, "#f2a1b8");
    g.addColorStop(0.5, "#d97a5a");
    g.addColorStop(1, "#4a2a3a");
    x.fillStyle = g;
    x.fillRect(0, 0, 44, 44);
    x.fillStyle = "#ffd9c4";
    x.beginPath();
    x.arc(16, 18, 9, 0, Math.PI * 2);
    x.arc(30, 22, 9, 0, Math.PI * 2);
    x.fill();
    return c;
  })();

  function statusText() {
    var r = NS.runtime;
    var on = NS.hasTreatment();
    var parts = [];
    parts.push(on ? "Treatment: installed" : "Treatment: not installed (Phil sells it at Nano Nano)");
    if (r.status === "ready") {
      parts.push("Detector: " + (r.backend === "webgpu" ? "WebGPU" : "WASM (slow, no WebGPU here)") +
        (r.runs ? ", " + r.avgMs.toFixed(0) + " ms per look" : ""));
    } else if (r.status === "loading") parts.push("Detector: loading");
    else if (r.status === "failed") parts.push("Detector: not running. " + (NS.explainFailure ? NS.explainFailure() : r.error));
    else parts.push("Detector: idle until the treatment is installed");
    return parts.join("  ·  ");
  }

  function mount(root) {
    ensureCss();
    root.innerHTML = "";
    var s = NS.settings.get();

    var status = el("div", "bbu-status");
    root.appendChild(status);

    root.appendChild(el("div", "bbu-section", "Live preview"));
    var pv = el("div", "bbu-preview");
    var pc = document.createElement("canvas");
    pc.width = 480;
    pc.height = 270;
    pv.appendChild(pc);
    root.appendChild(pv);

    root.appendChild(el("div", "bbu-section", "Censor style"));
    var grid = el("div", "bbu-grid");
    root.appendChild(grid);
    var cards = [];
    NS.styles.list().forEach(function (st) {
      var card = el("button", "bbu-card" + (st.id === s.style ? " on" : ""));
      card.type = "button";
      var ic = document.createElement("canvas");
      ic.width = ic.height = 44;
      card.appendChild(ic);
      var txt = el("div");
      txt.appendChild(el("div", "t", st.label));
      txt.appendChild(el("div", "d", st.desc || ""));
      card.appendChild(txt);
      card.addEventListener("click", function () {
        NS.settings.set("style", st.id);
      });
      grid.appendChild(card);
      cards.push({ id: st.id, card: card, canvas: ic });
    });

    root.appendChild(el("div", "bbu-section", "Tuning"));
    function slider(key, label, min, max, step, fmt) {
      var row = el("div", "bbu-row");
      row.appendChild(el("label", null, label));
      var input = document.createElement("input");
      input.type = "range";
      input.min = min; input.max = max; input.step = step;
      input.value = NS.settings.get()[key];
      var v = el("div", "v", fmt(Number(input.value)));
      input.addEventListener("input", function () {
        var n = Number(input.value);
        NS.settings.set(key, n);
        v.textContent = fmt(n);
      });
      row.appendChild(input);
      row.appendChild(v);
      root.appendChild(row);
    }
    slider("block", "Block size", 4, 40, 1, function (n) { return n + " px"; });
    slider("conf", "Detector confidence", 0.15, 0.8, 0.01, function (n) { return n.toFixed(2); });
    slider("cadence", "Video re-check", 60, 500, 10, function (n) { return n + " ms"; });
    slider("pad", "Box padding", 0, 25, 1, function (n) { return n + " %"; });

    var crow = el("div", "bbu-row");
    crow.appendChild(el("label", null, "Accent colour"));
    var color = document.createElement("input");
    color.type = "color";
    color.value = s.color;
    color.addEventListener("input", function () { NS.settings.set("color", color.value); });
    crow.appendChild(color);
    crow.appendChild(el("div", "v", ""));
    root.appendChild(crow);

    var irow = el("div", "bbu-row");
    irow.appendChild(el("label", null, "Custom image path"));
    var path = document.createElement("input");
    path.type = "text";
    path.value = s.customImage;
    path.placeholder = "img/xclbb/custom.png";
    path.addEventListener("change", function () { NS.settings.set("customImage", path.value.trim()); });
    irow.appendChild(path);
    irow.appendChild(el("div", "v", ""));
    root.appendChild(irow);

    root.appendChild(el("div", "bbu-section", "What gets covered"));
    root.appendChild(el("div", "bbu-hint", "Phil's default is bare breasts and pussy. Pick any parts the detector knows."));
    var partsHint = el("div", "bbu-hint", "");
    var parts = el("div", "bbu-parts");
    var partEls = [];
    function partsMode() {
      var cur = NS.settings.get();
      parts.classList.toggle("uniform", !!cur.uniform);
      parts.classList.toggle("locked", !cur.uniform && !!cur.invert);
      partsHint.textContent = cur.uniform
        ? ""
        : cur.invert
          ? "Reverse it is on, so everything is painted as one piece in the main style. Per-part styles come back when it is off."
          : "Each part can have its own style. Parts left on \"Main style\" use the one picked above.";
    }
    Object.keys(NS.CLASS_LABELS).forEach(function (cls) {
      var cur = NS.settings.get();
      var on = cur.classes.indexOf(cls) >= 0;
      var t = el("div", "bbu-part" + (on ? " on" : ""));
      var sw = el("div", "sw");
      var label = el("div", "t", NS.CLASS_LABELS[cls]);
      t.appendChild(sw);
      t.appendChild(label);
      var sel = document.createElement("select");
      var none = document.createElement("option");
      none.value = "";
      none.textContent = "Main style";
      sel.appendChild(none);
      NS.styles.list().forEach(function (st) {
        var o = document.createElement("option");
        o.value = st.id;
        o.textContent = st.label;
        sel.appendChild(o);
      });
      sel.value = cur.partStyles[cls] || "";
      sel.addEventListener("click", function (ev) { ev.stopPropagation(); });
      sel.addEventListener("change", function () { NS.settings.setPartStyle(cls, sel.value); });
      t.appendChild(sel);
      var flip = function () { NS.settings.toggleClass(cls, NS.settings.get().classes.indexOf(cls) < 0); };
      sw.addEventListener("click", flip);
      label.addEventListener("click", flip);
      parts.appendChild(t);
      partEls.push({ cls: cls, el: t, sel: sel });
    });
    root.appendChild(partsHint);
    root.appendChild(parts);
    partsMode();

    root.appendChild(el("div", "bbu-section", "Behaviour"));
    var toggleEls = [];
    function toggle(key, label, desc) {
      var t = el("div", "bbu-toggle" + (NS.settings.get()[key] ? " on" : ""));
      t.appendChild(el("div", "sw"));
      var txt = el("div");
      txt.appendChild(el("div", "t", label));
      txt.appendChild(el("div", "d", desc));
      t.appendChild(txt);
      t.addEventListener("click", function () {
        NS.settings.set(key, !NS.settings.get()[key]);
      });
      root.appendChild(t);
      toggleEls.push({ key: key, el: t });
    }
    toggle("uniform", "Same style for every part", "On: the style picked above covers everything. Off: choose a style per part in the list above.");
    toggle("invert", "Reverse it", "Cover the whole picture and leave only the selected parts showing. Select \"Female face\" alone and you get a face in a sea of pixels.");
    toggle("exempt", "Phil's exception", "Never cover a cock, even inside a censored area. Ignored while Cock is itself a selected part.");
    toggle("debug", "Debug boxes", "Draw every raw detection with its class and confidence.");

    /* Every switch follows the setting, however it changed: a click here,
     * another mod, the console, or a reset. */
    NS.on("settings", function (ev) {
      if (!root.isConnected) return;
      var cur = NS.settings.get();
      if (ev.key === "style" || ev.key === "*") {
        cards.forEach(function (c) { c.card.classList.toggle("on", c.id === cur.style); });
      }
      if (ev.key === "classes" || ev.key === "*") {
        partEls.forEach(function (p) { p.el.classList.toggle("on", cur.classes.indexOf(p.cls) >= 0); });
      }
      if (ev.key === "partStyles" || ev.key === "*") {
        partEls.forEach(function (p) { p.sel.value = cur.partStyles[p.cls] || ""; });
      }
      if (ev.key === "uniform" || ev.key === "invert" || ev.key === "*") partsMode();
      toggleEls.forEach(function (t) {
        if (ev.key === t.key || ev.key === "*") t.el.classList.toggle("on", !!cur[t.key]);
      });
    });

    var reset = el("button", "bbu-btn", "Reset to defaults");
    reset.type = "button";
    reset.addEventListener("click", function () {
      NS.settings.reset();
      mount(root);
    });
    root.appendChild(reset);

    /* Animation: preview and icons repaint while the panel is on screen. */
    var pctx = pc.getContext("2d");
    var t0 = performance.now();
    function tickPaint() {
      if (!root.isConnected) return;
      var t = performance.now() - t0;
      status.textContent = statusText();
      var cur = NS.settings.get().style;
      if (previewImg) {
        pctx.clearRect(0, 0, pc.width, pc.height);
        pctx.drawImage(previewImg, 0, 0, pc.width, pc.height);
        NS.overlay.paintPreview(pctx, previewImg, { x: 120, y: 60, w: 240, h: 150 }, cur, t);
      } else {
        pctx.fillStyle = "#222";
        pctx.fillRect(0, 0, pc.width, pc.height);
      }
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i].canvas.getContext("2d");
        c.clearRect(0, 0, 44, 44);
        NS.overlay.paintPreview(c, iconSrc, { x: 0, y: 0, w: 44, h: 44 }, cards[i].id, t);
      }
      setTimeout(function () { requestAnimationFrame(tickPaint); }, 40);
    }
    loadPreview(function () { tickPaint(); });
  }

  /* Belt and braces: the inline <script> in the mod_options passage asks
   * for a mount, but if the settings screen ever inserts the tab through
   * innerHTML (where scripts do not run) the container still appears in
   * the DOM, so watch for it. */
  var pending = 0;
  function watch() {
    if (!document.body) return setTimeout(watch, 50);
    new MutationObserver(function () {
      if (pending) return;
      pending = setTimeout(function () {
        pending = 0;
        var root = document.getElementById("xclbb-settings");
        if (root && root.getAttribute("data-bbu-mounted") !== "1") NS.ui.mount("xclbb-settings");
      }, 60);
    }).observe(document.body, { childList: true, subtree: true });
  }
  watch();

  NS.ui = {
    mount: function (id, tries) {
      var root = document.getElementById(id || "xclbb-settings");
      if (!root) {
        if ((tries || 0) < 40) setTimeout(function () { NS.ui.mount(id, (tries || 0) + 1); }, 50);
        return;
      }
      if (root.getAttribute("data-bbu-mounted") === "1" && root.childElementCount) return;
      root.setAttribute("data-bbu-mounted", "1");
      mount(root);
    },
  };

  /* Last of the mod's scripts: everything a modder can register into now
   * exists, so run whatever they queued. */
  if (NS._markReady) NS._markReady();
})();
