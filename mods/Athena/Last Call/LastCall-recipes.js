;/* Last Call - the recipe book.
 *
 * The ten cocktails are the Electric Pickle's own menu, and every ingredient
 * list here is taken from the base game's barbot prose in
 * project/twee/20-content/locations/club/hub/club.twee. That is the whole
 * premise of the mod: the Broken Drum's regulars keep ordering the drinks they
 * had at the club, and Sal cannot make any of them.
 *
 * Recipes live in JavaScript, never in a story variable, so they are not save
 * state and never need a migration when a line changes.
 */
(function () {
  "use strict";
  try {
    var H = window.XLowe || window.Harlowe;
    if (!H || typeof H.macro !== "function") {
      return;
    }

    window.GE = window.GE || {};

    /* tier is the difficulty band, and it is just the ingredient count:
     * 3 = easy, 4 = middling, 5 = the ones that get you promoted. */
    var RECIPES = [
      {
        id: "stardust jive",
        name: "Stardust Jive",
        emoji: "🌌",
        price: 15,
        ingredients: ["gin", "sparkling elderflower", "violet liqueur"],
      },
      {
        id: "pixie pickle",
        name: "Pixie Pickle",
        emoji: "🥒",
        price: 14,
        ingredients: ["pickle vodka", "lime", "jalapeno"],
      },
      {
        id: "holographic hula",
        name: "Holographic Hula",
        emoji: "🌺",
        price: 13,
        ingredients: ["vodka", "tropical fruit juice", "candy lei"],
      },
      {
        id: "neon nectar",
        name: "Neon Nectar",
        emoji: "🚀",
        price: 17,
        ingredients: ["lychee liqueur", "tequila", "blue curacao"],
      },
      {
        id: "electric flamingo",
        name: "Electric Flamingo",
        emoji: "🦩",
        price: 14,
        ingredients: ["rum", "passionfruit", "lime", "blue curacao"],
      },
      {
        id: "seafoam serenade",
        name: "Seafoam Serenade",
        emoji: "🌊",
        price: 12,
        ingredients: [
          "coconut cream",
          "peach schnapps",
          "vanilla vodka",
          "mint sprig",
        ],
      },
      {
        id: "technicolor dreamboat",
        name: "Technicolor Dreamboat",
        emoji: "🌅",
        price: 13,
        ingredients: [
          "banana liqueur",
          "strawberry liqueur",
          "whipped cream",
          "rainbow sugar",
        ],
      },
      {
        id: "mermaids delight",
        name: "Mermaid's Delight",
        emoji: "🧜",
        price: 15,
        ingredients: [
          "blue curacao",
          "coconut milk",
          "raspberry liqueur",
          "pearl sugar",
        ],
      },
      {
        id: "sultry siren",
        name: "Sultry Siren",
        emoji: "🌺",
        price: 16,
        ingredients: [
          "smoked spiced rum",
          "pineapple juice",
          "molasses",
          "hibiscus",
        ],
      },
      {
        id: "satellite surprise",
        name: "Satellite Surprise",
        emoji: "☄️",
        price: 18,
        ingredients: [
          "white rum",
          "dark rum",
          "coconut cream",
          "orgeat syrup",
          "flaming sugar cube",
        ],
      },
    ];

    RECIPES.forEach(function (r) {
      r.tier = r.ingredients.length;
    });

    /* Every ingredient in the book, used as the decoy pool for the shelf. */
    var ALL_INGREDIENTS = [];
    RECIPES.forEach(function (r) {
      r.ingredients.forEach(function (ing) {
        if (ALL_INGREDIENTS.indexOf(ing) === -1) {
          ALL_INGREDIENTS.push(ing);
        }
      });
    });
    /* A handful of bottles that belong on a bar shelf but in none of the ten
     * recipes, so the shelf never reads as "everything here is in the drink". */
    ["triple sec", "grenadine", "bitters", "soda water", "egg white"].forEach(
      function (ing) {
        if (ALL_INGREDIENTS.indexOf(ing) === -1) {
          ALL_INGREDIENTS.push(ing);
        }
      },
    );

    function byId(id) {
      var wanted = String(id || "").toLowerCase();
      for (var i = 0; i < RECIPES.length; i += 1) {
        if (RECIPES[i].id === wanted) {
          return RECIPES[i];
        }
      }
      return null;
    }

    /* Which drinks a bartender of this standing actually gets asked for.
     * A trainee is never handed a Satellite Surprise; by the time Mixology is
     * high the easy three-pours have stopped showing up on their own. */
    function tiersFor(level) {
      var lvl = Math.max(1, Math.min(10, Number(level) || 1));
      if (lvl <= 2) {
        return [3];
      }
      if (lvl <= 5) {
        return [3, 4];
      }
      if (lvl <= 7) {
        return [3, 4, 5];
      }
      return [4, 5];
    }

    function pickDrink(level) {
      var tiers = tiersFor(level);
      var pool = RECIPES.filter(function (r) {
        return tiers.indexOf(r.tier) !== -1;
      });
      if (!pool.length) {
        pool = RECIPES;
      }
      return pool[Math.floor(Math.random() * pool.length)].id;
    }

    /* Seconds on the clock. Fixed per tier: levelling up buys you a legible
     * ticket, not a slower night. */
    function timerFor(recipe) {
      if (!recipe) {
        return 12;
      }
      return { 3: 9, 4: 12, 5: 15 }[recipe.tier] || 12;
    }

    window.GE.xcloRecipes = {
      list: RECIPES,
      ingredients: ALL_INGREDIENTS,
      byId: byId,
      pickDrink: pickDrink,
      timerFor: timerFor,
      tiersFor: tiersFor,
    };

    /* ── Harlowe surface ──────────────────────────────────────────────────
     * The twee side only ever needs to name a drink and pick one; the mixer
     * itself reads the recipe straight out of window.GE.xcloRecipes.        */

    Harlowe.macro("xclo_pick_drink", function (level) {
      return pickDrink(level);
    });

    Harlowe.macro("xclo_drink_name", function (id) {
      var r = byId(id);
      return r ? r.name : "something off the club menu";
    });

    Harlowe.macro("xclo_drink_price", function (id) {
      var r = byId(id);
      return r ? r.price : 12;
    });

    Harlowe.macro("xclo_drink_tier", function (id) {
      var r = byId(id);
      return r ? r.tier : 4;
    });

    Harlowe.macro("xclo_drink_timer", function (id) {
      return timerFor(byId(id));
    });

    /* The correct pour, comma-separated, shown after the drink is resolved so
     * the player learns the recipe the honest way rather than by grinding. */
    Harlowe.macro("xclo_drink_recipe", function (id) {
      var r = byId(id);
      if (!r) {
        return "";
      }
      return r.ingredients.join(", ");
    });

    Harlowe.macro("xclo_drink_count", function () {
      return RECIPES.length;
    });
  } catch (e) {
    /* One uncaught throw at load time takes every later mod's JS with it. */
    try {
      console.error("Last Call: recipe book failed to load.", e);
    } catch (_) {}
  }
})();
