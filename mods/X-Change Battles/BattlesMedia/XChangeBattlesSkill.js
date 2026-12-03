// X-Change Battles - custom "battlesskill" progression (1..36)
//
// Deliberately NOT the base GE.stats skill system: base skills hard-cap at level 10
// (stat-macros.js _clamp(n,3,10)), and battlesskill needs a deep 1..36 curve. So this is
// a small self-contained XP/level system owned by the mod. The stat is stored in the
// existing $battles_talent datamap as { "level", "xp" } (xp = cumulative lifetime XP),
// and the level is mirrored onto $character's "battlescardskill" (the value the match
// formulas add), exactly as the old homegrown system did -- just correct and centralized.
//
// Replaces the old in-Twee leveling in "stat gain battles xp calc" + "sync battles stat
// progression", which capped at 30, had a 30000->300000 typo in its resync array, a
// "level > 294" typo, and duplicated level-up blocks.
//
// Harlowe macros exposed:
//   (battles_skill_level:)          -> current level (1..36)
//   (battles_skill_xp:)             -> cumulative total XP
//   (battles_skill_max:)            -> 36
//   (battles_skill_xp_to_next:)     -> XP remaining to the next level (0 at max)
//   (battles_skill_level_progress:) -> XP earned INTO the current level
//   (battles_skill_level_span:)     -> total XP the current level spans (for a meter)
//   (battles_skill_gain: amount)    -> add XP, level up, sync battlescardskill; returns
//                                      how many levels were gained this call
//   (battles_skill_normalize:)      -> migrate/repair $battles_talent to the clean shape

"use strict";

(function () {
  window.GE = window.GE || {};

  // STEP[L] = XP to advance FROM level L to L+1 (author's corrected + extended curve).
  var STEP = new Map([
    [0, 0], [1, 7], [2, 14], [3, 28], [4, 56], [5, 102], [6, 184], [7, 288],
    [8, 428], [9, 606], [10, 912], [11, 1262], [12, 1700], [13, 2500], [14, 3500],
    [15, 5000], [16, 7000], [17, 10000], [18, 15000], [19, 20000], [20, 30000],
    [21, 50000], [22, 80000], [23, 120000], [24, 170000], [25, 230000], [26, 300000],
    [27, 400000], [28, 550000], [29, 750000], [30, 1000000], [31, 1500000],
    [32, 2000000], [33, 2500000], [34, 3000000], [35, 4000000],
  ]);

  var MIN_LEVEL = 1;
  var MAX_LEVEL = 36;

  // CUM[L] = cumulative total XP required to BE at level L = sum(STEP[1..L-1]).
  // CUM[1] = 0, CUM[2] = STEP[1] = 7, ... CUM[36] = sum(STEP[1..35]).
  var CUM = [];
  (function () {
    var running = 0;
    for (var L = MIN_LEVEL; L <= MAX_LEVEL; L++) {
      CUM[L] = running;
      running += STEP.has(L) ? STEP.get(L) : Infinity;
    }
  })();

  function num(v, d) {
    var n = Number(v);
    return Number.isFinite(n) ? n : (d == null ? 0 : d);
  }
  function storyVar(name) {
    return (window.XLowe || window.Harlowe).variable(name);
  }
  function talent() {
    return storyVar("$battles_talent");
  }

  function levelForTotal(total) {
    var lvl = MIN_LEVEL;
    for (var L = MIN_LEVEL; L <= MAX_LEVEL; L++) {
      if (total >= CUM[L]) lvl = L;
      else break;
    }
    return lvl;
  }
  function xpToNext(total, level) {
    if (level >= MAX_LEVEL) return 0;
    return Math.max(0, CUM[level + 1] - total);
  }

  function syncCardSkill(level) {
    var ch = storyVar("$character");
    if (ch && typeof ch.set === "function") ch.set("battlescardskill", level);
  }

  function getLevel() {
    var t = talent();
    return (t && typeof t.get === "function") ? num(t.get("level"), MIN_LEVEL) : MIN_LEVEL;
  }
  function getTotal() {
    var t = talent();
    return (t && typeof t.get === "function") ? num(t.get("xp"), 0) : 0;
  }

  // Repair $battles_talent to the clean { level, xp } shape and mirror the level onto
  // battlescardskill. Safe to call repeatedly. Migrates the old dm (drops "xp to level"
  // / "max level"; floors total XP to the current level so nobody loses a level).
  function normalize() {
    var t = talent();
    if (!t || typeof t.set !== "function") return null;

    var level = num(t.get("level"), MIN_LEVEL);
    if (level < MIN_LEVEL) level = MIN_LEVEL;
    if (level > MAX_LEVEL) level = MAX_LEVEL;

    var total = num(t.get("xp"), 0);
    if (total < CUM[level]) total = CUM[level]; // old store kept per-level xp, not total
    // If the stored total already earns a higher level than recorded, honor it.
    var earned = levelForTotal(total);
    if (earned > level) level = earned;

    t.set("level", level);
    t.set("xp", total);
    if (typeof t.delete === "function") {
      if (t.has && t.has("xp to level")) t.delete("xp to level");
      if (t.has && t.has("max level")) t.delete("max level");
    }
    syncCardSkill(level);
    return t;
  }

  function gain(amount) {
    var t = normalize();
    if (!t) return { level: MIN_LEVEL, gained: 0, total: 0 };
    var before = num(t.get("level"), MIN_LEVEL);
    var total = num(t.get("xp"), 0) + Math.max(0, num(amount, 0));
    t.set("xp", total);
    var after = levelForTotal(total);
    if (after < before) after = before; // never de-level
    if (after !== before) t.set("level", after);
    syncCardSkill(after);
    return { level: after, gained: after - before, total: total };
  }

  window.GE.battlesSkill = {
    STEP: STEP, CUM: CUM, MIN_LEVEL: MIN_LEVEL, MAX_LEVEL: MAX_LEVEL,
    levelForTotal: levelForTotal, xpToNext: xpToNext,
    getLevel: getLevel, getTotal: getTotal, gain: gain, normalize: normalize,
  };

  function register() {
    if (!window.Harlowe || typeof Harlowe.macro !== "function") return false;
    Harlowe.macro("battles_skill_level", function () { return getLevel(); });
    Harlowe.macro("battles_skill_xp", function () { return getTotal(); });
    Harlowe.macro("battles_skill_max", function () { return MAX_LEVEL; });
    Harlowe.macro("battles_skill_xp_to_next", function () { return xpToNext(getTotal(), getLevel()); });
    Harlowe.macro("battles_skill_level_progress", function () {
      var lvl = getLevel();
      return Math.max(0, getTotal() - CUM[lvl]);
    });
    Harlowe.macro("battles_skill_level_span", function () {
      var lvl = getLevel();
      return lvl >= MAX_LEVEL ? 0 : (CUM[lvl + 1] - CUM[lvl]);
    });
    Harlowe.macro("battles_skill_gain", function (amount) { return gain(amount).gained; });
    Harlowe.macro("battles_skill_normalize", function () { normalize(); return ""; });
    return true;
  }

  // Match the other battles JS modules (register directly); retry only if Harlowe is late.
  if (!register()) {
    var tries = 0;
    var timer = setInterval(function () {
      if (register() || ++tries > 60) clearInterval(timer);
    }, 50);
  }
})();
