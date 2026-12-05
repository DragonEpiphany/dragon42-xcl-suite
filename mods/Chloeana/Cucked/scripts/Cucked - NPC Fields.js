// This mod's own fields on the base game's NPC record.
//
// Registering them is not housekeeping: (npc:) resolves an unregistered field to
// "" when the datamap lacks the key, and every read here is a numeric comparison,
// so without a descriptor they compare a string against a number for any girl
// who has never done this.
//
// registerField is last-write-wins on an identical descriptor, so another mod
// declaring the same field the same way is safe and load order does not matter.
if (
  window.XCLNPCSchema &&
  typeof window.XCLNPCSchema.registerField === "function"
) {
  window.XCLNPCSchema.registerField({
    backfill: "when-present",
    default: 0,
    min: 0,
    name: "cucked times",
    owner: "cucked",
    type: "number",
    variants: ["female"],
  });

  // Per-partner counts, beside the total above. A single total cannot answer
  // "which of them has she been seeing", which the prose needs now there are two.
  ["cucked dredd times", "cucked bruce times"].forEach(function (name) {
    window.XCLNPCSchema.registerField({
      backfill: "when-present",
      default: 0,
      min: 0,
      name: name,
      owner: "cucked",
      persisted: true,
      required: false,
      type: "number",
      variants: ["female"],
    });
  });

  // How many times the player has made her cum with his mouth, ever. A record and
  // not the currency - "cucked service credit" below is that - so it is never
  // reset.
  window.XCLNPCSchema.registerField({
    backfill: "when-present",
    default: 0,
    min: 0,
    name: "cucked mouth orgasms",
    owner: "cucked",
    persisted: true,
    required: false,
    type: "number",
    variants: ["female"],
  });

  // What the service evening is worth, and the field that unlocks the key or the
  // orgasm. Reset to 0 whenever it pays out, so the next reward is earned from
  // scratch. Not a count of orgasms, because the four families are worth
  // deliberately different amounts.
  window.XCLNPCSchema.registerField({
    backfill: "when-present",
    default: 0,
    min: 0,
    name: "cucked service credit",
    owner: "cucked",
    persisted: true,
    required: false,
    type: "number",
    variants: ["female"],
  });

  // The arrangement, on her record. Whether she IS the mistress is the global
  // $cucked_mistress.
  //
  //   "mistress refusals"   summonses ducked in the CURRENT arrangement; three
  //                         ends it. Reset when a new one begins.
  //   "mistress last call"  the $day she last summoned you, so she cannot
  //                         interrupt two evenings running. Default -1, not 0:
  //                         day 0 is a real day and "never" is not "on day one".
  window.XCLNPCSchema.registerField({
    backfill: "when-present",
    default: 0,
    min: 0,
    name: "mistress refusals",
    owner: "cucked",
    persisted: true,
    required: false,
    type: "number",
    variants: ["female"],
  });

  window.XCLNPCSchema.registerField({
    backfill: "when-present",
    default: -1,
    name: "mistress last call",
    owner: "cucked",
    persisted: true,
    required: false,
    type: "number",
    variants: ["female"],
  });

  // The $day she last texted him a video at bedtime. A second cooldown rather than
  // sharing "mistress last call": a summons takes the evening and a video takes
  // nothing, so the two must not suppress each other.
  window.XCLNPCSchema.registerField({
    backfill: "when-present",
    default: -1,
    name: "mistress last bedtime",
    owner: "cucked",
    persisted: true,
    required: false,
    type: "number",
    variants: ["female"],
  });

  // On the MAN's record, not hers: how many times the player has gone down on him.
  // A fact about the player and the partner that has to survive whichever girl
  // happened to be in the room.
  window.XCLNPCSchema.registerField({
    backfill: "when-present",
    default: 0,
    min: 0,
    name: "cucked serviced him",
    owner: "cucked",
    persisted: true,
    required: false,
    type: "number",
    variants: ["male"],
  });

  // Her house, rolled once from her persona by `cucked roll her house` and then
  // kept, so her place is the same place every time the player turns up. Stored as
  // indices so the wording stays editable in the twee, and `default: ""` means
  // "not rolled yet", which is what the (unless:) guards test.
  //
  // The `cucked ` prefix is load-bearing: Visit-a-Girl wants these same names for
  // the same idea, and registerField is last-write-wins, so sharing them would mean
  // the two mods writing over each other's rolls.
  [
    "cucked bedroom",
    "cucked living room",
    "cucked exterior",
    "cucked smell",
    "cucked bedroom quirk",
  ].forEach(function (name) {
    window.XCLNPCSchema.registerField({
      backfill: "when-present",
      default: "",
      name: name,
      owner: "cucked",
      persisted: true,
      required: false,
      type: "string",
      variants: ["female"],
    });
  });
};
