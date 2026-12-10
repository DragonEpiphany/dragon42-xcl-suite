(() => {
  "use strict";

  var FRAME_URL = "jsdoom/arcade-frame.html";

  window.XCLDoom = {
    init: function(containerId, options) {
      options = options || {};
      var container = document.getElementById(containerId);
      if (!container) throw new Error("Container #" + containerId + " not found");
      container.innerHTML = "";
      
      // Need an iframe to load wasm, once loaded you cannot reset it without a full F5
      // Since iframe have their own context it works
      var iframe = document.createElement("iframe");
      iframe.style.cssText = "width:100%;height:100%;border:none;background:#000;";
      iframe.tabIndex = 0;
      container.appendChild(iframe);
      iframe.focus();
      if (iframe.contentWindow) iframe.contentWindow.focus();

      return new Promise(function(resolve, reject) {
        // Handle message from iframe
        var msgHandler = function(e) {
          if (e.source !== iframe.contentWindow) return;
          var m = e.data;
          
          if (m.type === "quit") {
            // Quit the game, persist save slot 0
            if (m.saveData) Harlowe.variable("$ada_doom_save_data_0", m.saveData);
            window.removeEventListener("message", msgHandler);
            resolve();
          } else if (m.type === "death") {
            // Player dies
            if (window.__doomOnDeath) window.__doomOnDeath();
          } else if (m.type === "levelComplete") {
            if (window.__doomOnLevelComplete) window.__doomOnLevelComplete(m.episode, m.map);
          } else if (m.type === "heavyKill") {
            // Heavy monster killed (capped)
            if (window.__doomOnHeavyKill) window.__doomOnHeavyKill(m.monsterType);
          } else if (m.type === "error") {
            window.removeEventListener("message", msgHandler);
            reject(new Error(m.message || "Doom engine error"));
          }
        };
        window.addEventListener("message", msgHandler);

        // Get data pack
        var wad = Harlowe.variable("$ada_data_pack");

        // Pass cache-buster and selected layout to the iframe
        iframe.src = FRAME_URL + "?t=" + Date.now() + "&wad=" + encodeURIComponent(wad);
      });
    }
  };
})();
