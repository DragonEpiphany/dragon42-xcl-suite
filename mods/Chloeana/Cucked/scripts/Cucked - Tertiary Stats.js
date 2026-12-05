// The service session's progress bar. A display mirror and not the number: the
// total lives on the girl in (npc:"cucked service credit") and is re-synced by
// `cucked service meter`, so a desync is ugly rather than dangerous. It exists
// because mechanics stay out of the prose, and without a meter the player had no
// way to see what he was working toward.
//
// The naming is not cosmetic. `name` prints in the tooltip verbatim, so it is one
// plain word. `id` is split on "_" to build the DOM id and class and the last
// segment is discarded, hence the "_level" suffix, and it must not begin with
// "npc" or the renderer treats it as an NPC-owned meter and runs it through
// base's gender check.
//
// maxMaxLevel is 100 rather than the target, because it only seeds a fresh
// insert; `cuck scene stats init` sets the real ceiling per session, and
// setMaxBase does not clamp to maxMaxLevel.
(function () {
  var api = window.GE && window.GE.tertiaryStats;
  if (!api || typeof api.registerNewStat !== "function") {
    console.error(
      "Cucked - Tertiary Stats.js: the tertiary stat API is missing, so the service session will have no progress meter.",
    );
    return;
  }

  // registerNewStat overwrites unconditionally and getStatIdByName throws on an
  // unknown name, which is the only test the API offers. If the base game ever
  // ships a "servitude" stat, its definition has to win over ours.
  var taken = false;
  if (typeof api.getStatIdByName === "function") {
    try {
      api.getStatIdByName("servitude");
      taken = true;
    } catch (e) {
      taken = false;
    }
  }

  if (!taken) {
    // No legacy mapping: base's exist to keep pre-stat-system globals in sync, and
    // this stat is new.
    api.registerNewStat({
      name: "servitude",
      id: "cucked_servitude_level",
      maxLevelStat: "none",
      maxMaxLevel: 100,
      minMaxLevel: 0,
      minValue: 0,
      initialValue: "min",
      icon: "🔑",
      displayMode: "meter",
      // Has to read correctly for both arms: the bar girl being talked out of a
      // key, and the mistress who was never going to give one up.
      description: "How pleased she is with your efforts towards earning your key",
    });
  }

  // Injected because there is no mod stylesheet pipeline. Base falls back to a flat
  // grey for a meter class it has no rule for.
  try {
    if (!document.getElementById("cucked-meter-styles")) {
      var style = document.createElement("style");
      style.id = "cucked-meter-styles";
      style.textContent =
        ".meter-cucked-servitude {" +
        "--meter-base: rgba(226, 183, 78, 0.6);" +
        "--meter-fill: rgba(226, 183, 78, 1);" +
        "}";
      document.head.appendChild(style);
    }
  } catch (e) {
    console.error("Cucked - Tertiary Stats.js: could not add meter styles", e);
  }
})();
