/* ============================================================================
   Frontpage — swipe card interaction (Phase 6.2a)

   Turns the .fp-card rendered by `:: frontpage swipe` into a Tinder-style card:
   DRAG right = like, left = pass; a plain CLICK opens a profile modal. All game
   logic stays in Twee — on a committed swipe we just .click() the existing
   Harlowe fallback links (.fp-btn-like / .fp-btn-pass), so the buttons remain a
   working fallback if JS is ever unavailable.

   Listeners are DELEGATED at the document level (added once), so they keep
   working across every re-render without re-wiring. Never throws into the game.
   ============================================================================ */
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  window.GE = window.GE || {};
  if (window.GE.__frontpageSwipe === "1.0.0") return;
  window.GE.__frontpageSwipe = "1.0.0";

  /* ---- styles (injected once) ---- */
  (function () {
    if (document.getElementById("fp-swipe-style")) return;
    var css =
      ".fp-swipe-wrap{display:flex;flex-direction:column;align-items:center;gap:.7em;user-select:none;-webkit-user-select:none;}" +
      ".fp-card{position:relative;width:min(340px,94%);border-radius:16px;overflow:hidden;background:#1a1622;box-shadow:0 10px 34px rgba(0,0,0,.55);cursor:grab;touch-action:pan-y;will-change:transform;}" +
      ".fp-card:active{cursor:grabbing;}" +
      ".fp-card-photo{width:100%;height:330px;overflow:hidden;background:#000;}" +
      ".fp-card-photo img{width:100%;height:100%;object-fit:cover;object-position:top center;display:block;pointer-events:none;}" +
      ".fp-card-detail{padding:.8em .95em 1em;color:#fff;}" +
      ".fp-card-name{font-weight:700;font-size:1.35em;line-height:1.15;}" +
      ".fp-card-arch{opacity:.8;font-size:.9em;margin:.2em 0 .55em;}" +
      ".fp-card-tag{font-style:italic;opacity:.92;margin-bottom:.6em;line-height:1.3;}" +
      ".fp-card-chips{line-height:2;}" +
      ".fp-chip{display:inline-block;background:rgba(255,61,120,.22);border:1px solid rgba(255,61,120,.5);border-radius:999px;padding:.12em .65em;font-size:.8em;white-space:nowrap;margin:0 .35em .3em 0;}" +
      ".fp-chat{display:flex;flex-direction:column;gap:.45em;max-width:44em;margin:.3em 0 .7em;}" +
      ".fp-msg{position:relative;max-width:80%;padding:.5em .8em;border-radius:16px;line-height:1.35;word-break:break-word;box-shadow:0 1px 2px rgba(0,0,0,.2);margin-top:.15em;}" +
      ".fp-msg-them{align-self:flex-start;background:rgba(255,255,255,.14);border-bottom-left-radius:5px;}" +
      ".fp-msg-you{align-self:flex-end;background:linear-gradient(155deg,#ff3d78,#b21048);color:#fff;border-bottom-right-radius:5px;}" +
      ".fp-react{position:absolute;top:-.75em;left:-.55em;background:#2a2233;border:1px solid rgba(255,255,255,.15);border-radius:50%;min-width:1.5em;height:1.5em;display:inline-flex;align-items:center;justify-content:center;font-size:.8em;box-shadow:0 1px 3px rgba(0,0,0,.45);}" +
      ".fp-chem{width:100%;max-width:44em;height:10px;background:rgba(255,255,255,.15);border-radius:6px;overflow:hidden;margin:.1em 0;}" +
      ".fp-chem-fill{height:100%;border-radius:6px;transition:width .35s ease,background .35s ease;}" +
      ".fp-chem-label{opacity:.8;font-size:.82em;}" +
      ".fp-match-row{background:rgba(255,255,255,.06);border-left:3px solid #ff3d78;border-radius:10px;padding:.7em .9em;margin:.55em 0;}" +
      ".fp-match-name{font-weight:700;font-size:1.05em;}" +
      ".fp-match-sub{opacity:.8;font-size:.9em;margin:.15em 0 .55em;}" +
      ".fp-badge{position:absolute;top:18px;padding:.1em .45em;font-weight:800;font-size:1.5em;border:4px solid;border-radius:10px;opacity:0;letter-spacing:2px;pointer-events:none;z-index:2;transition:opacity .05s linear;}" +
      ".fp-badge-like{right:16px;color:#43e07a;border-color:#43e07a;transform:rotate(-15deg);}" +
      ".fp-badge-nope{left:16px;color:#ff4d6d;border-color:#ff4d6d;transform:rotate(15deg);}" +
      ".fp-swipe-hint{opacity:.65;font-size:.85em;text-align:center;max-width:320px;line-height:1.35;}" +
      ".fp-banner{max-width:340px;margin:0 auto;padding:.55em .85em;border-radius:12px;text-align:center;font-weight:600;font-size:.98em;animation:fpbannerin .25s ease-out;}" +
      ".fp-banner-match{background:linear-gradient(135deg,#ff3d78,#b21048);color:#fff;box-shadow:0 4px 16px rgba(255,61,120,.4);}" +
      ".fp-banner-nope{background:rgba(255,255,255,.12);opacity:.85;}" +
      "@keyframes fpbannerin{from{opacity:0;transform:translateY(-6px);}to{opacity:1;transform:none;}}" +
      ".fp-modal{position:fixed;inset:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;z-index:99999;padding:1em;}" +
      ".fp-modal-inner{background:#221c2e;color:#efeaf5;max-width:380px;width:100%;border-radius:16px;overflow:hidden;overflow-y:auto;max-height:90vh;box-shadow:0 12px 44px rgba(0,0,0,.65);}" +
      ".fp-modal-inner img{width:100%;display:block;}" +
      ".fp-modal-body{padding:1em 1.15em 1.25em;}" +
      ".fp-modal-name{font-weight:700;font-size:1.4em;}" +
      ".fp-modal-arch{opacity:.8;margin:.1em 0 .7em;}" +
      ".fp-modal-bio{line-height:1.55;}" +
      ".fp-modal-actions{display:flex;gap:.6em;margin-top:1.1em;}" +
      ".fp-modal-btn{flex:1;padding:.6em;border:0;border-radius:10px;font-weight:700;cursor:pointer;color:#fff;}" +
      ".fp-modal-pass{background:#8a3550;}" +
      ".fp-modal-like{background:#ff3d78;}" +
      "@media (prefers-color-scheme: light){.fp-modal-inner{background:#fff;color:#2a2233;}}";
    try {
      var st = document.createElement("style");
      st.id = "fp-swipe-style";
      st.textContent = css;
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  })();

  var drag = { card: null, startX: 0, curX: 0, active: false, moved: false };
  var THRESHOLD = 110;

  function badges(card, dx) {
    try {
      var like = card.querySelector(".fp-badge-like");
      var nope = card.querySelector(".fp-badge-nope");
      if (like) like.style.opacity = dx > 0 ? Math.min(dx / 120, 1) : 0;
      if (nope) nope.style.opacity = dx < 0 ? Math.min(-dx / 120, 1) : 0;
    } catch (e) {}
  }
  function px(e) { return (e.touches && e.touches[0]) ? e.touches[0].clientX : e.clientX; }

  function down(e) {
    try {
      var card = e.target && e.target.closest ? e.target.closest(".fp-card") : null;
      if (!card) return;
      drag.card = card; drag.active = true; drag.moved = false; drag.startX = px(e);
      card.style.transition = "none";
    } catch (err) {}
  }
  function move(e) {
    if (!drag.active || !drag.card) return;
    try {
      drag.curX = px(e) - drag.startX;
      if (Math.abs(drag.curX) > 6) drag.moved = true;
      drag.card.style.transform = "translateX(" + drag.curX + "px) rotate(" + (drag.curX / 22) + "deg)";
      badges(drag.card, drag.curX);
    } catch (err) {}
  }
  function up() {
    if (!drag.active || !drag.card) return;
    var card = drag.card, dx = drag.curX;
    drag.active = false; drag.card = null; drag.curX = 0;
    try {
      card.style.transition = "transform .3s ease, opacity .3s ease";
      if (dx > THRESHOLD) return fly(card, 1);
      if (dx < -THRESHOLD) return fly(card, -1);
      card.style.transform = ""; badges(card, 0);
      if (!drag.moved) openModal(card);
    } catch (err) {}
  }
  function fly(card, dir) {
    try {
      card.style.transform = "translateX(" + (dir * 720) + "px) rotate(" + (dir * 35) + "deg)";
      card.style.opacity = 0;
    } catch (e) {}
    setTimeout(function () { clickBtn(dir > 0 ? ".fp-btn-like" : ".fp-btn-pass"); }, 190);
  }
  function clickBtn(sel) {
    try {
      var el = document.querySelector(sel + " tw-link") || document.querySelector(sel + " a") || document.querySelector(sel);
      if (el) el.click();
    } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function openModal(card) {
    try {
      var modal = document.getElementById("fp-modal");
      if (!modal) return;
      var img = card.querySelector(".fp-card-photo img") || card.querySelector("img");
      var detail = card.querySelector(".fp-card-detail");
      var bio = card.querySelector(".fp-card-bio");
      var src = img ? img.getAttribute("src") : "";
      modal.innerHTML =
        '<div class="fp-modal-inner">' +
          (src ? '<img src="' + esc(src) + '">' : '') +
          '<div class="fp-modal-body">' +
            (detail ? detail.innerHTML : "") +
            '<div class="fp-modal-bio">' + esc(bio ? bio.textContent : "") + '</div>' +
            '<div class="fp-modal-actions">' +
              '<button class="fp-modal-btn fp-modal-pass" type="button">Pass</button>' +
              '<button class="fp-modal-btn fp-modal-like" type="button">Like 💘</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      modal.style.display = "flex";
      function close() { modal.style.display = "none"; modal.innerHTML = ""; }
      modal.onclick = function (e) { if (e.target === modal) close(); };
      var pass = modal.querySelector(".fp-modal-pass");
      var like = modal.querySelector(".fp-modal-like");
      if (pass) pass.onclick = function () { close(); clickBtn(".fp-btn-pass"); };
      if (like) like.onclick = function () { close(); clickBtn(".fp-btn-like"); };
    } catch (e) {}
  }

  /* Delegated, added once — survives every re-render. */
  try {
    document.addEventListener("mousedown", down, true);
    document.addEventListener("mousemove", move, true);
    document.addEventListener("mouseup", up, true);
    document.addEventListener("touchstart", down, { passive: true });
    document.addEventListener("touchmove", move, { passive: true });
    document.addEventListener("touchend", up);
  } catch (e) {}
})();
