;
(function () {
  "use strict";

  window.GE.stats.register({
    name: "cleaning",
    id: "cleaning_talent",       
    xpCurve: "standard",
    initialLevel: 1,                // Starts at level 1
    bodyAffinity: "neutral",        // "neutral" means it will never decay due to gender changes
    label: "Cleaning",              // Display name for UI screens
    daysBeforeDecay: 21,
    emoji: "🧹",
  });  

})();