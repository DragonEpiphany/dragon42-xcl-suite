/* Paradise Mall Expanded - crime layer JS bridge.
 *
 * Single job: read Bonwit Teller's own storefront API so a shoplift targets the rack the
 * player is actually browsing (their active filters and search) instead of a blind catalogue
 * roll. GE.BonwitTeller is a public, unfrozen API - nothing here patches or replaces it, it
 * only reads. Every other store's theft is pure Twee; only Bonwit renders through JS.
 *
 * The whole file is wrapped in a top-level try/catch on purpose: the mod loader concatenates
 * every mod's JS into one <script>, so an uncaught load-time throw here would abort every
 * file after it, alphabetically, across other people's mods.
 */
try {
  (function () {
    if (typeof Harlowe === "undefined" || typeof Harlowe.macro !== "function") return;

    function safe(fn, fallback) {
      try {
        var value = fn();
        return value === undefined || value === null ? fallback : value;
      } catch (e) {
        return fallback;
      }
    }

    /* Picks a target off the browsed rack and reports it back as three scalars.
       Scalars, not an object: a plain JS object written into a story variable fails
       Harlowe's `is a datamap` check silently, which is a nasty way to lose an evening. */
    Harlowe.macro("pmx_bonwit_pick", function () {
      var id = "";
      var label = "";
      var value = 0;

      var store = safe(function () {
        return window.GE && window.GE.BonwitTeller;
      }, null);

      if (store) {
        // What the player can see right now, falling back to the whole catalogue.
        var ids = safe(function () {
          return store.filteredIds();
        }, []);
        if (!ids || !ids.length) {
          ids = safe(function () {
            return store.catalogIds();
          }, []);
        }

        if (ids && ids.length) {
          id = String(ids[Math.floor(Math.random() * ids.length)]);
          value = Number(
            safe(function () {
              return store.price(id);
            }, 0),
          );
          if (!isFinite(value) || value < 0) value = 0;
          label = String(
            safe(function () {
              return store.outfitValue(id, "name", "");
            }, "") || id,
          );
        }
      }

      Harlowe.variable("$pmx_loot_id", id);
      Harlowe.variable("$pmx_loot_label", label);
      Harlowe.variable("$pmx_loot_value", value);
      return "";
    });
  })();
} catch (e) {
  if (window.console && window.console.warn) {
    window.console.warn("Paradise Mall Expanded: crime JS failed to load.", e);
  }
}
