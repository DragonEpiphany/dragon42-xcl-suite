// X-Change Battles - trick scoring, ported to JS (Part 2) + author-directed fixes.
//
// STATUS: additive + OFF by default. Set $battles_use_js_scoring to "true" to route the
// trick scoring through (battles_score_trick:) instead of the Twee passages. The Twee
// scoring is untouched, so the flag is a clean before/after toggle.
//
// This is NO LONGER a byte-faithful port: per the author it now applies the intended fixes:
//   B1  the Special/"any" auto-score max ($battles_temp_points) is reset per side (no leak).
//   B2  Special/"any" cards are excluded from the tag pool on BOTH sides (was opponent-only bug).
//   B3  each side's tag loop is gated on its OWN pool (was gated on the player's pool).
//   B6  illegal points/bonus are computed fresh each pass (self-contained reset).
//   B4  tag occurrence count is EXACT (per card), not substring counting.
//   B5  play/target order is by card VALUE (score), not hand slot.
// And the revamped tag-target precedence the author specified:
//   For each attacker tag with N attacker copies vs M vulnerable defender cards, score
//   min(N,M) times. Each hit takes the LOWEST-value vulnerable LEGAL defender card
//   (big legal cards are shielded behind cheap ones) UNLESS the highest-value vulnerable
//   ILLEGAL defender card is worth MORE, in which case that illegal card is taken. The
//   chosen card's "points" are scored and the tag is consumed from it.
//
// "any" tag: a card whose "tags" contains "any" behaves like a Special-set card -- it is
// excluded from the tag pool, cannot be scored ON, and auto-scores once against the
// highest-"points" card in the opponent's legal play.

"use strict";

