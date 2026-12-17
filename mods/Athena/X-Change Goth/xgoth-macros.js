;/* X-Change Goth - macros.
   (is_goth:) is the standalone check macro for the goth side effect, the
   sibling of base (is_bim:) but defensive like (is_exhib:): it returns
   false instead of throwing when $character or its side-effects array is
   missing or malformed (fresh saves, odd load states, headless tests).

   Registered through GE.registerMacroOnce so a name collision with another
   mod keeps the existing implementation and logs, never throws (the macro
   registry itself hard-rejects duplicate registration). */
(function () {
  "use strict";

  function gothSideEffects() {
    try {
      var api = window.XLowe || window.Harlowe;
      if (!api || typeof api.variable !== "function") return [];
      var character = api.variable("$character");
      if (!character || typeof character.get !== "function") return [];
      var effects = character.get("side effects");
      if (!effects || typeof effects.includes !== "function") return [];
      return effects;
    } catch (e) {
      return [];
    }
  }

  function isGoth() {
    var effects = gothSideEffects();
    return effects.includes("goth") || effects.includes("goth temp");
  }

  // JS-side helper for this mod's own scripts. Never patch base closures;
  // anything of ours that needs the check calls this.
  window.xgothIsGoth = isGoth;

  if (window.GE && typeof window.GE.registerMacroOnce === "function") {
    window.GE.registerMacroOnce("is_goth", isGoth);
  } else if (window.Harlowe && typeof window.Harlowe.macro === "function") {
    // Pre-0.25.1 fallback: registry throws on duplicates, so guard it.
    try {
      window.Harlowe.macro("is_goth", isGoth);
    } catch (e) {
      console.info("(is_goth:) is already registered; keeping the existing implementation. [" + (e && e.message ? e.message : e) + "]");
    }
  }

  /* Styling for the $goth / $goth_dialogue wrappers (xgoth-voice.twee).
     Versioned style id per the modding guide: bump the id when the CSS
     changes shape so a stale injected block can never mask an update. */
  var STYLE_ID = "xgoth-style-1";
  if (!document.getElementById(STYLE_ID)) {
    var css = [
      ".xgoth-thought-wrap{margin:6px 0;}",
      ".xgoth-thought-bubble{display:block;position:relative;overflow:hidden;padding:14px 20px 18px;",
      "background:linear-gradient(160deg,#171021 0%,#0d0a12 55%,#150e1e 100%);",
      "border:1px solid #4a3466;border-radius:14px;color:#d8cfe8;font-style:italic;letter-spacing:.02em;",
      "text-shadow:0 1px 2px rgba(0,0,0,.6);",
      "box-shadow:inset 0 0 18px rgba(96,64,160,.22),0 2px 10px rgba(0,0,0,.55);}",
      ".xgoth-thought-fx-svg{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;}",
      ".xgoth-thought-bubble .xgoth-moon,.xgoth-thought-bubble .xgoth-spark{fill:#b9a6e0;}",
      ".xgoth-thought-fx-drift .xgoth-flicker-g{display:none;}",
      ".xgoth-thought-fx-flicker .xgoth-drift-g{display:none;}",
      ".xgoth-dialogue{color:#cdbfe8;font-style:italic;text-shadow:0 0 6px rgba(122,92,190,.35);}"
    ].join("");
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }
})();
