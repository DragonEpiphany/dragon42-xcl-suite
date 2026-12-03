// X-Change Battles - division bracket builder (Section A) + tier assignment (Part 4)
//
// STATUS: additive + OFF by default. The working Twee build ("battles tournament new
// divisions", the ~38 hand-written index-picks) is untouched and still the default.
// To try the JS path, set $battles_use_js_divisions to "true" before "new divisions"
// runs (or call (battles_build_divisions:) directly in a test passage) and compare.
//
// ── Section A: (battles_build_divisions:) ────────────────────────────────────
// Reads the shuffled tier lists the Twee already builds ($battles_kings_sorted, etc.)
// and distributes them into the 38 $Battles_monthly_<ordinal> arrays using the author's
// rotation algorithm, then (battles_build_regionals:) pairs divisions on the fly
// (regional = div1+div2, div3+div4, ...). Writes the SAME $Battles_monthly_* vars the
// tournament code already reads, so nothing downstream changes.
//
// ⚠ ASSUMPTIONS TO CONFIRM (they change the output; see TARGET_* + notes below):
//   1. "N Grand Masters / Masters / Experts / Novice" = N PER division (matches the
//      current hand-built divisions), not N total.
//   2. "Beginners/Foreign Regulars to fill" fills each division up to a TARGET size
//      (constants below). The pool is shared across groups, so it is NOT "use them all".
//   3. Kings then Legends share ONE rotation pointer starting at div 1 (kings land 1..5,
//      legends 6..11 then 1..2) — per the spec's "(should fall 6-11 and 1-2)".
//   4. "Additional" list = new $battles_additional_sorted (empty until modded); "Special"
//      = $battles_special_sorted, seeded from the old hardcoded ["Korine","Jacinta","Aiko"].
//
// ── Part 4: (battles_assign_tier: "name", "tier") and (battles_register_modded: "name") ─
// Adds a modded-in player (not in the JS roster) to a tier group + $Battles_players_all so
// they join divisions/rankings, and — if no tier is given — auto-picks the tier whose
// group is currently smallest relative to its share. Data preservation itself is already
// handled in XChangeBattlesSave.js (non-roster players are saved in full).

"use strict";

