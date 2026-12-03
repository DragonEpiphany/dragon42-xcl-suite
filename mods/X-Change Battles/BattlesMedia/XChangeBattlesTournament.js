// X-Change Battles - native tournament bracket simulation
//
// Moves the NPC-vs-NPC bracket simulation out of Harlowe (chained (display:) per
// match / (for:) loops / inline <script> IIFEs) into one native module.
//
// Why this is fast: the old auto paths ran a full single-elim bracket per division
// and each ended with `$battles_all_players = $battles_all_players`, forcing Harlowe
// to CLONE the entire ~1358-entry save-state datamap. With ~56 brackets per cycle
// (37 monthly + 18 regional + 1 world) that is ~55 full-datamap clones -- the real
// "WARNING LONG TIME", not the match math. This macro mutates the player datamaps
// IN PLACE via the live reference from XLowe.variable (per AGENTS.md, in-place Map
// mutation persists with no write-back), so there is no per-bracket clone.
//
// Twee usage (drop-in for the old (display:"Battles X Auto")):
//   (set:$battles_tournament_winner to (battles_run_bracket: $battles_tournament_field, "monthly"))
//
// Scope: NPC-vs-NPC only. The player's own match (random 1..20/1..25 + (get_intellect:)
// + barter) and the championship swiss/qualification/gender-modifiers stay in Twee.

"use strict";

(function () {
  window.GE = window.GE || {};

  // Per-round [worldscore, derbypoints], locked from the interactive (hand-tuned) values.
  // Monthly/Regional auto now use the interactive arrays too (author decision); Worlds
  // is unchanged. Serendipity/Basic/Master award 0 worldscore, escalating derby points.
  // If a bracket runs more rounds than the array has, the last value is reused.
  const CONFIGS = {
    monthly: { world: [2, 4, 8, 16, 25], derby: [2, 4, 8, 16, 25] },
    regional: { world: [3, 8, 17, 35, 53, 80], derby: [3, 8, 17, 35, 53, 80] },
    worlds: {
      world: [5, 12, 25, 51, 78, 120, 180, 250],
      derby: [5, 12, 25, 51, 78, 120, 180, 250],
    },
    serendipity: { world: [0, 0, 0], derby: [1, 2, 3] },
    basic: { world: [0, 0, 0], derby: [1, 2, 3] },
    master: { world: [0, 0, 0, 0], derby: [1, 2, 4, 7] },
  };

  function num(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function atRound(arr, round) {
    if (!arr || !arr.length) return 0;
    return round < arr.length ? arr[round] : arr[arr.length - 1];
  }

  function addStat(playerMap, key, delta) {
    playerMap.set(key, num(playerMap.get(key)) + delta);
  }

  // Same formula as the Twee NPC match: random(1..25) + intellect + battlescardskill.
  // (The old inline JS used 0..24; standardized here to 1..25 to match the Twee/World
  // formula so every path rolls the same range.)
  function gameScore(playerMap) {
    return (
      Math.floor(Math.random() * 25) +
      1 +
      num(playerMap.get("intellect")) +
      num(playerMap.get("battlescardskill"))
    );
  }

  // Simulate one match; mutate winner/loser stats in place; return the winner's name.
  // Tie-break: ties go to the SECOND player (matches Twee `is >` and the inline JS).
  function playGame(players, nameA, nameB, world, derby) {
    const a = players.get(nameA);
    const b = players.get(nameB);
    // Defensive: a missing player forfeits so the sim never crashes on a bad field.
    if (!a && !b) return nameA;
    if (!a) return nameB;
    if (!b) return nameA;

    const aWins = gameScore(a) > gameScore(b);
    const winner = aWins ? a : b;
    const loser = aWins ? b : a;

    addStat(winner, "score", world);
    addStat(winner, "lifescore", world);
    addStat(winner, "points", derby);
    addStat(winner, "lifepoints", derby);
    addStat(winner, "lifewin", 1);
    addStat(loser, "lifeloss", 1);

    return aWins ? nameA : nameB;
  }

  // One round: pair first-vs-last (shift/pop). An odd leftover gets a bye.
  function playRound(players, names, world, derby) {
    const field = names.slice();
    const winners = [];
    while (field.length > 1) {
      const first = field.shift();
      const last = field.pop();
      winners.push(playGame(players, first, last, world, derby));
    }
    if (field.length === 1) winners.push(field[0]);
    return winners;
  }

  // Run a full single-elim bracket, mutating $battles_all_players in place.
  // Returns the winning player's name.
  function runBracket(players, fieldNames, config) {
    let field = Array.isArray(fieldNames) ? fieldNames.slice() : [];
    let round = 0;
    while (field.length > 1) {
      field = playRound(
        players,
        field,
        atRound(config.world, round),
        atRound(config.derby, round),
      );
      round++;
    }
    return field.length ? field[0] : "";
  }

  window.GE.BattlesTournament = { CONFIGS, runBracket, playGame };

  // (battles_run_bracket: fieldNames, "monthly"|"regional"|"worlds"|"serendipity"|"basic"|"master")
  Harlowe.macro("battles_run_bracket", function (fieldNames, configName) {
    const players = window.XLowe
      ? XLowe.variable("$battles_all_players")
      : Harlowe.variable("$battles_all_players");
    const config = CONFIGS[String(configName)];
    if (!players || typeof players.get !== "function" || !config) return "";
    // In-place mutation persists by reference (AGENTS.md) -- no write-back / no clone.
    return runBracket(players, fieldNames, config);
  });
})();
