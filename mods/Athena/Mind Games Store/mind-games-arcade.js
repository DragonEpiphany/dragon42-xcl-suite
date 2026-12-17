/* The Mind Games arcade harness (JS half).
 *
 * Loads before the games do - the mod loader concatenates a mod's files alphabetically, and
 * "arcade" sorts ahead of "finale-fantasia" and "numberwang" - so a game can register itself at
 * load time and rely on this object existing.
 *
 * A game registers rules, not scaffolding:
 *
 *   GE.mgArcade.register("numberwang", function (A) {
 *     return {
 *       start: function (root) { ...build the board into root... },
 *       destroy: function () { ...optional... }
 *     };
 *   });
 *
 * and finishes with A.won() or A.lost(). The twee side polls one shared scalar, $mg_arcade_state,
 * because (live:) cannot poll a name chosen at runtime.
 *
 * Leading semicolon is deliberate: the loader joins every mod's JS into one block and the file
 * before this one may not terminate its last statement. See the 1.4.0 changelog.
 */
;(function () {
  "use strict";
  try {
    window.GE = window.GE || {};

    var H = function () { return window.Harlowe; };

    function setVar(name, value) {
      try { H() && H().variable(name, value); } catch (e) { /* never fatal */ }
    }
    function getVar(name, fallback) {
      try {
        var v = H() && H().variable(name);
        return (v === undefined || v === null) ? fallback : v;
      } catch (e) { return fallback; }
    }

    function rnd(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function clamp(n, lo, hi) { return n < lo ? lo : (n > hi ? hi : n); }
    function shuffle(a) {
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }

    function el(tag, cls, text) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text !== undefined) e.textContent = text;
      return e;
    }

    /* Go through the game's OWN media resolver first.
       Building the URL by hand skips everything base does centrally, and the one that matters is
       censorship: XCLMedia serves from "censored/" instead of "img/" when a player has the beta
       blockers treatment on. A hand-built "img/..." path ignores that setting completely, so a
       player who asked not to see explicit art was still shown it - which is the whole reason these
       macros exist rather than raw tags. It also picks up the Android and web-build path handling.

       The resolver strips a leading "img/" itself, so callers pass the same path either way, and the
       baseURI fallback stays for anything running without it (the headless balance harnesses). */
    function asset(relative) {
      try {
        if (window.XCLMedia && typeof window.XCLMedia.toUrl === "function") {
          var routed = window.XCLMedia.toUrl(relative);
          if (routed) return routed;
        }
      } catch (e) { /* fall through to the plain resolution below */ }
      try { return new URL(relative, document.baseURI).href; }
      catch (e) { return relative; }
    }

    /* Read a key off whichever datamap a game passed in as its config. */
    function reader(map) {
      return function (key, fallback) {
        try {
          if (!map || !map.get) return fallback;
          var v = map.get(key);
          return (v === undefined || v === null) ? fallback : v;
        } catch (e) { return fallback; }
      };
    }

    /* Keyboard control for a game whose controls would otherwise be below the fold. Bound in the
       CAPTURE phase and preventDefault'd, because the arrow keys scroll the page by default and
       that scrolling is the exact problem this solves.

       It unbinds itself the moment its root leaves the document, so a game that is navigated away
       from cannot keep eating the player's keystrokes - the same lifetime rule as the render
       guard. Returns an unbind for the game to call from destroy() as well; both paths are safe to
       run twice. */
    function keys(root, map) {
      function onKey(e) {
        if (!root || !document.contains(root)) { unbind(); return; }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var t = e.target;
        if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || "")) return;
        var fn = map[e.key];
        if (!fn) return;
        e.preventDefault();
        e.stopPropagation();
        try { fn(); } catch (err) { /* a bad handler must not wedge the keyboard */ }
      }
      function unbind() {
        try { document.removeEventListener("keydown", onKey, true); } catch (e) {}
      }
      document.addEventListener("keydown", onKey, true);
      return unbind;
    }

    /* Held keys, for anything you steer rather than tap. A.keys is keydown-only, which is right
       for a menu and useless for a throttle. Returns a live set you can read every frame, plus a
       release() - and it clears itself if the root leaves the document, so a key held at the
       moment the player navigates away cannot be left stuck down forever. */
    function held(root) {
      var down = {};
      function alive() { return root && document.contains(root); }
      function onDown(e) {
        if (!alive()) { release(); return; }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var t = e.target;
        if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || "")) return;
        if (ARROWS[e.key] || LETTERS[e.key] || DIGITS.test(e.key)) { e.preventDefault(); e.stopPropagation(); }
        down[e.key] = true;
      }
      function onUp(e) { delete down[e.key]; }
      function onBlur() { down = {}; }
      var ARROWS = { ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, " ": 1 };
      var LETTERS = { w: 1, a: 1, s: 1, d: 1, W: 1, A: 1, S: 1, D: 1 };
      /* Digits are swallowed too, and that is not cosmetic. Base assigns number hotkeys to the
         links on screen, and inside a minigame frame those links are the accessibility routes -
         "Skip (win)", "Skip (lose)", the stat check. Road Brawler picks a fighter with 1/2/3, so
         without this a player choosing a brawler ALSO fires base's hotkey and can skip the game
         they just started. A.keys already stops this for the keys it maps; held() only guarded
         arrows and WASD, so anything read as a digit leaked straight through. */
      var DIGITS = /^[0-9]$/;
      function release() {
        down = {};
        try {
          document.removeEventListener("keydown", onDown, true);
          document.removeEventListener("keyup", onUp, true);
          window.removeEventListener("blur", onBlur);
        } catch (e) {}
      }
      document.addEventListener("keydown", onDown, true);
      document.addEventListener("keyup", onUp, true);
      try { window.addEventListener("blur", onBlur); } catch (e) {}
      return {
        /* any of the given keys currently down */
        any: function () {
          for (var i = 0; i < arguments.length; i++) if (down[arguments[i]]) return true;
          return false;
        },
        clear: function () { down = {}; },
        release: release
      };
    }

    /* ---- real-time games ---------------------------------------------------
       Everything a game with a clock needs, so that eight of them do not each reimplement it.

       The lifetime rule is the whole point. A loop that outlives its passage is not a cosmetic
       bug: this mod family has already had one keep ticking after the player left and then
       navigate them out of an unrelated scene. So the loop checks that its root is still in the
       document every single frame, stops itself the moment it is not, and is also stopped by the
       harness on teardown - belt and braces, because the two failure paths are different (leaving
       via a link versus the game ending). */
    var loops = [];

    function loop(root, tick) {
      var last = 0, id = 0, stopped = false;
      function stop() {
        if (stopped) return;
        stopped = true;
        if (id) { try { cancelAnimationFrame(id); } catch (e) {} id = 0; }
      }
      function frame(ts) {
        if (stopped) return;
        if (!root || !document.contains(root)) { stop(); return; }
        /* Capped: a backgrounded tab hands back an enormous delta on return, and an uncapped one
           teleports everything across the board in a single frame. */
        var dt = last ? Math.min(100, ts - last) : 16;
        last = ts;
        try { tick(dt, ts); } catch (e) {
          stop();
          try { console.error("Mind Games: arcade loop stopped after a throw", e); } catch (_) {}
          return;
        }
        if (!stopped) id = requestAnimationFrame(frame);
      }
      id = requestAnimationFrame(frame);
      loops.push(stop);
      return stop;
    }

    function stopLoops() {
      var all = loops; loops = [];
      all.forEach(function (fn) { try { fn(); } catch (e) {} });
    }

    /* Base's accessibility toggle. A real-time game must offer a way through without the clock. */
    function realtime() {
      return getVar("$mobile_mode", "") !== "Real Time Minigames: Disabled";
    }

    var registry = {};
    var active = null;      /* { id, game } while a game is running */

    /* Helpers handed to each game's factory. */
    var API = {
      rnd: rnd, pick: pick, clamp: clamp, shuffle: shuffle,
      el: el, asset: asset, reader: reader, keys: keys,
      loop: loop, realtime: realtime, held: held,
      getVar: getVar, setVar: setVar,
      /* A game is only alive while its root is still in the document. Every deferred callback and
         every render should bail otherwise - this is what stops a torn-down game writing to a
         detached tree, or worse, navigating a player who has already left. */
      alive: function (root) { return !!root && document.contains(root); },
      won:  function () { setVar("$mg_arcade_state", "won"); },
      /* A game may lose in more than one way, and one lose line cannot describe all of them.
         Tentaclevan told a player who had maxed out her arousal that she got "boxed in with a van
         full of evidence" when she had not seen a police car all night. Pass a verb phrase here and
         the lose screen uses it instead of the record's generic one; pass nothing and the generic
         one still applies, so no existing game has to change. */
      lost: function (reason) {
        setVar("$mg_arcade_reason", typeof reason === "string" ? reason : "");
        setVar("$mg_arcade_state", "lost");
      }
    };

    function register(id, factory) {
      try { registry[id] = factory(API); } catch (e) {
        try { console.error("Mind Games: arcade game '" + id + "' failed to register", e); } catch (_) {}
      }
    }

    function start() {
      var root = document.getElementById("mg-arcade-board");
      if (!root) return;
      var cfg = getVar("$mg_arcade", null);
      var id;
      try { id = cfg && cfg.get ? cfg.get("id") : null; } catch (e) { id = null; }
      var game = id ? registry[id] : null;
      if (!game || typeof game.start !== "function") {
        try { console.error("Mind Games: no arcade game registered as '" + id + "'"); } catch (_) {}
        return;
      }
      destroy();
      active = { id: id, game: game };
      setVar("$mg_arcade_state", "playing");
      game.start(root, cfg);
    }

    function destroy() {
      stopLoops();
      if (active && active.game && typeof active.game.destroy === "function") {
        try { active.game.destroy(); } catch (e) { /* teardown must never throw */ }
      }
      var root = document.getElementById("mg-arcade-board");
      if (root) { try { root.innerHTML = ""; } catch (e) {} }
      active = null;
    }

    window.GE.mgArcade = {
      register: register,
      start: start,
      destroy: destroy,
      api: API
    };
  } catch (e) {
    try { console.error("Mind Games: arcade harness failed to initialise", e); } catch (_) {}
  }
})();
