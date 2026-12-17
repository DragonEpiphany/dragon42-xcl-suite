;/* Last Call - the Mixology skill.
 *
 * Registered through the base game's own trainable-skill API rather than as a
 * loose mod variable, so it lives in $mixology_talent, gets the generated
 * (get_mixology:)/(set_mixology:)/(gain_mixology:) macros, participates in
 * (initializestats:)/(updatestats:), and can be awarded and displayed with the
 * standard (gainxp:) and (showxp:) widgets.
 *
 * The curve is our own. The base "standard" curve wants 1900 XP for level 10,
 * which at a handful of drinks a night would take hundreds of shifts; this one
 * tops out at around forty decent nights behind the bar.
 */
(function () {
  "use strict";
  try {
    var GE = window.GE;
    if (!GE || !GE.stats || typeof GE.stats.register !== "function") {
      return;
    }

    if (typeof GE.stats.registerXpCurve === "function") {
      GE.stats.registerXpCurve("xclo_mixology", [
        [0, 0],
        [1, 40],
        [2, 110],
        [3, 220],
        [4, 380],
        [5, 600],
        [6, 880],
        [7, 1230],
        [8, 1660],
        [9, 2180],
      ]);
    }

    GE.stats.register({
      name: "mixology",
      id: "mixology_talent",
      xpCurve: "xclo_mixology",
      maximumBound: 10,
      initialLevel: 1,
      /* Neutral: Sal hires you in whichever body you walk in with, and a shift
       * worked as a woman must never rot the skill you learned as a man. */
      bodyAffinity: "neutral",
      emoji: "🍸",
      label: "Mixology",
      aliases: ["mixing", "cocktails"],
    });
  } catch (e) {
    try {
      console.error("Last Call: could not register the Mixology skill.", e);
    } catch (_) {}
  }
})();
