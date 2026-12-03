// X-Change Battles - fast database lookups
//
// Performance: the mod originally filtered its card/set/player databases from
// Twee with ($use_global: ...)[{ (set:$x to (find:_e where $inv contains (text:_e's key), ...$db)) }].
// That pattern (a) copied the ENTIRE database (502 cards / 142 sets / 1358 players)
// out of window.GE into a Harlowe story variable on every call, then (b) linear-scanned
// it in the Harlowe interpreter doing an O(database x inventory) `contains` per element.
// Across a tournament bracket (many matches x many lookups) that is the "LONG TIME".
//
// These macros do the same filtering in native JS: build a Set from the (small)
// membership array once, then walk the database a single time with O(1) membership.
// Result: O(database + inventory) with no cross-bridge copy of the whole database.
// They return the SAME datamap objects, in database order, so downstream Twee that
// reads `_card's id` / `_player's name` etc. is unaffected.
//
// Twee usage (drop-in replacements):
//   (set:$trading_cards to (battles_cards_in: $generic_card_inventory))
//   (set:$parsed_trading_cards to (battles_sets_in: $generic_card_inventory))
//   (set:$battles_all_players_temp to (battles_players_in: $Battles_players_all_sorted))

"use strict";

(function () {
  window.GE = window.GE || {};

  // Return the subset of `db` (preserving database order) whose value at `key`
  // is a member of `members`, compared as strings. Mirrors
  //   (find: _e where members contains (text:_e's key), ...db)
  function battlesFilterByMembership(db, key, members) {
    if (!Array.isArray(db) || db.length === 0) return [];

    const wanted = new Set();
    if (members && typeof members.forEach === "function") {
      members.forEach(function (m) {
        wanted.add(String(m));
      });
    }
    if (wanted.size === 0) return [];

    const out = [];
    for (let i = 0; i < db.length; i++) {
      const entry = db[i];
      let value;
      if (entry && typeof entry.get === "function") {
        value = entry.get(key); // Harlowe datamaps are Maps
      } else if (entry != null) {
        value = entry[key];
      }
      if (value !== undefined && wanted.has(String(value))) {
        out.push(entry);
      }
    }
    return out;
  }

  window.GE.battlesFilterByMembership = battlesFilterByMembership;

  Harlowe.macro("battles_cards_in", function (members) {
    return battlesFilterByMembership(window.GE.trading_card_database, "id", members);
  });

  Harlowe.macro("battles_sets_in", function (members) {
    return battlesFilterByMembership(window.GE.trading_set_database, "id", members);
  });

  Harlowe.macro("battles_players_in", function (members) {
    return battlesFilterByMembership(window.GE.battles_database, "name", members);
  });
})();
