;/* X-Change Goth - JS storefront observer.
   Bonwit Teller's clothes and handbag storefronts are JavaScript UIs whose
   purchase paths are closure-internal, so no tag or [around] sees a buy.
   Base bridges its own bimbo award from inside that closure; this mirrors
   the same bridge shape from the outside: a capture-phase click listener
   scoped to the two mount points observes a buy action, waits a beat,
   verifies the purchase actually landed in story state (inventory grew),
   checks the piece qualifies (goth tag or black), and displays the same
   "xgoth shopping rush" twee bridge the legacy shop path uses.

   Degrades to silence: if the store's DOM shape changes, no award fires
   and nothing errors. The suite covers the legacy path; the JS path is
   verified in-engine. */
(function () {
  "use strict";

  function isGoth() {
    return typeof window.xgothIsGoth === "function" && window.xgothIsGoth();
  }

  function v(name) {
    try {
      var api = window.XLowe || window.Harlowe;
      return api && typeof api.variable === "function" ? api.variable(name) : null;
    } catch (e) {
      return null;
    }
  }

  function inventorySize(isBag) {
    try {
      var inv = v(isBag ? "$handbag_inventory" : "$outfit_inventory");
      return inv && typeof inv.length === "number" ? inv.length : -1;
    } catch (e) {
      return -1;
    }
  }

  function qualifiesOutfit(id) {
    try {
      var bt = window.GE && window.GE.BonwitTeller;
      if (bt) {
        var tags = typeof bt.outfitTags === "function" ? bt.outfitTags(id) : null;
        if (tags && typeof tags.indexOf === "function" && tags.indexOf("goth") !== -1) return true;
        var text = typeof bt.searchableText === "function" ? String(bt.searchableText(id)) : "";
        if (/\bblack\b/i.test(text)) return true;
      }
    } catch (e) {}
    return /black/i.test(String(id));
  }

  var awarded = {};

  function award(id) {
    var day = 0;
    try { day = Number(v("$day")) || 0; } catch (e) {}
    var key = id + "@" + day;
    if (awarded[key]) return;
    awarded[key] = true;
    try { window.XLowe.displayPassage("xgoth shopping rush"); } catch (e) {}
  }

  document.addEventListener("click", function (ev) {
    try {
      if (!isGoth()) return;
      var target = ev.target;
      if (!target || typeof target.closest !== "function") return;
      var link = target.closest("[data-action]");
      if (!link) return;
      var host = link.closest("#ge-bonwit-shop, #ge-bonwit-handbags");
      if (!host) return;
      if (link.getAttribute("data-action") !== "buy") return;
      var id = link.getAttribute("data-id") || "";
      if (!id) return;
      var isBag = host.id === "ge-bonwit-handbags";
      var before = inventorySize(isBag);
      setTimeout(function () {
        try {
          var after = inventorySize(isBag);
          if (before < 0 || after <= before) return; // purchase did not land
          var ok = isBag ? /black/i.test(id) : qualifiesOutfit(id);
          if (ok) award(id);
        } catch (e) {}
      }, 200);
    } catch (e) {}
  }, true);
})();
