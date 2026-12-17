/* Beta Blockers: Offline - overlay.
 *
 * One click-through cover canvas per piece of media, inserted into the DOM
 * right after the element it censors and kept aligned with it every frame.
 * That placement is the point: the cover paints above its own picture but
 * below anything the game layers on top afterwards (the Don't Cum bar, arrow
 * prompts, fixed-position fallbacks), which a single canvas over the whole
 * viewport could not do. While the treatment is installed it runs every
 * animation frame: find the visible <img>, <video> and <canvas> elements,
 * ask the detector for boxes (once per image, every few frames per playing
 * video), and paint the chosen style over the boxes that match the censored
 * classes. Cock boxes are cut out of the
 * painted area, so a cock in a censored region stays visible with pixels
 * around it. That is Phil's promise taken literally.
 *
 * Until the first detection for a piece of media lands, the whole element
 * is covered. Nothing uncensored ever flashes, at the cost of a few frames
 * of full mosaic on every new picture.
 */
;(function () {
  "use strict";

  var NS = window.XCLBB;
  if (!NS) return;

  var MIN_SIZE = 48; // CSS px; smaller media is icons and buttons
  var CANVAS_CADENCE = 4; // canvases (paper dolls, minigames) re-check this many video cadences apart
  var SKIP_SRC = /\/img\/(icons|ui|font)\//i;
  var IMAGE_CACHE_MAX = 400;
  var HOLD_CYCLES = 2; // keep an unmatched video box this many detections

  var dpr = 1;
  var running = false;
  var raf = 0;
  var tracked = new WeakMap();
  var imageCache = new Map();
  var inflight = false;
  var frameCount = 0;
  var covers = []; // live cover canvases, for orphan cleanup

  /* ---- cover canvases --------------------------------------------------- */

  /* The cover lives in the media element's own parent, as its next sibling,
   * absolutely positioned and with z-index auto. Among positioned elements
   * that leaves paint order to DOM order, so the cover sits above the media
   * and below any overlay the game adds after it. An explicit z-index would
   * jump above the game's own bars; that was the bug. */
  function coverFor(el) {
    var e = entryFor(el);
    var c = e.cover;
    if (c && c.parentNode === el.parentNode && c.previousSibling === el) return c;
    if (c && c.parentNode) c.parentNode.removeChild(c);
    if (!el.parentNode) return null;
    c = document.createElement("canvas");
    c.className = "xclbb-ignore xclbb-cover";
    c.setAttribute("aria-hidden", "true");
    c.style.cssText =
      "position:absolute;pointer-events:none;z-index:auto;margin:0;padding:0;border:0;" +
      "display:block;max-width:none;max-height:none;";
    el.parentNode.insertBefore(c, el.nextSibling);
    e.cover = c;
    covers.push(c);
    return c;
  }

  /* Align the cover with the media's border box. Absolute offsets are
   * relative to the offsetParent's padding box, which for a Harlowe hook can
   * be an inline 0x0 element nowhere near the picture, so the position is
   * always derived from the two rects rather than assumed. */
  function placeCover(c, rect) {
    var op = c.offsetParent;
    var left, top;
    if (!op || op === document.body || op === document.documentElement) {
      left = rect.left + window.scrollX;
      top = rect.top + window.scrollY;
    } else {
      var pr = op.getBoundingClientRect();
      left = rect.left - pr.left - op.clientLeft + op.scrollLeft;
      top = rect.top - pr.top - op.clientTop + op.scrollTop;
    }
    var w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height));
    if (c.style.left !== left + "px") c.style.left = left + "px";
    if (c.style.top !== top + "px") c.style.top = top + "px";
    if (c.style.width !== w + "px") c.style.width = w + "px";
    if (c.style.height !== h + "px") c.style.height = h + "px";
    var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (c.width !== pw || c.height !== ph) {
      c.width = pw;
      c.height = ph;
    }
    var ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return ctx;
  }

  /* Drop covers whose media is gone or was not painted this frame. */
  function sweepCovers(painted) {
    var keep = [];
    for (var i = 0; i < covers.length; i++) {
      var c = covers[i];
      if (painted.indexOf(c) >= 0 && c.isConnected) keep.push(c);
      else if (c.parentNode) c.parentNode.removeChild(c);
    }
    covers = keep;
  }

  function removeAllCovers() {
    for (var i = 0; i < covers.length; i++) {
      if (covers[i].parentNode) covers[i].parentNode.removeChild(covers[i]);
    }
    covers = [];
  }

  /* ---- element geometry -------------------------------------------------- */

  function sourceSize(el) {
    if (el.tagName === "VIDEO") return { w: el.videoWidth, h: el.videoHeight };
    if (el.tagName === "CANVAS") return { w: el.width, h: el.height };
    return { w: el.naturalWidth, h: el.naturalHeight };
  }

  /* Where the media pixels actually sit inside the element box. The game's
   * media is almost always plain width:100%/height:auto, but object-fit
   * contain and cover are cheap to honour and wrong to ignore. */
  function contentRect(el, rect) {
    var size = sourceSize(el);
    var fit = "fill";
    try {
      fit = getComputedStyle(el).objectFit || "fill";
    } catch (e) {}
    if ((fit !== "contain" && fit !== "cover") || !size.w || !size.h) {
      return { x: rect.left, y: rect.top, w: rect.width, h: rect.height };
    }
    var s = fit === "contain"
      ? Math.min(rect.width / size.w, rect.height / size.h)
      : Math.max(rect.width / size.w, rect.height / size.h);
    var w = size.w * s, h = size.h * s;
    return { x: rect.left + (rect.width - w) / 2, y: rect.top + (rect.height - h) / 2, w: w, h: h };
  }

  function isReady(el) {
    if (el.tagName === "VIDEO") return el.readyState >= 2 && el.videoWidth > 0;
    if (el.tagName === "CANVAS") return el.width > 0 && el.height > 0;
    return el.complete && el.naturalWidth > 0;
  }

  function candidates() {
    var out = [];
    // Canvases count: Skin Deep Doll paints a nude paper doll into one.
    var nodes = document.querySelectorAll("img, video, canvas");
    var vw = window.innerWidth, vh = window.innerHeight;
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.closest(".xclbb-ignore")) continue;
      var src = el.currentSrc || el.src || "";
      if (SKIP_SRC.test(src)) continue;
      if (!isReady(el)) continue;
      var rect = el.getBoundingClientRect();
      if (rect.width < MIN_SIZE || rect.height < MIN_SIZE) continue;
      if (rect.bottom <= 0 || rect.right <= 0 || rect.top >= vh || rect.left >= vw) continue;
      var cs;
      try {
        cs = getComputedStyle(el);
      } catch (e) {
        continue;
      }
      if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0) continue;
      out.push({ el: el, rect: rect, content: contentRect(el, rect), src: src });
    }
    return out;
  }

  /* ---- detection scheduling --------------------------------------------- */

  function entryFor(el) {
    var e = tracked.get(el);
    if (!e) {
      e = { key: null, boxes: null, ts: 0, pausedAt: -1, cycles: 0, cover: null };
      tracked.set(el, e);
    }
    return e;
  }

  function cacheSet(key, boxes) {
    if (imageCache.size >= IMAGE_CACHE_MAX) {
      var first = imageCache.keys().next().value;
      imageCache.delete(first);
    }
    imageCache.set(key, boxes);
  }

  function iou(a, b) {
    var x0 = Math.max(a.x0, b.x0), y0 = Math.max(a.y0, b.y0);
    var x1 = Math.min(a.x1, b.x1), y1 = Math.min(a.y1, b.y1);
    var inter = Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
    var ua = (a.x1 - a.x0) * (a.y1 - a.y0) + (b.x1 - b.x0) * (b.y1 - b.y0) - inter;
    return ua > 0 ? inter / ua : 0;
  }

  /* Video boxes jitter between detections and vanish for a frame when the
   * detector blinks. Blend matched boxes toward the new position and keep
   * unmatched old ones for a couple of cycles. */
  function smooth(old, fresh) {
    if (!old) return fresh;
    var out = [];
    var used = [];
    for (var i = 0; i < fresh.length; i++) {
      var n = fresh[i], best = null, bestIou = 0.3;
      for (var j = 0; j < old.length; j++) {
        if (used[j] || old[j].cls !== n.cls) continue;
        var v = iou(old[j], n);
        if (v > bestIou) { bestIou = v; best = j; }
      }
      if (best !== null) {
        used[best] = true;
        var o = old[best];
        out.push({
          cls: n.cls, ci: n.ci, score: n.score, hold: 0,
          x0: o.x0 * 0.4 + n.x0 * 0.6, y0: o.y0 * 0.4 + n.y0 * 0.6,
          x1: o.x1 * 0.4 + n.x1 * 0.6, y1: o.y1 * 0.4 + n.y1 * 0.6,
        });
      } else {
        n.hold = 0;
        out.push(n);
      }
    }
    for (var k = 0; k < old.length; k++) {
      if (used[k]) continue;
      var h = (old[k].hold || 0) + 1;
      if (h <= HOLD_CYCLES) {
        old[k].hold = h;
        out.push(old[k]);
      }
    }
    return out;
  }

  function schedule(items, now) {
    if (inflight || NS.runtime.status !== "ready") return;
    var s = NS.settings.get();
    var pick = null, pickAge = -1;
    for (var i = 0; i < items.length; i++) {
      var it = items[i], el = it.el, e = entryFor(el);
      var due = false;
      if (el.tagName === "IMG") {
        if (e.key !== it.src) {
          e.key = it.src;
          e.boxes = imageCache.get(it.src) || null;
        }
        due = e.boxes === null;
      } else if (el.tagName === "CANVAS") {
        due = e.boxes === null || now - e.ts >= s.cadence * CANVAS_CADENCE;
      } else {
        if (e.boxes === null) due = true;
        else if (!el.paused && !el.ended) due = now - e.ts >= s.cadence;
        else due = e.pausedAt !== el.currentTime;
      }
      if (!due) continue;
      var age = e.boxes === null ? 1e9 : now - e.ts;
      if (age > pickAge) { pickAge = age; pick = it; }
    }
    if (!pick) return;
    var el2 = pick.el, e2 = entryFor(el2), key = e2.key, isVideo = el2.tagName !== "IMG";
    var atTime = isVideo ? el2.currentTime : 0;
    inflight = true;
    NS.detect(el2).then(function (boxes) {
      inflight = false;
      e2.ts = performance.now();
      if (boxes === null) return;
      if (isVideo) {
        e2.pausedAt = atTime;
        e2.boxes = smooth(e2.boxes, boxes);
      } else {
        if (NS.overrides) boxes = NS.overrides.apply(key, boxes);
        if (e2.key === key) e2.boxes = boxes;
        cacheSet(key, boxes);
      }
    }, function (err) {
      inflight = false;
      e2.ts = performance.now();
      NS.log("detect failed", err);
    });
  }

  /* ---- painting --------------------------------------------------------- */

  function censoredClasses(s) {
    return Array.isArray(s.classes) ? s.classes : NS.CENSOR_CLASSES;
  }

  function padBox(b, pad) {
    var w = b.x1 - b.x0, h = b.y1 - b.y0;
    return {
      x0: Math.max(0, b.x0 - w * pad), y0: Math.max(0, b.y0 - h * pad),
      x1: Math.min(1, b.x1 + w * pad), y1: Math.min(1, b.y1 + h * pad),
    };
  }

  function toScreen(content, b) {
    return {
      x: content.x + b.x0 * content.w, y: content.y + b.y0 * content.h,
      w: (b.x1 - b.x0) * content.w, h: (b.y1 - b.y0) * content.h,
    };
  }

  /* Builds the frame object a style draws with. `nat` is the box in
   * normalised source coordinates; drawSlice maps u/v inside it back to
   * source pixels. */
  function makeFrame(el, nat, t, seed, settings) {
    var size = sourceSize(el);
    var sx = nat.x0 * size.w, sy = nat.y0 * size.h;
    var sw = (nat.x1 - nat.x0) * size.w, sh = (nat.y1 - nat.y0) * size.h;
    return {
      t: t,
      seed: seed,
      settings: settings,
      el: el,
      drawSlice: function (c, u0, v0, u1, v1, dx, dy, dw, dh) {
        var w = (u1 - u0) * sw, h = (v1 - v0) * sh;
        if (w <= 0 || h <= 0) return;
        try {
          c.drawImage(el, sx + u0 * sw, sy + v0 * sh, w, h, dx, dy, dw, dh);
        } catch (e) {}
      },
    };
  }

  function paintBox(ctx, el, content, nat, cutouts, t, seed, settings, style) {
    var box = toScreen(content, nat);
    if (box.w < 1 || box.h < 1) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    for (var i = 0; i < cutouts.length; i++) {
      var c = toScreen(content, cutouts[i]);
      ctx.rect(c.x, c.y, c.w, c.h);
    }
    ctx.clip(cutouts.length ? "evenodd" : "nonzero");
    try {
      style.draw(ctx, box, makeFrame(el, nat, t, seed, settings));
    } catch (e) {
      ctx.fillStyle = "#000";
      ctx.fillRect(box.x, box.y, box.w, box.h);
      NS.log("style failed", style.id, e);
    }
    ctx.restore();
  }

  function paintDebug(ctx, content, boxes) {
    ctx.save();
    ctx.font = "11px monospace";
    ctx.textBaseline = "top";
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i], s = toScreen(content, b);
      var hot = censoredClasses(NS.settings.get()).indexOf(b.cls) >= 0;
      ctx.strokeStyle = b.cls === NS.EXEMPT_CLASS ? "#3af" : hot ? "#f33" : "#9f9";
      ctx.lineWidth = hot ? 2 : 1;
      ctx.strokeRect(s.x, s.y, s.w, s.h);
      var label = b.cls + " " + (b.override ? "override" : b.score.toFixed(2));
      var tw = ctx.measureText(label).width + 4;
      ctx.fillStyle = "rgba(0,0,0,0.7)";
      ctx.fillRect(s.x, s.y, tw, 13);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillText(label, s.x + 2, s.y + 1);
    }
    ctx.restore();
  }

  /* One in-page notice when the detector cannot run here. Base's own
   * notification macros render at their call site, which an overlay has
   * none of, so this is a plain fixed element the player can dismiss. */
  var noticed = false;
  function notice(text) {
    if (noticed) return;
    noticed = true;
    var box = document.createElement("div");
    box.className = "xclbb-ignore";
    box.setAttribute("role", "alert");
    box.style.cssText =
      "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);max-width:640px;" +
      "z-index:2147483001;background:#1b1b22;color:#e6e6ea;border:1px solid #e0304a;" +
      "border-radius:10px;padding:12px 16px;font:14px/1.4 sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5)";
    var t = document.createElement("div");
    t.textContent = text;
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = "OK";
    b.style.cssText = "margin-top:8px;padding:4px 12px;border-radius:6px;border:1px solid #66667a;background:#2a2a33;color:#e6e6ea;cursor:pointer";
    b.addEventListener("click", function () { box.remove(); });
    box.appendChild(t);
    box.appendChild(b);
    (document.body || document.documentElement).appendChild(box);
  }

  function paint(items, now) {
    var s = NS.settings.get();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    if (NS.runtime.status === "failed") {
      // Covering everything forever is not censorship, it is a broken game.
      // Paint nothing, say why once, and let the settings tab carry the rest.
      removeAllCovers();
      notice(NS.explainFailure ? NS.explainFailure() : "Beta Blockers could not start its detector.");
      return;
    }
    var style = NS.styles.get(s.style);
    var classes = censoredClasses(s);
    var pad = s.pad / 100;
    var painted = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i], el = it.el, e = entryFor(el);
      var cover = coverFor(el);
      if (!cover) continue;
      var ctx = placeCover(cover, it.rect);
      painted.push(cover);
      // the content rect in the cover's own coordinates
      var content = { x: it.content.x - it.rect.left, y: it.content.y - it.rect.top, w: it.content.w, h: it.content.h };
      var seed = (i + 1) * 7919;
      if (e.boxes === null) {
        paintBox(ctx, el, content, { x0: 0, y0: 0, x1: 1, y1: 1 }, [], now, seed, s, style);
        continue;
      }
      // Phil's exception only means something while the cock is not itself
      // a selected part; then it is a hole in whatever gets painted.
      var cut = [];
      var cockSelected = classes.indexOf(NS.EXEMPT_CLASS) >= 0;
      if (s.exempt && !cockSelected) {
        for (var c = 0; c < e.boxes.length; c++) {
          if (e.boxes[c].cls === NS.EXEMPT_CLASS) cut.push(padBox(e.boxes[c], -0.05));
        }
      }
      if (s.invert) {
        // Cover the whole picture and cut the selected parts out of it.
        var holes = cut.slice();
        for (var h = 0; h < e.boxes.length; h++) {
          if (classes.indexOf(e.boxes[h].cls) >= 0) holes.push(padBox(e.boxes[h], pad));
        }
        paintBox(ctx, el, content, { x0: 0, y0: 0, x1: 1, y1: 1 }, holes, now, seed, s, style);
      } else {
        for (var b = 0; b < e.boxes.length; b++) {
          var box = e.boxes[b];
          if (classes.indexOf(box.cls) < 0) continue;
          var boxStyle = s.uniform ? style : NS.styles.get(NS.settings.styleFor(box.cls));
          paintBox(ctx, el, content, padBox(box, pad), cut, now, seed + b * 131, s, boxStyle);
        }
      }
      if (s.debug) paintDebug(ctx, content, e.boxes);
    }
    sweepCovers(painted);
  }

  /* ---- loop ------------------------------------------------------------- */

  function frame() {
    raf = 0;
    if (!running) return;
    frameCount += 1;
    var now = performance.now();
    var items = candidates();
    schedule(items, now);
    paint(items, now);
    NS.reassert();
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    NS.load().catch(function () {});
    if (!raf) raf = requestAnimationFrame(frame);
    NS.emit("overlay", { running: true });
  }

  function stop() {
    if (!running) return;
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    removeAllCovers();
    NS.emit("overlay", { running: false });
  }

  NS.overlay = {
    start: start,
    stop: stop,
    isRunning: function () { return running; },
    clearCache: function () { imageCache.clear(); },
    /* Paints one whole element with a style into any 2D context. The
     * settings preview uses this so what you see there is the real code. */
    paintPreview: function (c, el, box, styleId, t) {
      var s = NS.settings.get();
      var style = NS.styles.get(styleId || s.style);
      var size = sourceSize(el);
      var f = {
        t: t, seed: 4242, settings: s, el: el,
        drawSlice: function (cc, u0, v0, u1, v1, dx, dy, dw, dh) {
          try {
            cc.drawImage(el, u0 * size.w, v0 * size.h, (u1 - u0) * size.w, (v1 - v0) * size.h, dx, dy, dw, dh);
          } catch (e) {}
        },
      };
      c.save();
      c.beginPath();
      c.rect(box.x, box.y, box.w, box.h);
      c.clip();
      try {
        style.draw(c, box, f);
      } catch (e) {
        c.fillStyle = "#000";
        c.fillRect(box.x, box.y, box.w, box.h);
      }
      c.restore();
    },
  };

  /* The treatment flag lives in the save, which does not exist until the
   * story starts and changes when Phil sells or removes it. Poll it; the
   * check is one variable read. */
  setInterval(function () {
    var on = false;
    try {
      on = NS.hasTreatment();
    } catch (e) {}
    if (on && !running) start();
    else if (!on && running) stop();
  }, 400);
})();