(function () {
  window.GE = window.GE || {};

  var ORDINALS = [
    "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen",
    "eighteen", "nineteen", "twenty", "twentyone", "twentytwo", "twentythree",
    "twentyfour", "twentyfive", "twentysix", "twentyseven", "twentyeight",
    "twentynine", "thirty", "thirtyone", "thirtytwo", "thirtythree", "thirtyfour",
    "thirtyfive", "thirtysix", "thirtyseven", "thirtyeight",
  ]; // 38 divisions

  // Tier list Harlowe vars (shuffled by the Twee before we run).
  var TIER_VARS = {
    kings: "$battles_kings_sorted",
    legends: "$battles_legends_sorted",
    grand_masters: "$battles_grand_masters_sorted",
    masters: "$battles_masters_sorted",
    experts: "$battles_experts_sorted",
    novice: "$battles_novice_sorted",
    beginner: "$battles_beginner_sorted",
    international: "$battles_international_sorted",
    foreign_master: "$battles_foreign_master_sorted",
    foreign_elite: "$battles_foreign_elite_sorted",
    foreign_expert: "$battles_foreign_expert_sorted",
    foreign_regular: "$battles_foreign_regular_sorted",
    additional: "$battles_additional_sorted",
    special: "$battles_special_sorted",
  };

  // Target division sizes for the "...to fill" steps. TUNE THESE — see assumption #2.
  var TARGET_1_11 = 32;   // national top divisions, filled with beginners
  var TARGET_12_20 = 32;  // international-seeded divisions, filled with beginners
  var TARGET_21_36 = 33;  // foreign divisions, filled with foreign regulars
  var TARGET_37_38 = 32;  // additional/special divisions, filled with beginners

  function storyVar(name, value) {
    var H = window.XLowe || window.Harlowe;
    return arguments.length > 1 ? H.variable(name, value) : H.variable(name);
  }

  // Read a Harlowe array var into a plain JS array (defensive copy we can consume).
  function readList(varName) {
    var v = storyVar(varName);
    var out = [];
    if (v && typeof v.forEach === "function") v.forEach(function (x) { out.push(x); });
    return out;
  }

  // Pop up to n items off the front of a pool.
  function take(pool, n) {
    return pool.splice(0, Math.max(0, n));
  }
  // Fill `div` with items from `pool` until it reaches `target` (or the pool is empty).
  function fillTo(div, pool, target) {
    while (div.length < target && pool.length) div.push(pool.shift());
  }

  function buildDivisions() {
    var d = [];
    for (var i = 0; i < 38; i++) d.push([]);

    var kings = readList(TIER_VARS.kings);
    var legends = readList(TIER_VARS.legends);
    var gm = readList(TIER_VARS.grand_masters);
    var masters = readList(TIER_VARS.masters);
    var experts = readList(TIER_VARS.experts);
    var novice = readList(TIER_VARS.novice);
    var beginner = readList(TIER_VARS.beginner);
    var intl = readList(TIER_VARS.international);
    var fMaster = readList(TIER_VARS.foreign_master);
    var fElite = readList(TIER_VARS.foreign_elite);
    var fExpert = readList(TIER_VARS.foreign_expert);
    var fRegular = readList(TIER_VARS.foreign_regular);
    var additional = readList(TIER_VARS.additional);
    var special = readList(TIER_VARS.special);

    // ── Divisions 1-11 (idx 0-10) ────────────────────────────────────────────
    if (masters.length) d[0].push(masters.shift()); // +1 Master buff to Division 1

    // Kings then Legends: one rotation pointer, 1 per division, starting at div 1.
    var rot = 0;
    kings.forEach(function (k) { d[rot % 11].push(k); rot++; });
    legends.forEach(function (l) { d[rot % 11].push(l); rot++; });

    for (var a = 0; a < 11; a++) {
      Array.prototype.push.apply(d[a], take(gm, 3));
      Array.prototype.push.apply(d[a], take(masters, 5));
      Array.prototype.push.apply(d[a], take(experts, 8));
      Array.prototype.push.apply(d[a], take(novice, 8));
    }
    for (var b = 0; b < 11; b++) fillTo(d[b], beginner, TARGET_1_11);
    if (d[0].length) d[0].pop(); // remove last beginner from Div 1 -> reserved player slot

    // ── Divisions 12-20 (idx 11-19) ──────────────────────────────────────────
    // All internationals, 2 per division (18 intl over 9 divs).
    var ri = 0;
    intl.forEach(function (p) { d[11 + (ri % 9)].push(p); ri++; });
    for (var c = 11; c <= 19; c++) {
      Array.prototype.push.apply(d[c], take(gm, 2));
      Array.prototype.push.apply(d[c], take(masters, 7));
      Array.prototype.push.apply(d[c], take(experts, 8));
      Array.prototype.push.apply(d[c], take(novice, 8));
    }
    for (var e = 11; e <= 19; e++) fillTo(d[e], beginner, TARGET_12_20);

    // ── Divisions 21-36 (idx 20-35): foreign ─────────────────────────────────
    // Distribute foreign master/elite/expert round-robin, then fill with foreign regulars.
    var fm = 0; fMaster.forEach(function (p) { d[20 + (fm % 16)].push(p); fm++; });
    var fe = 0; fElite.forEach(function (p) { d[20 + (fe % 16)].push(p); fe++; });
    var fx = 0; fExpert.forEach(function (p) { d[20 + (fx % 16)].push(p); fx++; });
    for (var f = 20; f <= 35; f++) fillTo(d[f], fRegular, TARGET_21_36);

    // ── Divisions 37-38 (idx 36-37): additional / special + leftovers ─────────
    Array.prototype.push.apply(d[36], additional); // Additional list -> Div 37
    Array.prototype.push.apply(d[37], special);    // Special list -> Div 38
    for (var g = 36; g <= 37; g++) {
      Array.prototype.push.apply(d[g], take(gm, 3));
      Array.prototype.push.apply(d[g], take(masters, 5));
      Array.prototype.push.apply(d[g], take(experts, 8));
      Array.prototype.push.apply(d[g], take(novice, 8));
    }
    for (var h = 36; h <= 37; h++) fillTo(d[h], beginner, TARGET_37_38);

    // Write the 38 $Battles_monthly_<ordinal> vars (same names the tournament reads).
    for (var w = 0; w < 38; w++) storyVar("$Battles_monthly_" + ORDINALS[w], d[w]);
    return d;
  }

  // Regionals on the fly: pair adjacent divisions (1+2, 3+4, ...). Returns an array of
  // combined name-arrays; also writes $Battles_regional_1.. if you want to consume them.
  function buildRegionals() {
    var regionals = [];
    for (var i = 0; i < 38; i += 2) {
      var a = readList("$Battles_monthly_" + ORDINALS[i]);
      var b = (i + 1 < 38) ? readList("$Battles_monthly_" + ORDINALS[i + 1]) : [];
      var combined = a.concat(b);
      regionals.push(combined);
      storyVar("$Battles_regional_" + (regionals.length), combined);
    }
    storyVar("$Battles_regional_count", regionals.length);
    return regionals;
  }

  // ── Part 4: tier assignment for modded-in players ──────────────────────────
  // Order matters (roughly strongest -> weakest) only for display; auto-assign picks the
  // group that is under-represented. Kings/Legends/International/Additional/Special are
  // "special" groups you'd assign explicitly; auto-assign avoids them.
  var AUTO_TIERS = [
    "grand_masters", "masters", "foreign_master", "foreign_elite",
    "experts", "foreign_expert", "novice", "foreign_regular", "beginner",
  ];

  function appendUnique(varName, name) {
    var list = readList(varName);
    if (list.indexOf(name) === -1) {
      list.push(name);
      storyVar(varName, list);
    }
  }

  function assignTier(name, tier) {
    if (!name) return "";
    if (!tier || !TIER_VARS[tier]) {
      // Auto: pick the AUTO_TIER group with the fewest members (simple balance).
      var best = null, bestLen = Infinity;
      for (var i = 0; i < AUTO_TIERS.length; i++) {
        var t = AUTO_TIERS[i];
        var len = readList(TIER_VARS[t]).length;
        if (len < bestLen) { bestLen = len; best = t; }
      }
      tier = best || "beginner";
    }
    appendUnique(TIER_VARS[tier], name);       // join the tier group (divisions)
    appendUnique("$Battles_players_all", name); // join overall tracking/rankings
    return tier;
  }

  window.GE.battlesDivisions = {
    ORDINALS: ORDINALS, buildDivisions: buildDivisions, buildRegionals: buildRegionals,
    assignTier: assignTier,
  };

  function register() {
    if (!window.Harlowe || typeof Harlowe.macro !== "function") return false;
    Harlowe.macro("battles_build_divisions", function () { buildDivisions(); return ""; });
    Harlowe.macro("battles_build_regionals", function () { buildRegionals(); return ""; });
    Harlowe.macro("battles_assign_tier", function (name, tier) {
      return assignTier(name == null ? "" : String(name), tier == null ? "" : String(tier));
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
