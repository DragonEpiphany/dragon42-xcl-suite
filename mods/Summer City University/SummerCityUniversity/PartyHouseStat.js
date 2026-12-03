if (window.GE && window.GE.tertiaryStats && typeof window.GE.tertiaryStats.registerNewStat === "function") {
  window.GE.tertiaryStats.registerNewStat({
    name: "impression",
    id: "impression_level",
    maxLevelStat: "none",
    maxMaxLevel: 40,
    minMaxLevel: 40,
    minValue: 0,
    initialValue: "min",
    icon: "🎉",
    displayMode: "meter",
    description: "How much your target likes you right now.",
  });
}
