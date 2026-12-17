/* Beta Blockers: Offline - censor styles.
 *
 * A style is a way of painting one detected box. The overlay hands every
 * style the same three things:
 *
 *   ctx  the overlay canvas context, in CSS pixels, already clipped to the box
 *   box  {x, y, w, h} in CSS pixels
 *   f    the frame: f.t (ms), f.seed (stable per box), f.settings, and
 *        f.drawSlice(ctx, u0, v0, u1, v1, dx, dy, dw, dh) which paints the
 *        part of the underlying media that lies under the box (u/v are 0..1
 *        within the box) into any destination rectangle. Styles never touch
 *        the media element directly, so the same code renders the settings
 *        preview from a still image.
 *
 * Other mods can add a style:
 *   XCLBB.styles.register("mine", { label, desc, draw(ctx, box, f) })
 */
;(function () {
  "use strict";

  var NS = window.XCLBB;
  if (!NS) return;

  var registry = {};
  var order = [];

  NS.styles = {
    register: function (id, def) {
      if (!id || !def || typeof def.draw !== "function") return;
      if (!registry[id]) order.push(id);
      registry[id] = def;
      def.id = id;
    },
    get: function (id) {
      return registry[id] || registry.mosaic;
    },
    list: function () {
      return order.map(function (id) { return registry[id]; });
    },
  };

  /* Deterministic noise so a box does not sparkle differently every frame
   * for no reason. mulberry32; Math.imul keeps it inside 32 bits. */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function tick(f, ms) {
    return Math.floor(f.t / ms);
  }

  var tmp = document.createElement("canvas");
  var tctx = tmp.getContext("2d");

  /* Mosaic core, shared by several styles: the box shrunk to one pixel per
   * block and blown back up with smoothing off. */
  function pixelate(ctx, box, f, block) {
    var tw = Math.max(1, Math.ceil(box.w / block));
    var th = Math.max(1, Math.ceil(box.h / block));
    if (tmp.width !== tw || tmp.height !== th) {
      tmp.width = tw;
      tmp.height = th;
    }
    tctx.clearRect(0, 0, tw, th);
    f.drawSlice(tctx, 0, 0, 1, 1, 0, 0, tw, th);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, 0, 0, tw, th, box.x, box.y, box.w, box.h);
    ctx.restore();
  }

  function fitFont(ctx, text, maxW, maxH, family, weight) {
    var size = Math.max(6, Math.min(maxH, 48));
    for (; size > 6; size -= 1) {
      ctx.font = (weight || "bold") + " " + size + "px " + family;
      if (ctx.measureText(text).width <= maxW) break;
    }
    return size;
  }

  /* 1. Solid box */
  NS.styles.register("solid", {
    label: "Solid Box",
    desc: "Simple filled rectangle",
    draw: function (ctx, box, f) {
      ctx.fillStyle = f.settings.color;
      ctx.fillRect(box.x, box.y, box.w, box.h);
    },
  });

  /* 2. Mosaic (default) */
  NS.styles.register("mosaic", {
    label: "Mosaic",
    desc: "Big chunky Nano-approved pixels",
    draw: function (ctx, box, f) {
      pixelate(ctx, box, f, Math.max(4, f.settings.block));
    },
  });

  /* 3. Blur */
  NS.styles.register("blur", {
    label: "Blur",
    desc: "Soft glassy coverage",
    draw: function (ctx, box, f) {
      var r = Math.max(6, f.settings.block * 1.2);
      ctx.save();
      ctx.filter = "blur(" + r + "px)";
      // Overdraw so the blur has no transparent fringe inside the clip.
      var m = r * 2;
      f.drawSlice(ctx, 0, 0, 1, 1, box.x - m, box.y - m, box.w + 2 * m, box.h + 2 * m);
      ctx.restore();
    },
  });

  /* 4. Static */
  var noiseTiles = [];
  function noiseTile(i) {
    if (noiseTiles[i]) return noiseTiles[i];
    var c = document.createElement("canvas");
    c.width = c.height = 96;
    var x = c.getContext("2d");
    var img = x.createImageData(96, 96);
    var r = rng(1000 + i);
    for (var p = 0; p < img.data.length; p += 4) {
      var v = 40 + r() * 200;
      img.data[p] = img.data[p + 1] = img.data[p + 2] = v;
      img.data[p + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    noiseTiles[i] = c;
    return c;
  }
  NS.styles.register("static", {
    label: "Static",
    desc: "Animated TV noise",
    draw: function (ctx, box, f) {
      var n = tick(f, 60) % 6;
      var tile = noiseTile(n);
      var r = rng(f.seed + n);
      var pat = ctx.createPattern(tile, "repeat");
      ctx.save();
      ctx.translate(box.x - Math.floor(r() * 96), box.y - Math.floor(r() * 96));
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, box.w + 96, box.h + 96);
      ctx.restore();
      // a rolling dark bar, like a bad vertical hold
      var roll = ((f.t / 900) % 1) * (box.h + 40) - 20;
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(box.x, box.y + roll, box.w, 14);
    },
  });

  /* 5. Glitch */
  NS.styles.register("glitch", {
    label: "Glitch",
    desc: "Broken signal strips",
    draw: function (ctx, box, f) {
      pixelate(ctx, box, f, Math.max(6, f.settings.block * 1.5));
      var r = rng(f.seed * 7 + tick(f, 90));
      var strips = 4 + Math.floor(r() * 5);
      for (var i = 0; i < strips; i++) {
        var v0 = r();
        var vh = 0.03 + r() * 0.12;
        var v1 = Math.min(1, v0 + vh);
        var shift = (r() - 0.5) * box.w * 0.5;
        var dy = box.y + v0 * box.h;
        var dh = (v1 - v0) * box.h;
        ctx.save();
        ctx.beginPath();
        ctx.rect(box.x, dy, box.w, dh);
        ctx.clip();
        ctx.filter = "blur(2px) saturate(3)";
        f.drawSlice(ctx, 0, v0, 1, v1, box.x + shift, dy, box.w, dh);
        ctx.restore();
        if (r() < 0.5) {
          ctx.fillStyle = r() < 0.5 ? "rgba(255,0,80,0.45)" : "rgba(0,220,255,0.45)";
          ctx.fillRect(box.x, dy, box.w, Math.max(1, dh * 0.3));
        }
      }
    },
  });

  /* 6. RGB shift */
  function channelCopy(f, w, h, rgb) {
    var c = document.createElement("canvas");
    c.width = Math.max(1, w);
    c.height = Math.max(1, h);
    var x = c.getContext("2d");
    f.drawSlice(x, 0, 0, 1, 1, 0, 0, c.width, c.height);
    x.globalCompositeOperation = "multiply";
    x.fillStyle = rgb;
    x.fillRect(0, 0, c.width, c.height);
    return c;
  }
  NS.styles.register("rgb", {
    label: "RGB Shift",
    desc: "Chromatic color offset",
    draw: function (ctx, box, f) {
      var block = Math.max(4, f.settings.block * 0.75);
      var w = Math.ceil(box.w / block), h = Math.ceil(box.h / block);
      var off = Math.max(3, box.w * 0.08) * (0.7 + 0.3 * Math.sin(f.t / 300));
      var chans = [
        [channelCopy(f, w, h, "#ff0000"), -off, 0],
        [channelCopy(f, w, h, "#00ff00"), 0, off * 0.4],
        [channelCopy(f, w, h, "#0000ff"), off, 0],
      ];
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#000";
      ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.globalCompositeOperation = "lighter";
      for (var i = 0; i < chans.length; i++) {
        ctx.drawImage(chans[i][0], 0, 0, w, h, box.x + chans[i][1], box.y + chans[i][2], box.w, box.h);
      }
      ctx.restore();
    },
  });

  /* 7. Horror */
  NS.styles.register("horror", {
    label: "Horror",
    desc: "Dark scratchy mask",
    draw: function (ctx, box, f) {
      var flick = 0.86 + 0.08 * Math.sin(f.t / 70) * Math.sin(f.t / 190);
      ctx.fillStyle = "rgba(8,2,2," + flick + ")";
      ctx.fillRect(box.x, box.y, box.w, box.h);
      var r = rng(f.seed * 13 + tick(f, 400));
      ctx.strokeStyle = "rgba(180,20,30,0.85)";
      ctx.lineWidth = Math.max(1, box.w / 120);
      var n = 6 + Math.floor(r() * 6);
      for (var i = 0; i < n; i++) {
        var x0 = box.x + r() * box.w, y0 = box.y + r() * box.h;
        var len = box.h * (0.3 + r() * 0.6);
        var ang = -1.2 + r() * 0.5;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + Math.cos(ang) * len * 0.35, y0 + Math.sin(ang) * len);
        ctx.stroke();
      }
    },
  });

  /* 8. Terminal lock */
  NS.styles.register("terminal", {
    label: "Terminal Lock",
    desc: "Command-line lockout",
    draw: function (ctx, box, f) {
      ctx.fillStyle = "#05140a";
      ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.strokeStyle = "#2ee66a";
      ctx.lineWidth = 2;
      ctx.strokeRect(box.x + 1, box.y + 1, box.w - 2, box.h - 2);
      var lines = ["> ACCESS DENIED", "> beta_blockers: LOCKED", "> eyes down, friend"];
      var pad = Math.max(4, box.w * 0.04);
      var lineH = Math.min(box.h / (lines.length + 0.5), box.w / 9);
      ctx.fillStyle = "#2ee66a";
      ctx.textBaseline = "top";
      var size = fitFont(ctx, lines[1], box.w - 2 * pad, lineH, "monospace", "");
      var shown = Math.floor(f.t / 700) % (lines.length + 2);
      for (var i = 0; i < lines.length && i <= shown; i++) {
        var text = lines[i];
        if (i === shown && tick(f, 500) % 2 === 0) text += "_";
        ctx.fillText(text, box.x + pad, box.y + pad + i * (size * 1.3));
      }
    },
  });

  /* 9. Neon circuit */
  NS.styles.register("neon", {
    label: "Neon Circuit",
    desc: "Animated circuit board",
    draw: function (ctx, box, f) {
      ctx.fillStyle = "#050a12";
      ctx.fillRect(box.x, box.y, box.w, box.h);
      var r = rng(f.seed * 31);
      var cell = Math.max(10, Math.min(box.w, box.h) / 6);
      var pulse = 0.55 + 0.45 * Math.sin(f.t / 400);
      ctx.save();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(40,230,255,0.9)";
      ctx.shadowColor = "rgba(40,230,255," + pulse + ")";
      ctx.shadowBlur = 8;
      var n = 5 + Math.floor(r() * 5);
      for (var i = 0; i < n; i++) {
        var x = box.x + Math.floor(r() * (box.w / cell)) * cell;
        var y = box.y + Math.floor(r() * (box.h / cell)) * cell;
        ctx.beginPath();
        ctx.moveTo(x, y);
        var steps = 3 + Math.floor(r() * 4);
        for (var s = 0; s < steps; s++) {
          if (r() < 0.5) x += (r() < 0.5 ? -1 : 1) * cell;
          else y += (r() < 0.5 ? -1 : 1) * cell;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
        // a running dot along the last segment
        var p = (f.t / 1200 + i * 0.17) % 1;
        ctx.fillStyle = "#c8f6ff";
        ctx.beginPath();
        ctx.arc(x - (x - box.x) * p * 0.1, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
  });

  /* 10. Progress bar */
  NS.styles.register("progress", {
    label: "Progress Bar",
    desc: "Progress gauge censor",
    draw: function (ctx, box, f) {
      ctx.fillStyle = "#15161a";
      ctx.fillRect(box.x, box.y, box.w, box.h);
      var pct = Math.min(0.97, ((f.t / 6000) % 1) * 1.1);
      var barH = Math.max(6, Math.min(box.h * 0.22, 18));
      var pad = Math.max(4, box.w * 0.06);
      var bx = box.x + pad, by = box.y + box.h / 2 - barH / 2, bw = box.w - 2 * pad;
      ctx.fillStyle = "#2a2c33";
      ctx.fillRect(bx, by, bw, barH);
      ctx.fillStyle = f.settings.color;
      ctx.fillRect(bx, by, bw * pct, barH);
      if (box.h > 40) {
        ctx.fillStyle = "#cfd2da";
        ctx.textBaseline = "bottom";
        var label = "Downgrading eyeballs... " + Math.floor(pct * 100) + "%";
        fitFont(ctx, label, bw, Math.min(16, box.h * 0.2), "sans-serif", "");
        ctx.fillText(label, bx, by - 4);
      }
    },
  });

  /* 11. Privacy tape */
  NS.styles.register("tape", {
    label: "Privacy Tape",
    desc: "Animated tape cover",
    draw: function (ctx, box, f) {
      ctx.fillStyle = "#f2c518";
      ctx.fillRect(box.x, box.y, box.w, box.h);
      var stripe = Math.max(8, Math.min(box.w, box.h) / 5);
      var shift = (f.t / 40) % (stripe * 2);
      ctx.save();
      ctx.fillStyle = "#111";
      for (var x = box.x - box.h - stripe * 2 + shift; x < box.x + box.w + stripe; x += stripe * 2) {
        ctx.beginPath();
        ctx.moveTo(x, box.y + box.h);
        ctx.lineTo(x + stripe, box.y + box.h);
        ctx.lineTo(x + stripe + box.h, box.y);
        ctx.lineTo(x + box.h, box.y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      if (box.h > 30 && box.w > 80) {
        var text = "NANO NANO APPROVED";
        var size = fitFont(ctx, text, box.w * 0.7, Math.min(box.h * 0.3, 22), "sans-serif", "900");
        ctx.fillStyle = "#f2c518";
        ctx.fillRect(box.x + box.w / 2 - ctx.measureText(text).width / 2 - 6, box.y + box.h / 2 - size * 0.7, ctx.measureText(text).width + 12, size * 1.4);
        ctx.fillStyle = "#111";
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        ctx.fillText(text, box.x + box.w / 2, box.y + box.h / 2);
        ctx.textAlign = "left";
      }
    },
  });

  /* 12. Windows error */
  var ERRORS = [
    "Content blocked by Nano Nano.",
    "Error 0xBETA: visual cortex locked.",
    "This scenery is not licensed for you.",
    "She knows best. Eyes down, friend.",
  ];
  NS.styles.register("winerror", {
    label: "Windows Error",
    desc: "Windows-style popup",
    draw: function (ctx, box, f) {
      ctx.fillStyle = "#ececec";
      ctx.fillRect(box.x, box.y, box.w, box.h);
      var titleH = Math.max(10, Math.min(26, box.h * 0.25));
      ctx.fillStyle = "#1e5fd8";
      ctx.fillRect(box.x, box.y, box.w, titleH);
      ctx.fillStyle = "#fff";
      ctx.textBaseline = "middle";
      var ts = fitFont(ctx, "Visual Cortex", box.w * 0.6, titleH * 0.7, "sans-serif", "");
      ctx.fillText("Visual Cortex", box.x + 6, box.y + titleH / 2);
      // close box
      ctx.fillStyle = "#d33";
      ctx.fillRect(box.x + box.w - titleH + 2, box.y + 2, titleH - 4, titleH - 4);
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      var cx = box.x + box.w - titleH / 2, cy = box.y + titleH / 2, k = titleH * 0.2;
      ctx.beginPath(); ctx.moveTo(cx - k, cy - k); ctx.lineTo(cx + k, cy + k);
      ctx.moveTo(cx + k, cy - k); ctx.lineTo(cx - k, cy + k); ctx.stroke();
      if (box.h > titleH * 2.2) {
        var r = rng(f.seed);
        var msg = ERRORS[Math.floor(r() * ERRORS.length)];
        ctx.fillStyle = "#222";
        var iconR = Math.min(12, (box.h - titleH) * 0.2);
        ctx.fillStyle = "#d33";
        ctx.beginPath(); ctx.arc(box.x + 8 + iconR, box.y + titleH + 8 + iconR, iconR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff";
        fitFont(ctx, "X", iconR * 1.4, iconR * 1.6, "sans-serif", "bold");
        ctx.textAlign = "center";
        ctx.fillText("X", box.x + 8 + iconR, box.y + titleH + 8 + iconR);
        ctx.textAlign = "left";
        ctx.fillStyle = "#222";
        // A small box cannot fit the line; say less rather than clip it.
        var avail = box.w - 20 - iconR * 2;
        var lines = [msg, "Content blocked.", "Blocked.", ""];
        var line = "";
        for (var li = 0; li < lines.length; li++) {
          fitFont(ctx, lines[li], avail * 2, Math.min(14, (box.h - titleH) * 0.3), "sans-serif", "");
          if (ctx.measureText(lines[li]).width <= avail) { line = lines[li]; break; }
        }
        if (line) ctx.fillText(line, box.x + 14 + iconR * 2, box.y + titleH + 8 + iconR);
        // OK button
        var bw = Math.min(60, box.w * 0.3), bh = Math.min(20, (box.h - titleH) * 0.3);
        var bx = box.x + box.w - bw - 8, by = box.y + box.h - bh - 6;
        if (by > box.y + titleH + iconR * 2 + 12) {
          ctx.fillStyle = "#fafafa";
          ctx.fillRect(bx, by, bw, bh);
          ctx.strokeStyle = "#888";
          ctx.lineWidth = 1;
          ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
          ctx.fillStyle = "#222";
          fitFont(ctx, "OK", bw * 0.6, bh * 0.7, "sans-serif", "");
          ctx.textAlign = "center";
          ctx.fillText("OK", bx + bw / 2, by + bh / 2);
          ctx.textAlign = "left";
        }
      }
      void ts;
    },
  });

  /* 13. Custom image */
  var customImg = null;
  var customSrc = null;
  function customImage(f) {
    var src = f.settings.customImage || "";
    if (src !== customSrc) {
      customSrc = src;
      customImg = null;
      if (src) {
        var img = new Image();
        img.onload = function () { customImg = img; };
        try {
          img.src = new URL(src, document.baseURI).href;
        } catch (e) {
          img.src = src;
        }
      }
    }
    return customImg && customImg.naturalWidth ? customImg : null;
  }
  NS.styles.register("custom", {
    label: "Custom Image",
    desc: "Any image from the mod's img folder",
    draw: function (ctx, box, f) {
      var img = customImage(f);
      if (!img) {
        ctx.fillStyle = f.settings.color;
        ctx.fillRect(box.x, box.y, box.w, box.h);
        return;
      }
      // cover: scale to fill the box, centred, cropped
      var s = Math.max(box.w / img.naturalWidth, box.h / img.naturalHeight);
      var dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      ctx.drawImage(img, box.x + (box.w - dw) / 2, box.y + (box.h - dh) / 2, dw, dh);
    },
  });
})();
