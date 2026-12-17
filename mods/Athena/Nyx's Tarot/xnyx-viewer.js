;/* Nyx's Tarot - the 3D card.

   A fork of base's trading-card inspector (src/scripts/50-minigames/
   trading-card-inspector.js) in this mod's own namespace. Kept: the tilt,
   drag, momentum, pinch/scroll zoom, double-click flip and the tilt-driven
   glint. Changed: the tarot aspect (768x1360), a reading panel instead of the
   value panel, reversed cards (front face turned 180 degrees), the deck's own
   back, and a holographic finish that is CSS driven by the tilt angle rather
   than a video, so a holo needs no extra art.

   Two ways in:
     - (xnyx_stage: deck, card, reversed, holo, mode) prints a <div> that this
       file turns into a live card on the next render (inline, in a passage).
     - XNyx.inspect({deck, card, reversed, holo, effect}) opens the modal.
   Loads after xnyx-cards.js (alphabetical), which it needs for the data. */
(function () {
  "use strict";
  try {
    const ROOT = typeof window !== "undefined" ? window : globalThis;
    const NS = (ROOT.XNyx = ROOT.XNyx || {});
    const CARD_ASPECT = 768 / 1360;
    const STYLE_ID = "xnyx-style-7";

    /* ── CSS (injected; the loader does not ship .css files) ─────────────── */
    const CSS = `
.xnyx-center{display:flex;flex-direction:column;align-items:center;gap:.4rem;margin:.4rem auto .6rem;}
.xnyx-stage{position:relative;width:100%;max-width:34rem;height:min(58vh,30rem);overflow:hidden;border-radius:1rem;cursor:grab;touch-action:none;user-select:none;perspective:1350px;perspective-origin:50% 42%;background:radial-gradient(ellipse at 50% 30%,#2a1546 0%,#120a22 55%,#070510 100%);contain:strict;}
.xnyx-stage:active{cursor:grabbing;}
.xnyx-stage.is-thumb{height:auto;aspect-ratio:768/1360;cursor:zoom-in;}
.xnyx-scene{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transform-style:preserve-3d;pointer-events:none;}
.xnyx-object{--tc-w:200px;--tc-h:354px;position:relative;width:var(--tc-w);height:var(--tc-h);transform-style:preserve-3d;will-change:transform;pointer-events:none;}
.xnyx-face{position:absolute;top:50%;left:50%;width:var(--tc-w);height:var(--tc-h);overflow:hidden;backface-visibility:hidden;background:#111;border-radius:4.5% / 2.6%;clip-path:inset(0 round 4.5% 2.6%);box-shadow:0 0 0 1px rgba(0,0,0,.7);}
.xnyx-face-front{transform:translate(-50%,-50%);}
.xnyx-face-back{transform:translate(-50%,-50%) rotateY(180deg);}
.xnyx-media{display:block;width:100%;height:100%;object-fit:cover;border:0!important;border-radius:inherit;clip-path:inherit;pointer-events:none;user-select:none;-webkit-user-drag:none;background:#111;}
.xnyx-face.is-reversed .xnyx-media{transform:rotate(180deg);}
.xnyx-glint{position:absolute;inset:0;z-index:4;pointer-events:none;opacity:0;overflow:hidden;border-radius:inherit;will-change:opacity;}
.xnyx-glint-stripe{position:absolute;top:-25%;left:50%;margin-left:-18%;width:36%;height:150%;will-change:transform;background:linear-gradient(to right,transparent 0%,rgba(255,80,200,.2) 12%,rgba(255,80,200,.05) 22%,rgba(120,180,255,.3) 32%,rgba(220,240,255,.4) 46%,rgba(255,255,255,.42) 50%,rgba(220,255,220,.4) 54%,rgba(180,255,160,.3) 68%,rgba(180,255,160,.05) 78%,rgba(255,220,110,.2) 88%,transparent 100%);}
.xnyx-holo{position:absolute;inset:0;z-index:3;pointer-events:none;border-radius:inherit;opacity:0;will-change:opacity,background-position;mix-blend-mode:color-dodge;background-image:linear-gradient(115deg,transparent 0%,rgba(255,0,110,.55) 18%,rgba(255,200,0,.55) 30%,rgba(0,255,140,.55) 42%,rgba(0,180,255,.6) 54%,rgba(160,0,255,.55) 66%,rgba(255,0,110,.5) 78%,transparent 100%);background-size:260% 260%;background-position:50% 50%;}
.xnyx-holo-spark{position:absolute;inset:0;z-index:3;pointer-events:none;border-radius:inherit;opacity:0;mix-blend-mode:screen;background-image:radial-gradient(circle at 20% 30%,rgba(255,255,255,.35) 0,transparent 8%),radial-gradient(circle at 70% 60%,rgba(255,255,255,.3) 0,transparent 7%),radial-gradient(circle at 40% 80%,rgba(255,255,255,.28) 0,transparent 6%),radial-gradient(circle at 85% 20%,rgba(255,255,255,.3) 0,transparent 6%);background-size:180% 180%;}
.xnyx-stage-actions{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;}
.xnyx-stage-actions .buttonlink,.xnyx-actions .buttonlink{cursor:pointer;}
.xnyx-hint{font-size:.78em;opacity:.65;text-align:center;}
.xnyx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(7.5rem,1fr));gap:.55rem;margin:.5rem 0;}
.xnyx-thumb{position:relative;display:block;width:100%;aspect-ratio:768/1360;overflow:hidden;border-radius:6px;cursor:zoom-in;background:#111;box-shadow:0 .15rem .4rem rgba(0,0,0,.35);}
.xnyx-thumb img{display:block;width:100%;height:100%;object-fit:cover;border:0!important;}
.xnyx-thumb.is-holo::after{content:"HOLO";position:absolute;right:.3rem;top:.3rem;padding:.1rem .35rem;border-radius:999px;font-size:.6rem;font-weight:800;color:#fff;background:linear-gradient(90deg,#cc00b0,#00b8e6,#f0d830);text-shadow:0 1px 0 rgba(0,0,0,.45);}
.xnyx-thumb .xnyx-holo{opacity:.35;background-position:30% 40%;}
.xnyx-thumb-label{display:block;text-align:center;font-size:.72em;opacity:.8;margin-top:.15rem;}
.xnyx-badge{position:absolute;left:.3rem;top:.3rem;padding:.1rem .35rem;border-radius:999px;font-size:.6rem;font-weight:800;color:#fff;background:rgba(0,0,0,.65);}
.xnyx-badge.is-new{background:#2e9e5b;}
.xnyx-badge.is-newfinish{background:#7a5cbe;}
.xnyx-thumb.is-missing{opacity:.28;filter:grayscale(.8);cursor:default;}
.xnyx-thumb.is-empty{display:flex;align-items:center;justify-content:center;border:2px dashed rgba(224,201,138,.45);background:rgba(0,0,0,.25);cursor:pointer;}
.xnyx-empty-text{font-size:.72rem;text-align:center;opacity:.7;line-height:1.2;}
.xnyx-slots{grid-template-columns:repeat(auto-fill,minmax(4.6rem,1fr));gap:.4rem;}
.xnyx-slot{cursor:pointer;border-radius:8px;padding:2px;}
.xnyx-choices{grid-template-columns:repeat(auto-fill,minmax(6rem,1fr));}
.xnyx-slot.is-picking{outline:3px solid #e0c98a;}
.xnyx-slot .xnyx-thumb{cursor:pointer;}
.xnyx-choice{cursor:pointer;border-radius:8px;padding:2px;}
.xnyx-choice.is-current{outline:3px solid #2e9e5b;}
.xnyx-choice .xnyx-thumb{cursor:pointer;}
.xnyx-section-head{margin:1rem 0 .3rem;padding-bottom:.25rem;border-bottom:1px solid rgba(224,201,138,.45);font-weight:900;color:#e0c98a;letter-spacing:.06em;text-transform:uppercase;font-size:.9em;text-align:left;display:flex;gap:.6rem;align-items:center;flex-wrap:wrap;}
.xnyx-count{font-weight:400;opacity:.75;text-transform:none;letter-spacing:0;}
.xnyx-section-head .buttonlink{font-size:.75rem;padding:.2rem .5rem;text-transform:none;letter-spacing:0;cursor:pointer;}
.xnyx-theme-tabs{display:flex;flex-wrap:wrap;gap:.3rem;margin:.4rem 0;}
.xnyx-tab{font-size:.72rem;padding:.2rem .5rem;opacity:.75;cursor:pointer;}
.xnyx-tab.is-active{opacity:1;outline:2px solid #e0c98a;}
.xnyx-pulls .xnyx-thumb{box-shadow:0 0 .8rem rgba(224,201,138,.35);}
.xnyx-tier-row{display:grid;grid-template-columns:3.2rem minmax(0,1fr);gap:.7rem;align-items:center;padding:.45rem 0;border-top:1px solid rgba(255,255,255,.08);}
.xnyx-tier-icon{font-size:1.8rem;text-align:center;}
.xnyx-deck-row{display:grid;grid-template-columns:4.2rem minmax(0,1fr);gap:.7rem;align-items:center;padding:.45rem 0;border-top:1px solid rgba(255,255,255,.08);}
.xnyx-deck-row img{display:block;width:100%;aspect-ratio:768/1360;object-fit:cover;border-radius:4px;border:0!important;}
.xnyx-deck-name{font-weight:800;}
.xnyx-pack-head{margin:.9rem 0 .2rem;padding-bottom:.25rem;border-bottom:1px solid rgba(224,201,138,.45);text-align:left;}
.xnyx-pack-name{font-weight:900;color:#e0c98a;letter-spacing:.06em;text-transform:uppercase;font-size:.9em;}
.xnyx-pack-line{font-size:.82em;opacity:.75;font-style:italic;margin-left:.5em;}
.xnyx-deck-note{font-size:.82em;opacity:.75;}
.xnyx-owned{margin-left:.5em;font-weight:400;color:#d3d3d3;opacity:.8;}
.xnyx-slip{margin:.5rem auto;max-width:34rem;padding:.7rem 1rem;border-radius:.6rem;background:linear-gradient(160deg,#1a1024 0%,#0e0a16 100%);border:1px solid #4a3466;color:#e6d8f2;font-style:italic;text-shadow:0 1px 2px rgba(0,0,0,.6);}
.xnyx-slip b{font-style:normal;color:#e0c98a;}
.xnyx-modal{width:min(96vw,76rem);max-width:min(96vw,76rem);max-height:min(94dvh,54rem);margin:auto;border:0;padding:0;overflow:hidden;background:transparent;z-index:100000;color:var(--theme-text-color,#f0f8e6);opacity:0;transition:opacity 140ms ease;}
.xnyx-modal[open],.xnyx-modal.open{opacity:1;}
.xnyx-modal::backdrop{background:rgba(4,3,10,.86);}
.xnyx-modal *{box-sizing:border-box;}
.xnyx-frame{position:relative;width:100%;max-height:inherit;overflow:hidden;display:grid;grid-template-rows:auto minmax(0,1fr);border:max(.25vmin,1px) solid var(--theme-table-border-color,#5a4372);border-radius:var(--border-radius-xcl-lg,1.6rem);background:linear-gradient(180deg,rgba(50,33,76,.97),rgba(12,9,24,.99));box-shadow:var(--shadow-xcl-sm,.15rem .15rem 0 #000),0 1.5rem 4rem rgba(0,0,0,.55);}
.xnyx-head{display:flex;gap:.75rem;align-items:center;justify-content:space-between;padding:clamp(.62rem,1.6vw,1rem);border-bottom:1px solid rgba(255,255,255,.1);background:rgba(0,0,0,.18);}
.xnyx-title{font-size:clamp(1rem,2.2vw,1.55rem);line-height:1.05;font-weight:800;text-shadow:var(--text-shadow-xcl-sm,.06rem .06rem 0 #000);}
.xnyx-subtitle{margin-top:.18rem;font-size:clamp(.62rem,1.3vw,.86rem);opacity:.7;letter-spacing:.04em;text-transform:uppercase;}
.xnyx-modal.is-holo .xnyx-title::after{content:"HOLO";display:inline-block;margin-left:.5rem;padding:.12rem .4rem;border-radius:999px;font-size:.48em;line-height:1;vertical-align:middle;color:#fff;background:linear-gradient(90deg,#cc00b0,#00b8e6,#f0d830);text-shadow:0 1px 0 rgba(0,0,0,.45);}
.xnyx-actions{display:flex;align-items:center;gap:.4rem;}
.xnyx-actions button{appearance:none;border:max(.18vmin,1px) solid rgba(255,255,255,.22);border-radius:var(--border-radius-xcl-sm,.8rem);background:linear-gradient(180deg,var(--theme-button-color1,#d8bfd8),var(--theme-button-color3,#9882b8));color:var(--theme-dropdown-text-color,#2d1b3d);font:inherit;font-size:.82rem;font-weight:800;line-height:1;padding:.6rem .8rem;cursor:pointer;box-shadow:0 .18rem 0 rgba(0,0,0,.22);}
.xnyx-actions button:hover{filter:brightness(1.08);}
.xnyx-body{min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(14rem,20rem);gap:clamp(.55rem,1.5vw,1rem);padding:clamp(.55rem,1.5vw,1rem);}
.xnyx-body .xnyx-stage{max-width:none;height:min(74vh,44rem);}
.xnyx-readout{min-width:0;align-self:stretch;overflow:auto;border-radius:var(--border-radius-xcl-sm,1rem);border:max(.2vmin,1px) solid rgba(255,255,255,.1);background:rgba(0,0,0,.28);padding:clamp(.65rem,1.45vw,.95rem);font-size:clamp(.72rem,1.3vw,.9rem);}
.xnyx-read-title{font-size:1.12em;font-weight:900;line-height:1.08;margin-bottom:.6rem;text-shadow:var(--text-shadow-xcl-sm,.05rem .05rem 0 #000);}
.xnyx-read-row{display:grid;grid-template-columns:5.8rem minmax(0,1fr);gap:.45rem;align-items:baseline;padding:.38rem 0;border-top:1px solid rgba(255,255,255,.08);}
.xnyx-read-row span{opacity:.62;text-transform:uppercase;font-size:.74em;letter-spacing:.08em;}
.xnyx-read-row b{min-width:0;overflow-wrap:anywhere;}
.xnyx-read-line{margin-top:.7rem;padding-top:.5rem;border-top:1px solid rgba(255,255,255,.08);font-style:italic;color:#e6d8f2;}
.xnyx-help{margin-top:.8rem;font-size:.76em;line-height:1.3;opacity:.65;}
@media (max-width:780px){.xnyx-modal{width:98vw;max-width:98vw;max-height:96dvh;}.xnyx-body{grid-template-columns:1fr;}.xnyx-body .xnyx-stage{height:min(62vh,34rem);}.xnyx-readout{max-height:28vh;}.xnyx-stage{height:min(52vh,26rem);}}
@media (prefers-reduced-motion:reduce){.xnyx-modal{transition:none;}}
`;
    function injectCss() {
      if (document.getElementById(STYLE_ID)) return;
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = CSS;
      (document.head || document.documentElement).appendChild(style);
    }
    injectCss();

    /* ── Helpers ─────────────────────────────────────────────────────────── */
    function clamp(n, min, max) {
      n = Number(n);
      if (!Number.isFinite(n)) return min;
      return Math.max(min, Math.min(max, n));
    }
    function esc(v) {
      return String(v == null ? "" : v)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    }
    function playUi(kind) {
      try {
        const mgr = ROOT.xclAudioManager;
        if (mgr && typeof mgr.playSynth === "function") {
          mgr.playSynth(kind === "hover" ? "bb_hover" : "bb_click");
        }
      } catch (e) {}
    }
    function cardInfo(spec) {
      const deck = NS.deckBySlug ? NS.deckBySlug(spec.deck) : null;
      const isBack = spec.card === "back" || spec.card === undefined || spec.card === null || spec.card === "";
      const card = !isBack && NS.card ? NS.card(spec.card) : null;
      return { deck: deck, card: card, isBack: isBack };
    }
    function frontSrc(spec) {
      const info = cardInfo(spec);
      if (!info.deck) return "";
      if (info.isBack || !info.card) return backSrc(spec);
      return "img/xnyx/" + info.deck.slug + "/" + info.card.file;
    }
    // The deck's back, corrected copy first (see FIXED_BACKS in xnyx-cards.js).
    function backSrc(spec, thumb) {
      const info = cardInfo(spec);
      if (!info.deck) return "";
      return NS.backSrc ? NS.backSrc(info.deck.slug, thumb) : "img/xnyx/" + info.deck.slug + "/back.png";
    }
    function makeMedia(src, alt) {
      const el = document.createElement("img");
      el.src = src;
      el.decoding = "async";
      el.loading = "eager";
      el.alt = alt || "";
      el.className = "xnyx-media";
      el.draggable = false;
      return el;
    }

    /* ── The 3D object ─────────────────────────────────────────────────────
       createViewer(stage, opts): opts.faceDown shows the back as the front
       face (the draw beat), opts.auto starts the slow spin, opts.interactive
       enables drag/zoom/flip. Every tick checks the stage is still in the
       document so a passage change cannot leave a loop running. */
    function createViewer(stage, opts) {
      opts = opts || {};
      const reduceMotion = !!(ROOT.matchMedia && ROOT.matchMedia("(prefers-reduced-motion: reduce)").matches);
      const scene = document.createElement("div");
      scene.className = "xnyx-scene";
      const box = document.createElement("div");
      box.className = "xnyx-object";
      scene.appendChild(box);
      stage.appendChild(scene);

      const faces = {};
      ["front", "back"].forEach((name) => {
        const f = document.createElement("div");
        f.className = "xnyx-face xnyx-face-" + name;
        box.appendChild(f);
        faces[name] = f;
      });

      let glintStripe = null;
      let holoLayer = null;
      let sparkLayer = null;
      const st = {
        auto: !!opts.auto && !reduceMotion, dragging: false,
        rotX: -8, rotY: opts.faceDown ? 200 : 18, velX: 0, velY: 0, zoom: 1,
        raf: 0, lastT: 0, lastApplyT: 0, prevX: 0, prevY: 0,
        pointers: new Map(), pinchDist: 0, pinchZoom: 1, alive: true,
      };
      const cache = { tx: "", ty: "", z: "", op: "", tr: "", hp: "", shown: true };

      function apply() {
        const rx = st.rotX.toFixed(2), ry = st.rotY.toFixed(2), zs = st.zoom.toFixed(3);
        if (rx !== cache.tx || ry !== cache.ty || zs !== cache.z) {
          box.style.transform = "rotateX(" + rx + "deg) rotateY(" + ry + "deg) scale(" + zs + ")";
          cache.tx = rx; cache.ty = ry; cache.z = zs;
        }
        if (!glintStripe && !holoLayer) return;
        const sinY = Math.sin((st.rotY * Math.PI) / 180);
        const cosY = Math.cos((st.rotY * Math.PI) / 180);
        const sinX = Math.sin((st.rotX * Math.PI) / 180);
        const facing = cosY > 0;
        if (glintStripe) {
          const intensity = facing ? Math.min(1, Math.abs(sinY * cosY) * 2.4) : 0;
          const op = intensity.toFixed(3);
          const visible = op !== "0.000";
          if (visible !== cache.shown) {
            glintStripe.parentNode.style.display = visible ? "" : "none";
            cache.shown = visible;
          }
          if (visible) {
            if (op !== cache.op) { glintStripe.parentNode.style.opacity = op; cache.op = op; }
            const transform = "rotate(12deg) translateX(" + (sinY * 300).toFixed(1) + "%)";
            if (transform !== cache.tr) { glintStripe.style.transform = transform; cache.tr = transform; }
          }
        }
        if (holoLayer) {
          // The rainbow slides with the tilt and is brightest off-axis, like a real foil.
          const strength = facing ? clamp(0.28 + Math.abs(sinY) * 0.9 + Math.abs(sinX) * 0.5, 0, 0.95) : 0;
          const px = (50 + sinY * 70).toFixed(1) + "% " + (50 + sinX * 70).toFixed(1) + "%";
          if (px !== cache.hp) {
            holoLayer.style.backgroundPosition = px;
            sparkLayer.style.backgroundPosition = (50 - sinY * 40).toFixed(1) + "% " + (50 - sinX * 40).toFixed(1) + "%";
            cache.hp = px;
          }
          holoLayer.style.opacity = strength.toFixed(3);
          sparkLayer.style.opacity = (strength * 0.8).toFixed(3);
        }
      }

      function sizeToStage() {
        const rect = stage.getBoundingClientRect();
        const maxH = Math.min(rect.height * 0.86, 760);
        const maxW = Math.min(rect.width * 0.8, 430);
        let h = maxH, w = h * CARD_ASPECT;
        if (w > maxW) { w = maxW; h = w / CARD_ASPECT; }
        box.style.setProperty("--tc-w", w + "px");
        box.style.setProperty("--tc-h", h + "px");
      }

      function setCard(spec) {
        faces.front.innerHTML = "";
        faces.back.innerHTML = "";
        glintStripe = null; holoLayer = null; sparkLayer = null;
        const info = cardInfo(spec);
        const name = info.card ? info.card.name : "Card back";
        if (opts.faceDown) {
          faces.front.appendChild(makeMedia(backSrc(spec), "Card back"));
          faces.back.appendChild(makeMedia(backSrc(spec), "Card back"));
          faces.front.classList.remove("is-reversed");
        } else {
          faces.front.appendChild(makeMedia(frontSrc(spec), name));
          faces.back.appendChild(makeMedia(backSrc(spec), "Card back"));
          faces.front.classList.toggle("is-reversed", !!spec.reversed);
          if (spec.holo) {
            holoLayer = document.createElement("div");
            holoLayer.className = "xnyx-holo";
            sparkLayer = document.createElement("div");
            sparkLayer.className = "xnyx-holo-spark";
            faces.front.appendChild(holoLayer);
            faces.front.appendChild(sparkLayer);
            const glintEl = document.createElement("div");
            glintEl.className = "xnyx-glint";
            glintStripe = document.createElement("div");
            glintStripe.className = "xnyx-glint-stripe";
            glintEl.appendChild(glintStripe);
            faces.front.appendChild(glintEl);
          }
        }
        box.classList.toggle("is-holo", !!spec.holo);
        sizeToStage();
        st.velX = 0; st.velY = 0; st.zoom = 1;
        cache.tx = ""; cache.ty = ""; cache.z = ""; cache.op = ""; cache.tr = ""; cache.hp = ""; cache.shown = true;
        apply();
      }

      function tick(now) {
        if (!st.alive || !document.contains(stage)) { st.raf = 0; return; }
        if (!st.lastT) st.lastT = now;
        const dt = Math.min(0.08, (now - st.lastT) / 1000);
        st.lastT = now;
        if (st.auto && !st.dragging && st.pointers.size === 0) st.rotY += dt * (opts.autoSpeed || 18);
        if (!st.dragging) {
          st.rotX += st.velX * dt; st.rotY += st.velY * dt;
          st.velX *= 0.91; st.velY *= 0.91;
          if (Math.abs(st.velX) < 0.04) st.velX = 0;
          if (Math.abs(st.velY) < 0.04) st.velY = 0;
        }
        st.rotX = clamp(st.rotX, -64, 64);
        const pureAuto = st.auto && !st.dragging && st.pointers.size === 0 && st.velX === 0 && st.velY === 0;
        if (!pureAuto || now - st.lastApplyT >= 33) { apply(); st.lastApplyT = now; }
        if (!st.auto && !st.dragging && st.pointers.size === 0 && st.velX === 0 && st.velY === 0) { st.raf = 0; return; }
        st.raf = requestAnimationFrame(tick);
      }
      function kick() { if (st.raf) return; st.lastT = 0; st.raf = requestAnimationFrame(tick); }
      function start() { st.lastT = 0; if (!st.raf) st.raf = requestAnimationFrame(tick); }
      function pause() { if (st.raf) cancelAnimationFrame(st.raf); st.raf = 0; }

      function dist2(a, b) { const dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }
      function pointerList() { return Array.from(st.pointers.values()); }
      function onPointerDown(e) {
        if (e.target.closest("button, a, tw-link")) return;
        st.auto = false;
        st.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        try { stage.setPointerCapture(e.pointerId); } catch (_) {}
        const pts = pointerList();
        if (pts.length === 1) { st.dragging = true; st.prevX = e.clientX; st.prevY = e.clientY; st.velX = 0; st.velY = 0; }
        else if (pts.length === 2) { st.dragging = false; st.pinchDist = Math.max(1, dist2(pts[0], pts[1])); st.pinchZoom = st.zoom; }
        kick();
      }
      function onPointerMove(e) {
        if (!st.pointers.has(e.pointerId)) return;
        st.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const pts = pointerList();
        if (pts.length >= 2) {
          const d = Math.max(1, dist2(pts[0], pts[1]));
          st.zoom = clamp(st.pinchZoom * (d / st.pinchDist), 0.72, 2.35);
          return;
        }
        if (!st.dragging) return;
        const dx = e.clientX - st.prevX, dy = e.clientY - st.prevY;
        st.rotY += dx * 0.5; st.rotX -= dy * 0.5;
        st.velY = dx * 5.4; st.velX = -dy * 5.4;
        st.prevX = e.clientX; st.prevY = e.clientY;
      }
      function onPointerUp(e) {
        st.pointers.delete(e.pointerId);
        try { stage.releasePointerCapture(e.pointerId); } catch (_) {}
        st.dragging = st.pointers.size === 1;
        if (st.dragging) { const pts = pointerList(); st.prevX = pts[0].x; st.prevY = pts[0].y; }
      }
      function onWheel(e) { e.preventDefault(); st.auto = false; st.zoom = clamp(st.zoom - e.deltaY * 0.0012, 0.72, 2.35); kick(); }
      function onDblClick(e) { e.preventDefault(); st.auto = false; st.rotY += 180; kick(); }
      function onResize() { if (st.alive && document.contains(stage)) sizeToStage(); }

      if (opts.interactive !== false) {
        stage.addEventListener("pointerdown", onPointerDown);
        stage.addEventListener("pointermove", onPointerMove);
        stage.addEventListener("pointerup", onPointerUp);
        stage.addEventListener("pointercancel", onPointerUp);
        stage.addEventListener("pointerleave", onPointerUp);
        stage.addEventListener("wheel", onWheel, { passive: false });
        stage.addEventListener("dblclick", onDblClick);
      }
      ROOT.addEventListener("resize", onResize);

      return {
        setCard: setCard, start: start, pause: pause,
        destroy: function () {
          st.alive = false; pause();
          ROOT.removeEventListener("resize", onResize);
          stage.removeEventListener("pointerdown", onPointerDown);
          stage.removeEventListener("pointermove", onPointerMove);
          stage.removeEventListener("pointerup", onPointerUp);
          stage.removeEventListener("pointercancel", onPointerUp);
          stage.removeEventListener("pointerleave", onPointerUp);
          stage.removeEventListener("wheel", onWheel);
          stage.removeEventListener("dblclick", onDblClick);
        },
        pose: function (x, y, z, auto) { st.rotX = x; st.rotY = y; st.zoom = z || st.zoom; st.velX = 0; st.velY = 0; st.auto = !!auto; apply(); if (st.auto) kick(); },
        toggleAuto: function () { st.auto = !st.auto; if (st.auto) kick(); },
      };
    }

    /* ── Modal inspector ─────────────────────────────────────────────────── */
    let ui = null;
    let viewer = null;

    function close() { if (ui) ui.close("close"); }

    function readoutHtml(spec) {
      const info = cardInfo(spec);
      const parts = [];
      const title = info.card ? info.card.numeral + "  " + info.card.name : "Card back";
      parts.push("<div class='xnyx-read-title'>" + esc(title) + "</div>");
      parts.push("<div class='xnyx-read-row'><span>Deck</span><b>" + esc(info.deck ? info.deck.label : "") + "</b></div>");
      if (info.card) {
        parts.push("<div class='xnyx-read-row'><span>Drawn</span><b>" + (spec.reversed ? "Reversed" : "Upright") + "</b></div>");
        parts.push("<div class='xnyx-read-row'><span>Finish</span><b>" + (spec.holo ? "Holographic" : "Standard print") + "</b></div>");
        const effect = spec.effect || (NS.describe ? NS.describe(info.card.n, !!spec.reversed) : "");
        if (effect) parts.push("<div class='xnyx-read-row'><span>" + (spec.effectLabel || "Effect") + "</span><b>" + esc(effect) + "</b></div>");
        if (spec.line !== false) {
          const line = spec.line || (NS.line ? NS.line(info.card.n, !!spec.reversed) : "");
          if (line) parts.push("<div class='xnyx-read-line'>" + esc(line) + "</div>");
        }
      }
      parts.push("<div class='xnyx-help'>Drag to tilt &middot; double-click to flip &middot; scroll to zoom</div>");
      return parts.join("");
    }

    function ensureUi() {
      if (ui) close();
      const shell = ROOT.GE && ROOT.GE.DialogShell && ROOT.GE.DialogShell.create({
        id: "xnyx-modal", className: "xnyx-modal", bodyClass: "xnyx-frame",
        labelledBy: "xnyx-title", closeSelector: "[data-xnyx-action='close']",
        initialFocusSelector: ".xnyx-close", hotkeyPolicy: "allow-menu",
        onClose: function () {
          if (viewer) viewer.destroy();
          viewer = null; ui = null;
          playUi("click");
          shell.destroy();
        },
      });
      if (!shell) return null;
      shell.body.innerHTML =
        "<div class='xnyx-head'><div>" +
        "<div id='xnyx-title' class='xnyx-title'>Tarot</div>" +
        "<div class='xnyx-subtitle'>Nyx&#039;s tarot</div>" +
        "</div><div class='xnyx-actions'>" +
        "<button type='button' data-xnyx-action='front'>Front</button>" +
        "<button type='button' data-xnyx-action='back'>Back</button>" +
        "<button type='button' data-xnyx-action='auto'>Spin</button>" +
        "<button type='button' class='xnyx-close' data-xnyx-action='close' aria-label='Close'>&#x2715;</button>" +
        "</div></div>" +
        "<div class='xnyx-body'>" +
        "<div class='xnyx-stage' aria-label='3D card. Drag to rotate, double-click to flip.'></div>" +
        "<aside class='xnyx-readout'></aside>" +
        "</div>";
      ui = {
        modal: shell.dialog,
        title: shell.body.querySelector(".xnyx-title"),
        subtitle: shell.body.querySelector(".xnyx-subtitle"),
        stage: shell.body.querySelector(".xnyx-stage"),
        readout: shell.body.querySelector(".xnyx-readout"),
        open: function (trigger) { return shell.open(trigger); },
        close: function (v) { shell.close(v); },
        destroy: function () { if (viewer) viewer.destroy(); viewer = null; ui = null; shell.destroy(); },
        focusInitial: function () { return shell.focusInitial(); },
      };
      viewer = createViewer(ui.stage, { auto: true, interactive: true });
      shell.dialog.addEventListener("click", function (e) {
        const btn = e.target.closest("[data-xnyx-action]");
        if (!btn || !shell.dialog.contains(btn)) return;
        const action = btn.getAttribute("data-xnyx-action");
        if (action === "front") { playUi("click"); viewer.pose(-6, 0, 1.1, false); }
        else if (action === "back") { playUi("click"); viewer.pose(-6, 180, 1.1, false); }
        else if (action === "auto") { playUi("click"); viewer.toggleAuto(); }
      });
      return ui;
    }

    function inspect(spec, triggerEl) {
      spec = spec || {};
      const info = cardInfo(spec);
      if (!info.deck) return false;
      const u = ensureUi();
      if (!u) return false;
      u.title.textContent = info.card ? info.card.name : "Card back";
      u.subtitle.textContent = (info.deck.label + " deck" + (info.card ? " · " + (spec.reversed ? "Reversed" : "Upright") : ""));
      u.modal.classList.toggle("is-holo", !!spec.holo);
      u.readout.innerHTML = readoutHtml(spec);
      if (!u.open(triggerEl || document.activeElement)) { u.destroy(); return false; }
      viewer.setCard(spec);
      viewer.start();
      playUi("click");
      u.focusInitial();
      return true;
    }

    /* ── Inline stages and thumbs printed by passages ────────────────────── */
    function specFromEl(el) {
      const card = el.getAttribute("data-xnyx-card");
      return {
        deck: el.getAttribute("data-xnyx-deck") || "",
        card: card === "back" || card === null ? "back" : Number(card),
        reversed: el.getAttribute("data-xnyx-reversed") === "1",
        holo: el.getAttribute("data-xnyx-holo") === "1",
        effect: el.getAttribute("data-xnyx-effect") || "",
        effectLabel: el.getAttribute("data-xnyx-effect-label") || "",
      };
    }

    function mountStage(el) {
      if (!el || el.getAttribute("data-xnyx-mounted") === "1") return;
      el.setAttribute("data-xnyx-mounted", "1");
      const spec = specFromEl(el);
      const mode = el.getAttribute("data-xnyx-mode") || "front";
      const faceDown = mode === "back";
      const v = createViewer(el, { auto: true, autoSpeed: faceDown ? 14 : 10, faceDown: faceDown, interactive: true });
      v.setCard(spec);
      v.start();
      if (!faceDown && el.getAttribute("data-xnyx-inspect") !== "0") {
        const actions = document.createElement("div");
        actions.className = "xnyx-stage-actions";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "buttonlink";
        btn.textContent = "🔍 Inspect";
        btn.addEventListener("click", function (e) { e.preventDefault(); inspect(spec, btn); });
        actions.appendChild(btn);
        const hint = document.createElement("div");
        hint.className = "xnyx-hint";
        hint.textContent = "Drag to tilt · double-click to flip";
        el.insertAdjacentElement("afterend", actions);
        actions.insertAdjacentElement("afterend", hint);
      }
    }

    function mountAll(root) {
      const scope = root && root.querySelectorAll ? root : document;
      scope.querySelectorAll(".xnyx-stage[data-xnyx-deck]:not([data-xnyx-mounted])").forEach(mountStage);
    }

    function onRender(detail) {
      try {
        const nodes = detail && detail.nodes;
        if (nodes && nodes.length) {
          Array.from(nodes).forEach((n) => {
            if (!n || !n.querySelectorAll) return;
            if (n.matches && n.matches(".xnyx-stage[data-xnyx-deck]")) mountStage(n);
            mountAll(n);
          });
        } else {
          mountAll(document);
        }
      } catch (e) {}
    }
    try {
      const a = ROOT.XLowe || ROOT.Harlowe;
      if (a && typeof a.onRender === "function") a.onRender(function (d) { onRender(d); });
      else document.addEventListener("xlowe:render", function (ev) { onRender(ev.detail); });
    } catch (e) {}
    // A stage printed by a (link:) hook lands after the render batch that made the link; sweep on clicks too.
    document.addEventListener("click", function () { setTimeout(function () { mountAll(document); }, 0); }, true);

    // Thumbs open the modal.
    document.addEventListener("click", function (e) {
      const t = e.target && e.target.closest && e.target.closest(".xnyx-thumb[data-xnyx-deck]");
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      inspect(specFromEl(t), t);
    }, true);

    /* ── HTML printed by passages ────────────────────────────────────────── */
    function attrs(deck, card, reversed, holo) {
      return "data-xnyx-deck=\"" + esc(deck) + "\" data-xnyx-card=\"" + esc(card) + "\"" +
        (reversed ? " data-xnyx-reversed=\"1\"" : "") + (holo ? " data-xnyx-holo=\"1\"" : "");
    }
    // (xnyx_stage: deck, card|"back", reversed, holo, mode, effect, effectLabel)
    function stageHtml(deck, card, reversed, holo, mode, effect, effectLabel) {
      const isBack = card === "back" || card === undefined || card === null;
      return "<div class=\"xnyx-stage\" " + attrs(deck, isBack ? "back" : card, reversed, holo) +
        " data-xnyx-mode=\"" + (mode === "back" || isBack ? "back" : "front") + "\"" +
        (effect ? " data-xnyx-effect=\"" + esc(effect) + "\"" : "") +
        (effectLabel ? " data-xnyx-effect-label=\"" + esc(effectLabel) + "\"" : "") +
        "></div>";
    }
    // (xnyx_thumb: deck, card) a small face for the browse grid (the -thumb.jpg, 192x340); holo marked from $xnyx_holos
    function thumbHtml(deck, card) {
      const holo = NS.hasHolo ? NS.hasHolo(deck, card) : false;
      const c = NS.card ? NS.card(card) : null;
      const src = frontSrc({ deck: deck, card: card }).replace(/\.png$/, "-thumb.jpg");
      return "<div class=\"xnyx-thumb" + (holo ? " is-holo" : "") + "\" " + attrs(deck, card, false, holo) + ">" +
        "<img src=\"" + esc(src) + "\" alt=\"" + esc(c ? c.name : "") + "\" loading=\"lazy\">" +
        (holo ? "<div class=\"xnyx-holo\"></div>" : "") + "</div>" +
        "<span class=\"xnyx-thumb-label\">" + esc(c ? c.numeral + " " + c.name : "") + "</span>";
    }
    // (xnyx_back_img: deck) the deck back thumbnail as a plain <img> (counter rows, deck picker); the 3D stage uses the full PNG
    function backImgHtml(deck) {
      return "<img src=\"" + esc(backSrc({ deck: deck, card: "back" }, true)) + "\" alt=\"" + esc(deck) + " deck\" loading=\"lazy\">";
    }

    NS.inspect = inspect;
    NS.closeInspector = close;
    NS.mountAll = mountAll;
    NS.stageHtml = stageHtml;
    NS.thumbHtml = thumbHtml;

    /* Registered below through GE.registerMacroOnce. Listed here literally so the
       xcl-mod-verification macro checker can harvest the names:
         Harlowe.macro("xnyx_stage")
         Harlowe.macro("xnyx_thumb")
         Harlowe.macro("xnyx_back_img")
    */
    const MACROS = {
      xnyx_stage: stageHtml,
      xnyx_thumb: thumbHtml,
      xnyx_back_img: backImgHtml,
    };
    Object.keys(MACROS).forEach((name) => {
      if (ROOT.GE && typeof ROOT.GE.registerMacroOnce === "function") ROOT.GE.registerMacroOnce(name, MACROS[name]);
      else if (ROOT.Harlowe && typeof ROOT.Harlowe.macro === "function") { try { ROOT.Harlowe.macro(name, MACROS[name]); } catch (e) {} }
    });
  } catch (e) {
    try { console.error("[Nyx's Tarot] xnyx-viewer.js failed to load", e); } catch (_) {}
  }
})();
