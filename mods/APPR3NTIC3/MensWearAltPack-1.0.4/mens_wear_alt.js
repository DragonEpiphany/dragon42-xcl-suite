/* Men's Wear Alt Pack 1.0.4 - a second set of Men's Wear pictures.
   Needs Men's Wear. Every Men's Wear picture the game shows (portrait, shop, closet, planner, wardrobe) is swapped for this
   pack's version of the same look, from img/characters/menswear/alt/<character>/<look>.jpg. Men's Wear itself is untouched:
   turn this mod off and its own pictures come back. A look with no alt picture (or one that fails to load) keeps the
   Men's Wear picture. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  W.GE = W.GE || {};
  var IDS = ["abigaiil", "alexiaanders", "alina", "braylin", "cassidy", "ella", "hazelmoore", "jade", "jennahaze", "jia", "krystal",
    "lana", "librarygirl", "liya", "mia", "rae", "scarlit", "skylarvox", "valsteele", "ginavalentina", "vinasky", "emily", "lulu", "mayawoulfe", "eva"];
  var NONE = ["librarygirl/workout", "liya/casual", "mia/workout"]; /* no alt picture drawn yet */
  var RX = /(^|\/)characters\/menswear\/([a-z]+)\/([a-z_]+)\.jpg(\?[^"')\s]*)?/i;
  var bad = {};
  function alt(url) {
    var m = String(url || "").match(RX); if (!m) return null;
    var id = m[2].toLowerCase(), k = m[3].toLowerCase();
    if (IDS.indexOf(id) === -1 || NONE.indexOf(id + "/" + k) !== -1) return null;
    var nu = url.replace(RX, m[1] + "characters/menswear/alt/" + id + "/" + k + ".jpg");
    return bad[nu] ? null : nu;
  }
  function doImg(im) {
    try {
      var src = im.getAttribute("src") || ""; var nu = alt(src); if (!nu || nu === src) return;
      im.addEventListener("error", function () { bad[nu] = true; if (im.getAttribute("src") === nu) im.setAttribute("src", src); }, { once: true });
      im.setAttribute("src", nu);
    } catch (e) {}
  }
  function doStyle(el) {
    try {
      var st = el.getAttribute("style") || ""; if (st.indexOf("characters/menswear/") === -1) return;
      var out = st.replace(/url\((["']?)([^"')]+)\1\)/g, function (all, q, u) { var nu = alt(u); return nu ? "url(" + q + nu + q + ")" : all; });
      if (out !== st) el.setAttribute("style", out);
    } catch (e) {}
  }
  function doEl(el) { if (el.tagName === "IMG") doImg(el); if (el.hasAttribute && el.hasAttribute("style")) doStyle(el); }
  function doAll(root) {
    try {
      if (root.nodeType !== 1) return; doEl(root);
      root.querySelectorAll("img, [style*='characters/menswear/']").forEach(doEl);
    } catch (e) {}
  }
  if (typeof MutationObserver !== "undefined" && typeof document !== "undefined") {
    var mo = new MutationObserver(function (ms) {
      ms.forEach(function (m) { if (m.type === "attributes") doEl(m.target); else m.addedNodes.forEach(doAll); });
    });
    var start = function () {
      try { doAll(document.body); mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "style"] }); } catch (e) {}
    };
    if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  }
  W.GE.MensWearAlt = { version: "1.0.4", alt: alt, ids: IDS.slice(), none: NONE.slice() };
})();
