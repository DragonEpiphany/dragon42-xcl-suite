// Dredd's NPC record, for when BLACKED is not installed to supply it.
//
// Base registers "dredd" as an authored exclusion, so his $npcs_men record stays
// a six-key stub and a read like $npc2's "stamina" is a crash rather than a
// default. registerAuthored() un-excludes him and defines him in one act.
// BLACKED's own copy is canonical and wins whenever it is present; this is the
// same record with its two BLACKED-Media paths swapped for ones this mod ships.
if (
  window.XCLNPCData &&
  typeof window.XCLNPCData.registerAuthored === "function" &&
  // Registry check rather than (mod:"BLACKED"): the mod list is not reliably
  // readable at script-eval time, and this is correct in either load order.
  !window.XCLNPCData.getAuthored("dredd")
) {
  window.XCLNPCData.registerAuthored(
    "dredd",
    "male",
    new Map([
      ["id", "dredd"],
      ["first name", "Dredd"],
      ["last name", "Dredd"],
      ["name", "Dredd"],
      ["sex name", "Dredd"],
      ["unfamiliar name", "smooth older guy"],
      ["unfamiliar names", ["smooth older guy"]],
      // Base's own portrait set, not BLACKED's override - BLACKED-Media is not
      // here to serve that render.
      ["img", "img/npc/guys/dredd/portrait_normal.jpg"],
      ["img dir", "img/npc/guys/dredd/portrait_"],
      ["gender", "male"],
      ["race", "black"],
      ["generation", "genx"],
      ["type", "lad"],
      ["age", 45],
      ["agecat", "forties"],
      ["breath", "whisky"],
      ["kissing style", "aggressive"],
      ["hands", "strong"],
      ["looks", 8],
      ["wealth", 10],
      // The anchor for his pleasure ceiling in twee/core/Cucked - Helpers.twee.
      ["stamina", 15],
      ["oral skill", 10],
      ["fitness", 8],
      ["intellect", 9],
      ["dominance", 10],
      ["hygiene", 9],
      ["personality", 9],
      ["tags", ["gentleman", "dominant", "suave", "rich"]],
      ["favorite color", "black"],
      ["favorite style", "slutty"],
      ["preference", "ass"],
      [
        "alternate names",
        [
          "he",
          "the dominant black guy",
          "the smooth older guy",
          "the guy in the sharp suit",
          "the tall man",
        ],
      ],
      ["alternate possessive names", ["his", "the dominant guy's"]],
      ["description", "a smooth older guy"],
      ["descriptions", ["a smooth older guy"]],
      ["events", []],
      ["seen outfits", []],
      // BLACKED's house-visit counter. Kept so the two records match key for key.
      ["visits", 0],
      // A sentinel OUTSIDE cock_database's 1..N range, so the masculinity minigame
      // cannot map his 10/10/10/10 onto a stock render.
      ["cock", 999],
      // This mod's own art, at a base-shaped path, so BLACKED's override of the
      // same key cannot collide with it.
      ["cockimg", "img/npc/guys/dredd/cock.jpg"],
      ["ballsdesc", "smooth"],
      ["cockdesc", "long"],
      ["tipdesc", "mushroom-shaped"],
      ["cockrating", 10],
      ["cockfatness", 10],
      ["cocklength", 10],
      ["ballsize", 10],
    ]),
  );
};
