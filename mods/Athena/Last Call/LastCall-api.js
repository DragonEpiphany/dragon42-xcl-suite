;/* Last Call - the state macros other mods call.
 *
 * A venue's own NPC drives the unlock chain in its own words and calls these
 * at the beats that matter. Everything here writes plain state into $xclo and
 * nothing here navigates, so the macros are safe to call from anywhere in a
 * conversation.
 *
 * Every write goes through ensure() first, because [init_new] does not fire on
 * an auto-resume and a modder's dialogue may be the first thing that touches
 * this mod's state on a given load.
 */
(function () {
  "use strict";
  try {
    var H = window.XLowe || window.Harlowe;
    if (!H || typeof H.variable !== "function" || typeof Harlowe === "undefined") {
      return;
    }

    /* Harlowe datamaps are real Maps. A plain object fails `is a datamap`. */
    function ensure() {
      var xclo = H.variable("$xclo");
      if (!(xclo instanceof Map)) {
        xclo = new Map();
        H.variable("$xclo", xclo);
      }
      if (!xclo.has("stage") || typeof xclo.get("stage") !== "string") {
        xclo.set("stage", "none");
      }
      if (!(xclo.get("hired") instanceof Map)) {
        xclo.set("hired", new Map());
      }
      return xclo;
    }

    function stage() {
      return ensure().get("stage");
    }

    function id(v) {
      return String(v || "").trim();
    }

    Harlowe.macro("xclo_course_state", function () {
      return stage();
    });

    Harlowe.macro("xclo_course_done", function () {
      return stage() === "learned";
    });

    /* The player has been told the course exists. A venue whose NPC says so
       after the player already took it must not roll them back, so this only
       moves "none" forward. */
    Harlowe.macro("xclo_course_offered", function () {
      var xclo = ensure();
      if (xclo.get("stage") === "none") {
        xclo.set("stage", "asked");
      }
      return "";
    });

    Harlowe.macro("xclo_hire", function (venue) {
      var key = id(venue);
      if (!key) {
        return "";
      }
      ensure().get("hired").set(key, true);
      return "";
    });

    Harlowe.macro("xclo_fire", function (venue) {
      var key = id(venue);
      if (!key) {
        return "";
      }
      ensure().get("hired").delete(key);
      return "";
    });

    Harlowe.macro("xclo_is_hired", function (venue) {
      var key = id(venue);
      if (!key) {
        return false;
      }
      return ensure().get("hired").get(key) === true;
    });

    /* Anywhere at all, for the planner and the achievements. */
    Harlowe.macro("xclo_any_hired", function () {
      var hired = ensure().get("hired");
      var any = false;
      hired.forEach(function (v) {
        if (v === true) {
          any = true;
        }
      });
      return any;
    });

    window.XCLLastCall = window.XCLLastCall || {};
    window.XCLLastCall.ensureState = ensure;
  } catch (e) {
    try {
      console.error("Last Call: the venue API failed to load.", e);
    } catch (_) {}
  }
})();
