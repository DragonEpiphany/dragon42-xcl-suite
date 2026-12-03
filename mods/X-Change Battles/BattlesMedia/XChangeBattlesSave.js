// X-Change Battles - save slimming (Tier 3)
//
// $battles_all_players stores the full player datamaps, but 8 fields are STATIC:
// name, gender, othername, pill, intellect, battlescardskill, difficulty, tags.
// They are identical to window.GE.battles_database and are never written by battles
// code (only score/points/life*/player*/lastmatchplayer/rank/deck change). So they do
// not need to be in the save -- they can be re-merged from the roster on load.
//
// Mechanism (mirrors how the base serialiser temporarily strips macro-typed vars):
//   - wrap XLowe.api.STATE.serialise: strip the 8 static fields from every
//     $battles_all_players entry just for the write, then restore them in a finally.
//     The live variable is full at all times except within that synchronous call.
//   - on load, (battles_rebuild_players:) re-merges the static fields from the roster.
// Saves ~150KB. Fail-safe: if the serialise API isn't wrappable the strip simply never
// runs (saves stay full, nothing breaks); the restore is in a finally; the rebuild only
// ever ADDS missing fields, never overwrites live values.

"use strict";

(function () {
  window.GE = window.GE || {};

  var STATIC = ["name","gender","othername","pill","intellect","battlescardskill","difficulty","tags"];

  function storyVar(name) {
    return (window.XLowe || window.Harlowe).variable(name);
  }

  function rosterIndex() {
    var idx = new Map();
    var db = window.GE.battles_database;
    if (Array.isArray(db)) {
      for (var i = 0; i < db.length; i++) {
        var p = db[i];
        var n = p && typeof p.get === "function" ? p.get("name") : null;
        if (n != null) idx.set(String(n), p);
      }
    }
    return idx;
  }

  // Re-merge the static fields into $battles_all_players from the roster. Only fills
  // fields that are MISSING (so it never clobbers a live/mutated value). Call on load.
  function rebuildStatic() {
    var bap = storyVar("$battles_all_players");
    if (!bap || typeof bap.forEach !== "function" || typeof bap.set !== "function") return 0;
    var idx = rosterIndex();
    var count = 0;
    bap.forEach(function (player, name) {
      if (!player || typeof player.set !== "function") return;
      var src = idx.get(String(name));
      for (var i = 0; i < STATIC.length; i++) {
        var f = STATIC[i];
        if (typeof player.has === "function" && player.has(f)) continue;
        if (src && typeof src.get === "function" && src.has(f)) player.set(f, src.get(f));
        else if (f === "name") player.set("name", name);
      }
      count++;
    });
    return count;
  }
  window.GE.battlesRebuildStatic = rebuildStatic;

  Harlowe.macro("battles_rebuild_players", function () {
    rebuildStatic();
    return "";
  });

  // --- Masterlist build (load-time perf) ---------------------------------------
  // "battles convert masterlist" built $battles_all_players by appending each of the
  // 1358 players with (set:$battles_all_players to it + (dm:name, player)) -- O(n^2),
  // because every append re-clones the whole growing datamap. This does it in O(n) by
  // setting the entries in place (per AGENTS.md, in-place Map mutation persists).
  // Harlowe still sets the "YOU" entry first; we only add the roster players from
  // $battles_all_players_temp (the find result, whose datamaps are references into
  // window.GE.battles_database, so we CLONE each one to keep the live copy independent
  // of the pristine roster -- matching Harlowe's value-copy semantics on (set:)).
  function cloneMap(m) {
    var c = new Map();
    if (m && typeof m.forEach === "function") m.forEach(function (v, k) { c.set(k, v); });
    return c;
  }

  // Builds directly from the sorted NAME list + the name-keyed roster index, so the
  // membership test is O(1) per player -> O(n) total. This replaces BOTH the old O(n^2)
  // Harlowe (find: ... $Battles_players_all_sorted contains name ...) in "battles load
  // masterlist" (~1358^2 string comparisons at new-game init -- the load-time hotspot)
  // AND the O(n^2) (for:)[it + (dm:)] append in the old "battles convert masterlist".
  function buildMasterlist() {
    var bap = storyVar("$battles_all_players");
    if (!bap || typeof bap.set !== "function") return 0;
    var names = storyVar("$Battles_players_all_sorted");
    if (!names || typeof names.forEach !== "function") return 0;
    var idx = rosterIndex();
    var count = 0;
    names.forEach(function (nm) {
      var n = String(nm);
      if (n === "YOU") return;               // YOU is the Harlowe-built seed entry
      var src = idx.get(n);                   // O(1) name lookup instead of a linear scan
      if (src) { bap.set(n, cloneMap(src)); count++; }
    });
    return count;
  }
  window.GE.battlesBuildMasterlist = buildMasterlist;

  Harlowe.macro("battles_build_masterlist", function () {
    buildMasterlist();
    return "";
  });

  // --- TEMPORARY load-time instrumentation --------------------------------------
  // (battles_perf: "label") logs, to the browser console, the time since the previous
  // mark AND the absolute ms since page load. Read the new-game init timeline there to
  // see where the ~180s goes. Key tell: if the FIRST mark ("init: begin") already shows
  // a huge "page @" value, the time was spent BEFORE battles init even ran (base game /
  // engine) and is not this mod's to fix. If the cumulative across the marks is large,
  // it's the mod. Remove when done: grep for  battles_perf  (macro + the twee marks).
  var _perfLast = null;
  function perfMark(label) {
    var now = (window.performance && performance.now)
      ? performance.now()
      : (window.Date ? Date.now() : 0);
    var delta = (_perfLast === null) ? 0 : (now - _perfLast);
    _perfLast = now;
    if (window.console && console.log) {
      console.log("[Battles perf] " + String(label) + ":  +" + delta.toFixed(1) +
        "ms   (page @" + now.toFixed(0) + "ms)");
    }
  }
  window.GE.battlesPerfMark = perfMark;
  Harlowe.macro("battles_perf", function (label) {
    perfMark(label == null ? "" : label);
    return "";
  });

  // Wrap the serialiser: strip static fields for the write, then restore.
  try {
    var STATE = window.XLowe && XLowe.api && XLowe.api.STATE;
    if (STATE && typeof STATE.serialise === "function" && !STATE.__battlesSlimWrapped) {
      var orig = STATE.serialise;
      STATE.serialise = function () {
        var bap = storyVar("$battles_all_players");
        var backups = [];
        if (bap && typeof bap.forEach === "function") {
          // Only STRIP static fields from players we can REBUILD on load, i.e. players
          // present in the JS roster (window.GE.battles_database). The "YOU" entry and
          // any modded-in player are NOT in that database, so rebuildStatic() could not
          // restore their gender/pill/intellect/... -- stripping them would lose data.
          // For those, we keep every field in the save. (Part 4: modded-player safety.)
          var idx = rosterIndex();
          bap.forEach(function (player, name) {
            if (!player || typeof player.delete !== "function" || typeof player.has !== "function") return;
            if (!idx.has(String(name))) return; // YOU / modded player -> save in full
            for (var i = 0; i < STATIC.length; i++) {
              var f = STATIC[i];
              if (player.has(f)) {
                backups.push([player, f, player.get(f)]);
                player.delete(f);
              }
            }
          });
        }
        try {
          return orig.apply(STATE, arguments);
        } finally {
          for (var j = 0; j < backups.length; j++) backups[j][0].set(backups[j][1], backups[j][2]);
        }
      };
      STATE.__battlesSlimWrapped = true;
    }
  } catch (e) {
    // Fail-safe: leave the serialiser untouched (saves stay full).
    if (window.console && console.warn) console.warn("XChangeBattlesSave: serialise wrap skipped:", e && e.message);
  }
})();
