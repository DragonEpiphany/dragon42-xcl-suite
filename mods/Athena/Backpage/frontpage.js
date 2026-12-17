/* ============================================================================
   Frontpage — public query macros (Phase 6.1 foundation)

   READ-ONLY accessors over the Twee-owned $frontpage datamap, so other systems
   (Backpage night settle, X-Fans, the other girls) can decide whether an act is
   even risky before reporting into `frontpage event`. These NEVER write $frontpage
   (Twee is the single writer — the X-Fans dual-writer lesson), and every body is
   wrapped so a bad/missing state can never throw into the game.

   Exposed:
     (frontpage_partner:)    -> the active partner datamap, or false if single
     (frontpage_stage:)      -> "dating" | "committed" | "engaged" | false
     (frontpage_moved_in:)   -> true if you currently live with your partner
     (frontpage_suspicion:)  -> active partner's suspicion 0-100, or 0 if single
   ============================================================================ */
(function () {
  "use strict";
  /* Deferred, not bailed - see __bpWhenHarlowe in backpage.js. Same 0.25.1 load-order fault:
     this bail left all five Frontpage macros unregistered. */
  var __run = function () {
  window.GE = window.GE || {};
  if (window.GE.__frontpageQueries === "1.0.0") return;
  window.GE.__frontpageQueries = "1.0.0";

  function fp() {
    try { return window.Harlowe.variable("$frontpage"); } catch (e) { return null; }
  }
  function isMap(m) { return m && typeof m.get === "function"; }

  /* The active partner datamap (matched by $frontpage's "active" id), or null. */
  function activePartner() {
    try {
      var f = fp();
      if (!isMap(f)) return null;
      var id = f.get("active");
      var partners = f.get("partners");
      if (!id || !Array.isArray(partners)) return null;
      for (var i = 0; i < partners.length; i++) {
        var p = partners[i];
        if (isMap(p) && String(p.get("id")) === String(id)) return p;
      }
      return null;
    } catch (e) { return null; }
  }

  window.Harlowe.macro("frontpage_partner", function () {
    var p = activePartner();
    return p ? p : false;
  });

  window.Harlowe.macro("frontpage_stage", function () {
    try {
      var p = activePartner();
      var s = p && p.get("stage");
      return (typeof s === "string" && s) ? s : false;
    } catch (e) { return false; }
  });

  window.Harlowe.macro("frontpage_moved_in", function () {
    try {
      var f = fp();
      if (!isMap(f)) return false;
      var r = f.get("residence");
      return !!(r && String(r) !== "home");
    } catch (e) { return false; }
  });

  window.Harlowe.macro("frontpage_suspicion", function () {
    try {
      var p = activePartner();
      var s = p && p.get("suspicion");
      return (typeof s === "number" && isFinite(s)) ? s : 0;
    } catch (e) { return 0; }
  });
  };
  window.__bpWhenHarlowe(__run);
})();
