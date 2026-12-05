/*
 * Visit-a-Girl - NPC schema fields
 *
 * Which set of her-house renders a girl gets. Rolled once on the first visit
 * and then kept for the save, so her home stays the same place every time you
 * go over. Values are the strings "1".."7"; "" means not rolled yet, and
 * `vag roll her house` still rolls it.
 *
 * Registering them is not housekeeping. `(npc:)` resolves a field through
 * XCLNPCs.getField, and a field with no descriptor returns "" when the datamap
 * does not have the key. With the descriptor in place the default is declared
 * once here instead of being guarded at every read site.
 *
 * The names carry the `vag ` prefix on purpose. Cucked ships its own
 * `bedroom` / `living room` / `exterior` fields for the same idea, and
 * registerField is last-write-wins (30-systems/npcs/10-schema.js) - sharing the
 * names would mean the two mods writing over each other's rolls. Prefixed, each
 * mod keeps its own and neither can disturb the other.
 *
 * backfill "when-present" means repair only ever touches an NPC that already
 * carries the field - installing this mod does not stamp a house onto every NPC
 * in an existing save.
 *
 * See docs/npc-fields.md in the game repo for the descriptor contract.
 */
(function () {
  "use strict";

  if (
    !window.XCLNPCs ||
    !window.XCLNPCs.schema ||
    typeof window.XCLNPCs.schema.registerField !== "function"
  ) {
    return;
  }

  var register = window.XCLNPCs.schema.registerField;
  var ALL = ["male", "female", "coworker"];

  // Which renders her house gets, plus the sensory details that should be the
  // same place every time you walk into it. All stored as the strings "1".."n"
  // and mapped to prose in the twee, so the wording stays editable and the save
  // only ever carries an index.
  [
    "vag bedroom",
    "vag living room",
    "vag exterior",
    "vag smell",
    "vag bedroom quirk",
  ].forEach(function (name) {
    register({
      name: name,
      type: "string",
      default: "",
      variants: ALL,
      owner: "visit-a-girl",
      persisted: true,
      required: false,
      backfill: "when-present",
    });
  });

  // How many times you have been over, used to pick between a first look
  // around and a familiar one.
  //
  // Registering it does NOT make `(npc:"vag visits")` return 0 on an NPC that
  // has never had the key. The descriptor's default is only applied by
  // `ensureField` during backfill, and `backfill: "when-present"` deliberately
  // skips NPCs that lack the field, so an unseeded read comes back as "" and
  // comparing that to a number throws. The twee therefore seeds the field in
  // `vag roll her house` and reads it through `(safeget:)`; this registration
  // is what gives it a type and keeps repair passes from clobbering it.
  register({
    name: "vag visits",
    type: "number",
    default: 0,
    min: 0,
    variants: ALL,
    owner: "visit-a-girl",
    persisted: true,
    required: false,
    backfill: "when-present",
  });
})();
