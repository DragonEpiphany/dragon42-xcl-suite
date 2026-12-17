// Silent Partner scripts: the shared dividend formula + the achievement pack.
//
// (svp_dividend: base, stake, health, t1cut) mirrors the Sunday payout math so every
// screen quotes the same number the payout actually pays (the Laundromat's lost-and-found
// roll is the one extra applied only at payout). Tiers: 12% / 28% / 51%; Tier 2+ earns
// the "preferred terms" 1.10 multiplier; the Tier 1 house cut is a flat weekly add-on.
// Balanced 2026-08-08: base-five majority at health 80 pays ~2.4k/week, the full
// eight-venue endgame ~3.9k/week, under the X-Fans ceiling by design.
(function () {
  Harlowe.macro(
    "svp_dividend",
    window.GE.guardMacro(function (base, stake, health, t1cut) {
      var pcts = [0, 0.12, 0.28, 0.51];
      var s = Math.max(0, Math.min(3, Number(stake) || 0));
      if (s === 0) return 0;
      var amt = Math.round(
        (Number(base) || 0) * pcts[s] * (0.5 + (Number(health) || 0) / 100) * (s >= 2 ? 1.1 : 1),
      );
      return amt + (Number(t1cut) || 0);
    }),
  );

  // ---- Modder-facing read API (documented in SILENT PARTNER Modders Guide.md) ----
  // (svp_stake:"venue id") -> 0..3, and (svp_health:"venue id") -> 0..100 (50 if the
  // venue has no state yet). Safe to call whether or not the venue is registered or
  // Silent Partner state exists; never write $svp from another mod.
  function svpVenueField(id, field, fallback) {
    var svp = Harlowe.variable("$svp");
    if (!(svp instanceof Map)) return fallback;
    var venues = svp.get("venues");
    if (!(venues instanceof Map)) return fallback;
    var row = venues.get(String(id));
    if (!(row instanceof Map)) return fallback;
    var v = row.get(field);
    return typeof v === "number" ? v : fallback;
  }

  Harlowe.macro(
    "svp_stake",
    window.GE.guardMacro(function (id) {
      return svpVenueField(id, "stake", 0);
    }),
  );

  Harlowe.macro(
    "svp_health",
    window.GE.guardMacro(function (id) {
      return svpVenueField(id, "health", 50);
    }),
  );

  // (svp_lost_and_found_outfit:) picks a random outfit the player doesn't own, valid for
  // the body they are currently wearing — the same current-character scoping the base
  // NPC outfit-gift system uses (outfits/00-npc-taste.js: allOutfitsForCurrentCharacter).
  // Returns "none" when male, unknown body, or nothing left to find.
  Harlowe.macro(
    "svp_lost_and_found_outfit",
    window.GE.guardMacro(function () {
      var c = Harlowe.variable("$character");
      var charId = c instanceof Map ? c.get("id") : "";
      if (!charId) return "none";
      var db = window.GE.outfit_database && window.GE.outfit_database.get(charId);
      if (!db) return "none";
      var owned = new Set(Harlowe.variable("$outfit_inventory") || []);
      var pool = [];
      for (const [category, outfitsMap] of db) {
        if (category === "purchasable") continue;
        for (const id of outfitsMap.keys()) {
          if (!owned.has(id)) pool.push(id);
        }
      }
      if (!pool.length) return "none";
      return pool[(Math.random() * pool.length) | 0];
    }),
  );

  // Conditions are fired from silent-partner.twee and sp-events.twee at the mod's own
  // buy/divest/event/showdown hooks; grep svp_ there to find every trigger site.
  achievements(
    "Silent Partner",
    {
      name: "First Position",
      hint: "Buy a stake in any Summer City venue.",
      flavor:
        '(twirl:"Sterling files the paperwork somewhere paperwork is never found again.","Your money works here now.")',
      condition_name: "svp_first_position",
      visible: "1",
      emoji: "📈",
    },
    {
      name: "Diversified",
      hint: "Hold positions in three venues at once.",
      flavor:
        '(twirl:"A portfolio, Sterling says, is just gossip with collateral.","Three registers ring for you now.")',
      condition_name: "svp_diversified",
      visible: "1",
      emoji: "💼",
    },
    {
      name: "Majority Holder",
      hint: "Climb to a 51% stake in any venue.",
      flavor:
        '(twirl:"Majority means it\'s your problem when it rains.","The staff started calling you the boss when you stopped correcting them.")',
      condition_name: "svp_majority_holder",
      visible: "1",
      emoji: "🔑",
    },
    {
      name: "Liquidity Event",
      hint: "Sell a position for more than you put in.",
      flavor:
        '(twirl:"Buy low, nurse it healthy, sell high.","Sterling counts it twice and looks almost proud.")',
      condition_name: "svp_liquidity_event",
      visible: "1",
      emoji: "💸",
    },
    {
      name: "Storm Chaser",
      hint: "See your venues through five crises.",
      flavor:
        '(twirl:"Inspections, breakdowns, reporters. The umbrella holds.","Ownership is mostly weather.")',
      condition_name: "svp_storm_chaser",
      visible: "1",
      emoji: "🧯",
    },
    {
      name: "Hostile Makeover",
      hint: "Win a Meridian showdown by working their field rep.",
      flavor:
        '(twirl:"The check left town. The pager number stayed.","Due diligence goes both ways.")',
      condition_name: "svp_hostile_makeover",
      visible: "0",
      emoji: "🕶️",
    },
    {
      name: "Pillar of the Community",
      hint: "Drive Meridian Capital out of all five Summer City venues.",
      flavor:
        '(twirl:"Five venues, five fights, none for sale.","Sterling frames the laminated page.")',
      condition_name: "svp_pillar",
      visible: "1",
      emoji: "🏆",
    },
    {
      name: "Money Laundering",
      hint: "Hold the Laundromat majority while running a Backpage career.",
      flavor:
        '(twirl:"The quarters are clean. That\'s the whole point.","Nobody audits a laundromat.")',
      condition_name: "svp_money_laundering",
      visible: "0",
      emoji: "🧼",
    },
  );
})();