(function () {
  window.GE = window.GE || {};

  function sv(name, val) {
    var H = window.XLowe || window.Harlowe;
    return arguments.length > 1 ? H.variable(name, val) : H.variable(name);
  }
  function num(v, d) { var n = Number(v); return Number.isFinite(n) ? n : (d || 0); }

  function toArr(v) {
    var o = [];
    if (v && typeof v.forEach === "function" && typeof v.get !== "function") {
      v.forEach(function (x) { o.push(x); });
    }
    return o;
  }
  function readArr(name) { var v = sv(name); if (v == null || v === 0) return []; return toArr(v); }
  function readSlots(name) {
    var v = sv(name);
    return (v && typeof v.forEach === "function" && typeof v.get === "function") ? v : new Map();
  }
  function cf(card, f) { return card && typeof card.get === "function" ? card.get(f) : undefined; }
  function cardTags(card) { return toArr(cf(card, "tags")); }
  function cardTagged(card) { return toArr(cf(card, "tagged")); }
  function isSpecial(card) {
    return String(cf(card, "set")) === "Special" || cardTags(card).indexOf("any") !== -1;
  }
  function hasAny(card) { return cardTags(card).indexOf("any") !== -1; }

  function findCard(slots, name) {
    var found = null;
    slots.forEach(function (card) {
      if (found) return;
      var n = cf(card, "name");
      if (n != null && String(n).indexOf(String(name)) !== -1) found = card;
    });
    return found;
  }
  // Names sorted by card "score" (value). dir 1 = ascending, -1 = descending.
  function sortByScore(names, slots, dir) {
    if (names.length <= 1) return names.slice();
    return names.map(function (nm) { return { name: nm, v: num(cf(findCard(slots, nm), "score"), 0) }; })
      .sort(function (a, b) { return (a.v - b.v) * (dir || 1); })
      .map(function (x) { return x.name; });
  }
  function unique(arr) { var s = {}, o = []; arr.forEach(function (x) { if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }

  // One side's scoring pass. `myPlayed` includes illegal cards (as the Twee loop does).
  // defLegal / defIllegal are the DEFENDER's legal-played and illegal card names.
  function scoreSide(myPlayed, myIllegal, mySlots, defLegal, defIllegal, defSlots, nomBonus) {
    var pool = [], cardPoints = 0, bonus = 0, special = 0;
    myPlayed.forEach(function (nm) {
      var c = findCard(mySlots, nm);
      if (!c) return;
      if (!isSpecial(c)) pool = pool.concat(cardTags(c)); // B2: exclude special/any both sides
      cardPoints += num(cf(c, "score"), 0);
      if (isSpecial(c)) special += 1;
      if (nomBonus) bonus += 5;
    });

    var illegalPoints = 0, illegalBonus = 0; // B6: fresh each pass
    myIllegal.forEach(function (nm) {
      var c = findCard(mySlots, nm);
      if (!c) return;
      illegalPoints += num(cf(c, "score"), 0);
      illegalBonus += 5;
    });

    // Defender cards with legal flag + value (score), for the target-precedence rule.
    var defs = [];
    defLegal.forEach(function (nm) { var c = findCard(defSlots, nm); if (c) defs.push({ card: c, legal: true, value: num(cf(c, "score"), 0) }); });
    defIllegal.forEach(function (nm) { var c = findCard(defSlots, nm); if (c) defs.push({ card: c, legal: false, value: num(cf(c, "score"), 0) }); });

    // Tag scoring (B3 own-pool gate, B4 exact count, B5/precedence greedy target).
    var tagsPoints = 0;
    if (pool.length !== 0) {
      unique(pool).forEach(function (tag) {
        var N = 0; pool.forEach(function (t) { if (t === tag) N++; }); // B4 exact occurrence count
        for (var h = 0; h < N; h++) {
          var legalCand = null, illegalCand = null;
          for (var d = 0; d < defs.length; d++) {
            var dc = defs[d];
            if (hasAny(dc.card)) continue;                       // "any" can't be scored ON
            if (cardTagged(dc.card).indexOf(tag) === -1) continue; // not vulnerable / consumed
            if (dc.legal) { if (!legalCand || dc.value < legalCand.value) legalCand = dc; }   // lowest legal
            else { if (!illegalCand || dc.value > illegalCand.value) illegalCand = dc; }       // highest illegal
          }
          // Take the highest illegal only if it out-values the lowest legal; else the legal.
          var chosen = (illegalCand && (!legalCand || illegalCand.value > legalCand.value)) ? illegalCand : legalCand;
          if (!chosen) break; // no vulnerable defenders left -> min(N,M) reached
          var tg = cardTagged(chosen.card);
          tg.splice(tg.indexOf(tag), 1);
          chosen.card.set("tagged", tg); // consume (persists via live map)
          tagsPoints += num(cf(chosen.card, "points"), 0);
        }
      });
    }

    // Special / "any" auto-score (B1: local max, reset per pass) vs highest defender LEGAL points.
    if (special !== 0) {
      var mx = 0;
      for (var k = 0; k < defs.length; k++) {
        if (defs[k].legal) { var p = num(cf(defs[k].card, "points"), 0); if (p > mx) mx = p; }
      }
      for (var s = 0; s < special; s++) tagsPoints += mx;
    }

    return { cardPoints: cardPoints, bonus: bonus, special: special, tagsPoints: tagsPoints,
             illegalPoints: illegalPoints, illegalBonus: illegalBonus };
  }

  function scoreTrick() {
    var yourCards = readSlots("$battles_list_your_cards");
    var oppCards = readSlots("$battles_list_opponent_cards");
    var playerPlayed = readArr("$battles_player_played");
    var oppPlayed = readArr("$battles_opponent_played");
    var playerIllegal = readArr("$battles_player_illegal");
    var oppIllegal = readArr("$battles_opponent_illegal");
    var nomP = String(sv("$nomythic_player")) === "true";
    var nomO = String(sv("$nomythic_opponent")) === "true";
    var responseCount = num(sv("$response_count"), 0);

    var playerLegal = playerPlayed.filter(function (n) { return playerIllegal.indexOf(n) === -1; });
    var oppLegal = oppPlayed.filter(function (n) { return oppIllegal.indexOf(n) === -1; });

    // Sorted lists (B5: by VALUE -- illegal DESC, legal ASC), written for display/downstream.
    var oppPlayedSorted = sortByScore(oppLegal, oppCards, 1);
    var oppIllegalSorted = sortByScore(oppIllegal, oppCards, -1);
    var opponentSorted = oppIllegal.length ? oppIllegalSorted.concat(oppPlayedSorted) : oppPlayedSorted;
    var playerPlayedSorted = sortByScore(playerLegal, yourCards, 1);
    var playerIllegalSorted = sortByScore(playerIllegal, yourCards, -1);
    var playerSorted = playerIllegal.length ? playerIllegalSorted.concat(playerPlayedSorted) : playerPlayedSorted;
    sv("$battles_opp_played_sorted", oppPlayedSorted);
    sv("$battles_opp_illegal_sorted", oppIllegalSorted);
    sv("$battles_opponent_sorted", opponentSorted);
    sv("$battles_player_played_noillegal", playerLegal);
    sv("$battles_player_played_sorted", playerPlayedSorted);
    sv("$battles_player_illegal_sorted", playerIllegalSorted);
    sv("$battles_player_sorted", playerSorted);

    var P = scoreSide(playerPlayed, playerIllegal, yourCards, oppLegal, oppIllegal, oppCards, nomP);
    var O = scoreSide(oppPlayed, oppIllegal, oppCards, playerLegal, playerIllegal, yourCards, nomO);

    var playerSet = num(sv("$battles_player_set_points"), 0);
    if (playerSet === 20) playerSet = 0;
    var oppCount = oppPlayed.length;
    var oppSet = (oppCount === 1) ? 0 : (oppCount < responseCount ? 20 * oppCount : 20 * responseCount);
    if (oppSet === 20) oppSet = 0;

    sv("$battles_player_card_points", P.cardPoints);
    sv("$battles_player_tags_points", P.tagsPoints);
    sv("$battles_player_bonus_points", P.bonus);
    sv("$battles_player_special", P.special);
    sv("$battles_player_illegal_points", P.illegalPoints);
    sv("$battles_player_illegal_bonus", P.illegalBonus);
    sv("$battles_player_set_points", playerSet);
    sv("$battles_opponent_card_points", O.cardPoints);
    sv("$battles_opponent_tags_points", O.tagsPoints);
    sv("$battles_opponent_bonus_points", O.bonus);
    sv("$battles_opponent_special", O.special);
    sv("$battles_opponent_illegal_points", O.illegalPoints);
    sv("$battles_opponent_illegal_bonus", O.illegalBonus);
    sv("$battles_opponent_set_points", oppSet);

    var pTotal = P.cardPoints + P.tagsPoints + playerSet + P.bonus;
    var oTotal = O.cardPoints + O.tagsPoints + oppSet + O.bonus;
    sv("$battles_player_total_points", pTotal);
    sv("$battles_opponent_total_points", oTotal);

    var result;
    if (pTotal > oTotal) result = "Win";
    else if (pTotal < oTotal) result = "Lose";
    else if (nomP && !nomO) result = "Win";
    else if (nomO && !nomP) result = "Lose";
    else {
      if (P.cardPoints > O.cardPoints) result = "Win";
      else if (P.cardPoints < O.cardPoints) result = "Lose";
      else result = (Math.floor(Math.random() * 2) === 0) ? "Win" : "Lose";
    }
    sv("$battles_round_result", result);
    return result;
  }

  window.GE.battlesScoreTrick = scoreTrick;

  function register() {
    if (!window.Harlowe || typeof Harlowe.macro !== "function") return false;
    Harlowe.macro("battles_score_trick", function () { scoreTrick(); return ""; });
    return true;
  }
  if (!register()) {
    var tries = 0;
    var timer = setInterval(function () { if (register() || ++tries > 60) clearInterval(timer); }, 50);
  }
})();
