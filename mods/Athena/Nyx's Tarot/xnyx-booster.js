;/* Nyx's Tarot - opening a booster.

   The ceremony: a 3D booster pack sits on the counter. The player drags across
   its top (finger on mobile, mouse on PC) to tear the foil; the strip comes
   away, a puff of smoke rises from the tear, the pack drops out of the way and
   the pulled cards line up face down. Each card flips when clicked, and
   $xnyx_opened goes true once the last one is turned. "Reveal all" and "Skip"
   short-circuit it, and the mod setting "Booster Opening:
   Instant" skips it every time.

   Printed by (xnyx_booster_html: tier, pulls) as an empty container; this file
   fills it on the next render. The pack art is img/xnyx/packs/<tier>.png and
   <tier>-back.png (512x768, Core media pack); TIER_LOOK.strip is where each
   one's perforation line sits, so the tear-off strip lines up with the art. If
   the art is missing a CSS foil stands in, so the flow never depends on it. */
(function () {
  "use strict";
  try {
    const ROOT = typeof window !== "undefined" ? window : globalThis;
    const NS = (ROOT.XNyx = ROOT.XNyx || {});
    const STYLE_ID = "xnyx-booster-style-6";
    const CSS = `
.xnyx-booster{position:relative;width:100%;max-width:38rem;margin:.4rem auto;user-select:none;}
.xnyx-booster-stage{position:relative;height:min(52vh,26rem);overflow:hidden;border-radius:1rem;background:radial-gradient(ellipse at 50% 35%,#2a1546 0%,#120a22 55%,#070510 100%);perspective:1200px;perspective-origin:50% 45%;touch-action:none;cursor:grab;}
.xnyx-booster-stage.is-torn{cursor:default;}
.xnyx-pack{position:absolute;left:50%;top:50%;width:var(--pk-w,190px);height:var(--pk-h,300px);margin-left:calc(var(--pk-w,190px) / -2);margin-top:calc(var(--pk-h,300px) / -2);transform-style:preserve-3d;transition:transform .9s cubic-bezier(.2,.7,.2,1),opacity .6s ease;will-change:transform;}
.xnyx-pack.is-idle{animation:xnyx-pack-sway 3.2s ease-in-out infinite;}
@keyframes xnyx-pack-sway{0%,100%{transform:rotateY(-14deg) rotateX(6deg)}50%{transform:rotateY(14deg) rotateX(-4deg)}}
.xnyx-pack.is-torn{animation:none;transform:rotateY(0) rotateX(70deg) translateY(90px) scale(.7);opacity:0;}
.xnyx-pack-body,.xnyx-pack-strip,.xnyx-pack-rear{position:absolute;left:0;width:100%;overflow:hidden;backface-visibility:hidden;border-radius:6px;box-shadow:0 0 0 1px rgba(0,0,0,.6),0 .6rem 1.4rem rgba(0,0,0,.55);}
.xnyx-pack-body,.xnyx-pack-rear{top:0;height:100%;}
.xnyx-pack-rear{transform:rotateY(180deg);}
.xnyx-pack-strip{top:0;height:11.5%;border-radius:6px 6px 0 0;transition:transform .55s cubic-bezier(.3,.8,.3,1),opacity .55s ease;z-index:2;}
.xnyx-pack-strip.is-off{transform:translate(120%,-40%) rotate(22deg);opacity:0;}
.xnyx-pack-face-art{background-repeat:no-repeat;background-position:left top;}
.xnyx-pack-foil{position:absolute;inset:0;background:linear-gradient(135deg,var(--pk-c1) 0%,var(--pk-c2) 35%,#fff8 48%,var(--pk-c2) 60%,var(--pk-c1) 100%);}
.xnyx-pack-foil::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 6px,rgba(255,255,255,.08) 6px 7px);mix-blend-mode:overlay;}
.xnyx-pack-label{position:absolute;left:0;right:0;top:24%;text-align:center;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.7);font-size:1.05rem;pointer-events:none;}
.xnyx-pack-label small{display:block;font-size:.6rem;letter-spacing:.3em;opacity:.85;margin-top:.3rem;}
.xnyx-pack-eye{position:absolute;left:50%;top:60%;width:40%;aspect-ratio:1;margin-left:-20%;border-radius:50%;border:3px solid rgba(255,255,255,.75);box-shadow:inset 0 0 0 6px rgba(0,0,0,.25);pointer-events:none;}
.xnyx-pack-eye::after{content:"";position:absolute;left:50%;top:50%;width:34%;height:34%;margin:-17% 0 0 -17%;border-radius:50%;background:#0a0612;box-shadow:0 0 12px 3px rgba(255,255,255,.5);}
.xnyx-pack-tear{position:absolute;left:4%;right:4%;top:11.5%;height:2px;border-top:2px dashed rgba(255,255,255,.55);pointer-events:none;}
.xnyx-pack-face-art .xnyx-pack-label,.xnyx-pack-face-art .xnyx-pack-eye,.xnyx-pack-face-art .xnyx-pack-tear,.xnyx-pack-face-art .xnyx-pack-foil{display:none;}
.xnyx-pack-hint{position:absolute;left:0;right:0;bottom:.7rem;text-align:center;font-size:.8rem;opacity:.75;pointer-events:none;transition:opacity .3s;}
.xnyx-booster-stage.is-torn .xnyx-pack-hint{opacity:0;}
.xnyx-smoke{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;}
.xnyx-hand{position:absolute;left:50%;top:50%;margin-left:-100px;margin-top:-172px;font-size:1.6rem;filter:drop-shadow(0 2px 4px #000);pointer-events:none;animation:xnyx-hand 1.8s ease-in-out infinite;opacity:.85;}
@keyframes xnyx-hand{0%{transform:translateX(0)}50%{transform:translateX(200px)}100%{transform:translateX(0)}}
.xnyx-booster-stage.is-torn .xnyx-hand,.xnyx-booster-stage.is-dragging .xnyx-hand{display:none;}
.xnyx-booster-row{display:flex;flex-wrap:wrap;gap:.6rem;justify-content:center;margin:.7rem 0 .3rem;perspective:900px;opacity:0;transform:translateY(12px);transition:opacity .5s ease,transform .5s ease;}
.xnyx-booster-row.is-shown{opacity:1;transform:none;}
.xnyx-fcard{position:relative;width:6.6rem;aspect-ratio:768/1360;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,.7,.3,1);cursor:pointer;}
.xnyx-fcard.is-flipped{transform:rotateY(180deg);cursor:zoom-in;}
.xnyx-fcard .xnyx-fface{position:absolute;inset:0;backface-visibility:hidden;border-radius:6px;overflow:hidden;box-shadow:0 .15rem .5rem rgba(0,0,0,.45);background:#111;}
.xnyx-fcard .xnyx-fface img{display:block;width:100%;height:100%;object-fit:cover;border:0!important;}
.xnyx-fcard .xnyx-fface-front{transform:rotateY(180deg);}
.xnyx-fcard .xnyx-fface-back::after{content:"";position:absolute;inset:0;background:linear-gradient(120deg,transparent 30%,rgba(255,255,255,.18) 50%,transparent 70%);animation:xnyx-shimmer 2.4s linear infinite;}
@keyframes xnyx-shimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
.xnyx-fcard.is-flipped .xnyx-fface-back::after{display:none;}
.xnyx-fcard .xnyx-holo{z-index:3;opacity:.55;background-position:35% 40%;}
.xnyx-fcard .xnyx-badge{z-index:4;}
.xnyx-fcard-label{display:block;text-align:center;font-size:.7em;opacity:.85;margin-top:.15rem;min-height:1.1em;}
.xnyx-fcard-wrap{width:6.6rem;}
.xnyx-booster-actions{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;margin:.3rem 0;}
.xnyx-booster-actions .buttonlink{cursor:pointer;}
@media (max-width:780px){.xnyx-booster-stage{height:min(46vh,22rem);}.xnyx-fcard,.xnyx-fcard-wrap{width:5.2rem;}}
`;
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = CSS;
      (document.head || document.documentElement).appendChild(style);
    }

    /* strip: where the art's perforation line sits, as a fraction of the pack
       height (measured off the shipped images: bronze 11.5%, silver and gold
       9.1%). c1/c2 are the placeholder foil, used only if the art is missing. */
    const TIER_LOOK = {
      bronze: { c1: "#6b3f1d", c2: "#d79a5a", label: "Bronze", strip: 0.115 },
      silver: { c1: "#4a4f5c", c2: "#d8dde8", label: "Silver", strip: 0.091 },
      gold: { c1: "#7a5a12", c2: "#f3d36b", label: "Gold", strip: 0.092 },
    };
    function esc(v) {
      return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    }
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function instantSetting() {
      try {
        const a = ROOT.XLowe || ROOT.Harlowe;
        const v = a && a.variable("$xnyx_opening_setting");
        return typeof v === "string" && /Instant/i.test(v);
      } catch (e) { return false; }
    }
    function playUi(kind) {
      try {
        const mgr = ROOT.xclAudioManager;
        if (mgr && typeof mgr.playSynth === "function") mgr.playSynth(kind === "tear" ? "bb_error" : "bb_click");
      } catch (e) {}
    }

    /* ── Smoke: a short 2D particle puff on a canvas over the stage ─────── */
    function smoke(stage, x, y) {
      const canvas = document.createElement("canvas");
      canvas.className = "xnyx-smoke";
      const rect = stage.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width));
      canvas.height = Math.max(1, Math.floor(rect.height));
      stage.appendChild(canvas);
      const ctx = canvas.getContext && canvas.getContext("2d");
      if (!ctx) { canvas.remove(); return; }
      const parts = [];
      for (let i = 0; i < 46; i++) {
        parts.push({ x: x + (Math.random() - 0.5) * 40, y: y + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 1.6, vy: -0.6 - Math.random() * 1.8, r: 6 + Math.random() * 14, a: 0.55 + Math.random() * 0.3, g: 0.985 + Math.random() * 0.01, hue: 260 + Math.random() * 40 });
      }
      const start = performance.now();
      function frame(now) {
        if (!document.contains(canvas)) return;
        const t = (now - start) / 1000;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = false;
        parts.forEach((p) => {
          p.x += p.vx; p.y += p.vy; p.vy *= 0.985; p.r *= 1.012; p.a *= p.g;
          if (p.a > 0.02) alive = true;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          grad.addColorStop(0, "hsla(" + p.hue + ",40%,85%," + p.a + ")");
          grad.addColorStop(1, "hsla(" + p.hue + ",40%,70%,0)");
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        });
        if (alive && t < 3.5) requestAnimationFrame(frame);
        else canvas.remove();
      }
      requestAnimationFrame(frame);
    }

    /* ── The ceremony ────────────────────────────────────────────────────── */
    // cls: xnyx-pack-strip (the tear-off top), xnyx-pack-body (the front),
    // xnyx-pack-rear (the back of the packet, seen when it turns). The art goes
    // on as a background once it has loaded (see paintArt); until then, and if
    // it never arrives, the CSS foil and its drawn label stand in.
    function packArtSrc(tier, cls) {
      return "img/xnyx/packs/" + tier + (cls === "xnyx-pack-rear" ? "-back" : "") + ".png";
    }
    function packFaceHtml(tier, cls) {
      const look = TIER_LOOK[tier] || TIER_LOOK.bronze;
      return "<div class=\"" + cls + "\" data-xnyx-art=\"" + esc(packArtSrc(tier, cls)) + "\" style=\"--pk-c1:" + look.c1 + ";--pk-c2:" + look.c2 + "\">" +
        "<div class=\"xnyx-pack-foil\"></div>" +
        (cls === "xnyx-pack-body" ? "<div class=\"xnyx-pack-label\">Nyx&#039;s Tarot<small>" + esc(look.label) + " booster</small></div><div class=\"xnyx-pack-eye\"></div><div class=\"xnyx-pack-tear\"></div>" : "") +
        "</div>";
    }
    function parsePulls(str) {
      return String(str || "").split(",").filter(Boolean).map((p) => {
        const [deck, nn, h, isNew] = p.split("|");
        return { deck: deck, n: Number(nn), holo: h === "1", isNew: isNew };
      });
    }
    function cardHtml(p, i) {
      const c = NS.card ? NS.card(p.n) : null;
      const d = NS.deckBySlug ? NS.deckBySlug(p.deck) : null;
      const front = "img/xnyx/" + p.deck + "/" + (c ? c.file.replace(/\.png$/, "-thumb.jpg") : pad(p.n) + "-thumb.jpg");
      const back = NS.backSrc ? NS.backSrc(p.deck, true) : "img/xnyx/" + p.deck + "/back-thumb.jpg";
      const badge = p.isNew === "1" ? "<span class=\"xnyx-badge is-new\">NEW</span>" : p.isNew === "2" ? "<span class=\"xnyx-badge is-newfinish\">NEW FINISH</span>" : "";
      return "<div class=\"xnyx-fcard-wrap\"><div class=\"xnyx-fcard\" data-xnyx-index=\"" + i + "\" data-xnyx-deck=\"" + esc(p.deck) + "\" data-xnyx-card=\"" + esc(pad(p.n)) + "\"" + (p.holo ? " data-xnyx-holo=\"1\"" : "") + ">" +
        "<div class=\"xnyx-fface xnyx-fface-back\"><img src=\"" + esc(back) + "\" alt=\"Card back\"></div>" +
        "<div class=\"xnyx-fface xnyx-fface-front\"><img src=\"" + esc(front) + "\" alt=\"" + esc(c ? c.name : "") + "\">" + (p.holo ? "<div class=\"xnyx-holo\"></div>" : "") + badge + "</div>" +
        "</div><span class=\"xnyx-fcard-label\"></span></div>";
    }
    function mount(el) {
      if (!el || el.getAttribute("data-xnyx-mounted") === "1") return;
      el.setAttribute("data-xnyx-mounted", "1");
      const tier = el.getAttribute("data-xnyx-tier") || "bronze";
      const pulls = parsePulls(el.getAttribute("data-xnyx-pulls"));
      const instant = instantSetting();
      el.innerHTML =
        (instant ? "" : "<div class=\"xnyx-booster-stage\"><div class=\"xnyx-pack is-idle\" style=\"--pk-strip:" + (TIER_LOOK[tier] || TIER_LOOK.bronze).strip + "\">" + packFaceHtml(tier, "xnyx-pack-strip") + packFaceHtml(tier, "xnyx-pack-body") + packFaceHtml(tier, "xnyx-pack-rear") + "</div><div class=\"xnyx-hand\">👉</div><div class=\"xnyx-pack-hint\">Drag across the top to tear it open</div></div>") +
        "<div class=\"xnyx-booster-row\">" + pulls.map(cardHtml).join("") + "</div>" +
        "<div class=\"xnyx-booster-actions\"><button type=\"button\" class=\"buttonlink\" data-xnyx-reveal=\"1\">Reveal all</button>" + (instant ? "" : "<button type=\"button\" class=\"buttonlink\" data-xnyx-skip=\"1\">Skip</button>") + "</div>";
      const stage = el.querySelector(".xnyx-booster-stage");
      const row = el.querySelector(".xnyx-booster-row");
      const pack = el.querySelector(".xnyx-pack");
      const strip = el.querySelector(".xnyx-pack-strip");
      const stripFrac = (TIER_LOOK[tier] || TIER_LOOK.bronze).strip;

      // The pack's geometry in pixels. The art is a background rather than an
      // <img> because base CSS caps every image at max-height 100%, which
      // clamped the tear strip's art to the strip and showed the middle of the
      // wrapper instead of its top edge; and the sizes are computed here rather
      // than in CSS because calc() dividing by a var() is dropped by the browser.
      // Declared at mount scope on purpose: mod scripts run strict, where a
      // function declared inside a block cannot be called from outside it.
      const sizePack = function () {
        if (!stage || !pack) return;
        const r = stage.getBoundingClientRect();
        const h = Math.min(r.height * 0.86, 400);
        const w = h * (512 / 768);
        pack.style.setProperty("--pk-w", w + "px");
        pack.style.setProperty("--pk-h", h + "px");
        el.querySelectorAll(".xnyx-pack-body, .xnyx-pack-rear").forEach((f) => {
          f.style.backgroundSize = w + "px " + h + "px";
        });
        if (strip) {
          strip.style.height = h * stripFrac + "px";
          strip.style.backgroundSize = w + "px " + h + "px";
        }
      };

      // Load each face's art and paint it on; a face whose art never arrives
      // keeps the CSS foil, so the ceremony never depends on the images.
      el.querySelectorAll("[data-xnyx-art]").forEach((face) => {
        const src = face.getAttribute("data-xnyx-art");
        const probe = new Image();
        probe.onload = () => {
          face.style.backgroundImage = "url(\"" + src + "\")";
          face.classList.add("xnyx-pack-face-art");
          sizePack();
        };
        probe.src = src;
      });
      const state = { torn: instant, revealed: 0, dragX: null, dragged: 0 };
      function label(card) {
        const p = pulls[Number(card.getAttribute("data-xnyx-index"))];
        const c = NS.card ? NS.card(p.n) : null;
        const d = NS.deckBySlug ? NS.deckBySlug(p.deck) : null;
        return (c ? c.numeral + " " + c.name : "") + (d ? ", " + d.label : "") + (p.holo ? " (holo)" : "");
      }
      function flip(card) {
        if (card.classList.contains("is-flipped")) return;
        card.classList.add("is-flipped");
        const l = card.parentNode.querySelector(".xnyx-fcard-label");
        if (l) l.textContent = label(card);
        state.revealed++;
        playUi("click");
        if (state.revealed >= pulls.length) {
          const r = el.querySelector("[data-xnyx-reveal]");
          if (r) r.remove();
          const s = el.querySelector("[data-xnyx-skip]");
          if (s) s.remove();
          el.classList.add("is-done");
          document.querySelectorAll(".xnyx-after").forEach((x) => { x.style.display = ""; });
          try { (ROOT.XLowe || ROOT.Harlowe).variable("$xnyx_opened", true); } catch (_) {}
        }
      }
      function showCards() {
        if (row) row.classList.add("is-shown");
      }
      function tear(x, y) {
        if (state.torn) return;
        state.torn = true;
        playUi("tear");
        const strip = el.querySelector(".xnyx-pack-strip");
        const pack = el.querySelector(".xnyx-pack");
        if (stage) { stage.classList.add("is-torn"); smoke(stage, x, y); }
        if (strip) strip.classList.add("is-off");
        setTimeout(() => { if (pack) pack.classList.add("is-torn"); }, 350);
        setTimeout(showCards, 800);
        setTimeout(() => { if (stage) stage.style.height = "0px"; stage && (stage.style.transition = "height .6s ease"); }, 1500);
      }
      if (stage) {
        sizePack();
        stage.addEventListener("pointerdown", (e) => {
          if (state.torn) return;
          state.dragX = e.clientX; state.dragged = 0;
          stage.classList.add("is-dragging");
          pack.classList.remove("is-idle");
          pack.style.transform = "rotateY(0deg) rotateX(4deg)";
          try { stage.setPointerCapture(e.pointerId); } catch (_) {}
        });
        stage.addEventListener("pointermove", (e) => {
          if (state.torn || state.dragX === null) return;
          state.dragged = Math.abs(e.clientX - state.dragX);
          const strip = el.querySelector(".xnyx-pack-strip");
          const pw = pack.getBoundingClientRect().width || 190;
          const f = Math.min(1, state.dragged / (pw * 0.55));
          if (strip) strip.style.transform = "translate(" + (f * 30) + "%," + (-f * 12) + "%) rotate(" + (f * 8) + "deg)";
          if (f >= 1) {
            const r = stage.getBoundingClientRect();
            tear(e.clientX - r.left, e.clientY - r.top);
          }
        });
        function up() {
          state.dragX = null;
          stage.classList.remove("is-dragging");
          if (!state.torn) {
            const strip = el.querySelector(".xnyx-pack-strip");
            if (strip) strip.style.transform = "";
            pack.classList.add("is-idle");
            pack.style.transform = "";
          }
        }
        stage.addEventListener("pointerup", up);
        stage.addEventListener("pointercancel", up);
      } else {
        showCards();
      }
      el.addEventListener("click", (e) => {
        const card = e.target.closest(".xnyx-fcard");
        if (card && row && row.classList.contains("is-shown")) {
          e.preventDefault(); e.stopPropagation();
          if (card.classList.contains("is-flipped")) {
            if (NS.inspect) NS.inspect({ deck: card.getAttribute("data-xnyx-deck"), card: Number(card.getAttribute("data-xnyx-card")), holo: card.getAttribute("data-xnyx-holo") === "1" }, card);
          } else flip(card);
          return;
        }
        if (e.target.closest("[data-xnyx-reveal]")) {
          e.preventDefault(); e.stopPropagation();
          if (!state.torn) { const r = stage.getBoundingClientRect(); tear(r.width / 2, r.height * 0.25); }
          setTimeout(() => el.querySelectorAll(".xnyx-fcard").forEach((c, i) => setTimeout(() => flip(c), i * 160)), state.torn ? 0 : 900);
        } else if (e.target.closest("[data-xnyx-skip]")) {
          e.preventDefault(); e.stopPropagation();
          if (stage) { stage.style.transition = "none"; stage.style.height = "0px"; stage.style.margin = "0"; }
          state.torn = true;
          showCards();
          el.querySelectorAll(".xnyx-fcard").forEach(flip);
        }
      }, true);
    }
    function mountAll(scope) {
      (scope && scope.querySelectorAll ? scope : document).querySelectorAll(".xnyx-booster[data-xnyx-pulls]:not([data-xnyx-mounted])").forEach(mount);
    }
    try {
      const a = ROOT.XLowe || ROOT.Harlowe;
      if (a && typeof a.onRender === "function") a.onRender(function () { try { mountAll(document); } catch (_) {} });
      else document.addEventListener("xlowe:render", function () { mountAll(document); });
    } catch (e) {}
    document.addEventListener("click", function () { setTimeout(function () { mountAll(document); }, 0); }, true);

    // (xnyx_booster_html: tier, pulls) the container the ceremony fills
    function boosterHtml(tier, pulls) {
      const list = Array.isArray(pulls) ? pulls.map(String).join(",") : "";
      return "<div class=\"xnyx-booster\" data-xnyx-tier=\"" + esc(tier) + "\" data-xnyx-pulls=\"" + esc(list) + "\"></div>";
    }
    NS.boosterHtml = boosterHtml;
    /* Harlowe.macro("xnyx_booster_html") registered below (listed for the checker) */
    if (ROOT.GE && typeof ROOT.GE.registerMacroOnce === "function") ROOT.GE.registerMacroOnce("xnyx_booster_html", boosterHtml);
    else if (ROOT.Harlowe && typeof ROOT.Harlowe.macro === "function") { try { ROOT.Harlowe.macro("xnyx_booster_html", boosterHtml); } catch (e) {} }
  } catch (e) {
    try { console.error("[Nyx's Tarot] xnyx-booster.js failed to load", e); } catch (_) {}
  }
})();
