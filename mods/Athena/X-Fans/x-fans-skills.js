/* X-Fans - player skill level lookup for a position's skill (§4f)
 *
 * A position record names the skill it exercises as a plain string: "active sex", "blowjob", "handjob",
 * "titfuck", "fucking", and whatever a mod adds. The base game turns that into a talent variable through
 * window.GE.stats.meta(), which understands every alias and every mod-registered skill.
 *
 * Doing that mapping in Twee would mean a hand-written cond chain that silently returns 0 the moment a
 * mod registers a new skill, so it is done here instead, against the same registry the base uses.
 *
 * ($xfans_skill_level: "active sex")  ->  the player's level in it, 0 if unknown.
 * ($xfans_skill_max:   "active sex")  ->  its max level, 10 if unknown.
 */
(function () {
  "use strict";

  function readTalent(skillName) {
    try {
      var api = window.GE && window.GE.stats;
      if (!api || typeof api.meta !== "function") return null;
      var meta = api.meta(String(skillName));
      if (!meta) return null;
      if (typeof api.ensure === "function") api.ensure(meta.name);
      var m = window.Harlowe.API_ACCESS.STATE.variables[meta.id];
      return m instanceof Map ? m : null;
    } catch (e) {
      return null;
    }
  }

  function num(v, fallback) {
    var n = Number(v);
    return isFinite(n) ? n : fallback;
  }

  /* ---- Register acting + livestream as REAL base talents ----
     Design 1.1 and 3.7 both call for these to be base talents, but they shipped as private datamaps on
     $x_fans - so they were invisible to the base stats screen, to (gainxp:), and to any other mod reading
     GE.stats. Registering them here gives them $acting_talent / $livestream_talent like every other skill.

     The base talent becomes the SINGLE source of truth for level and xp. $x_fans keeps only its own
     concern - "trained_day", the once-a-day in-app training cooldown, which is an X-Fans rule and not
     something the base skill system knows about. Deliberately NOT mirrored back: two names for one fact
     that only reconcile in one direction is exactly the camera_owned bug. */
  var XP_STANDARD = new Map([
    [0, 0], [1, 15], [2, 65], [3, 175], [4, 360],
    [5, 580], [6, 850], [7, 1150], [8, 1500], [9, 1900]
  ]);

  var XFANS_SKILLS = [
    { name: "acting",     id: "acting_talent",     label: "Acting",        emoji: "🎭" },
    { name: "livestream", id: "livestream_talent", label: "Livestreaming", emoji: "📡" }
  ];

  function registerSkills() {
    var api = window.GE && window.GE.stats;
    if (!api || typeof api.register !== "function" || typeof api.registerXpCurve !== "function") return false;
    try { api.registerXpCurve("xfans_standard", XP_STANDARD); } catch (e) {}
    XFANS_SKILLS.forEach(function (sk) {
      try {
        api.register({
          name: sk.name,
          id: sk.id,
          xpCurve: "xfans_standard",
          initialLevel: 1,
          daysBeforeDecay: 14,
          emoji: sk.emoji,
          label: sk.label,
          aliases: [sk.label, sk.name]
        });
      } catch (e) {
        console.warn("[X-Fans] GE.stats.register failed for " + sk.name + ":", e);
      }
    });
    return true;
  }

  function register() {
    if (!window.Harlowe || typeof window.Harlowe.macro !== "function") return false;
    registerSkills();

    window.Harlowe.macro("xfans_skill_level", function (skillName) {
      var t = readTalent(skillName);
      return t ? num(t.get("level"), 0) : 0;
    });

    /* One-time migration helper: lift a base talent to at least the given level. Writes the talent Map in
       place (Harlowe datamaps are Maps, and JS must never hand back a plain object - `is a datamap` would
       silently reject it). Only used by the legacy-progress migration in "x-fans init". */
    window.Harlowe.macro("xfans_set_skill_level", function (skillName, level) {
      var t = readTalent(skillName);
      if (!t) return "";
      var want = num(level, 0);
      var max = num(t.get("max level"), 10);
      if (want > max) want = max;
      if (want > num(t.get("level"), 0)) t.set("level", want);
      return "";
    });

    window.Harlowe.macro("xfans_skill_max", function (skillName) {
      var t = readTalent(skillName);
      return t ? num(t.get("max level"), 10) : 10;
    });

    return true;
  }

  if (!register()) {
    var tries = 0;
    var timer = setInterval(function () {
      if (register() || ++tries > 60) clearInterval(timer);
    }, 50);
  }
})();
