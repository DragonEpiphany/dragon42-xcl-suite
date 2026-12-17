/* Beta Blockers: Offline - hand-placed overrides.
 *
 * The detector is a detector, and on a handful of the base game's own
 * stills it fails on something a person can plainly see: every one of the
 * pussy close-ups (no body context, the model never trained on that
 * framing), a couple of painterly crotches, breasts under hair, nipples
 * showing between cupped fingers. Those images are a fixed set the player
 * sees at every "examine yourself", so they get boxes placed by hand.
 *
 * Keys are media paths as the game writes them (the part after img/),
 * boxes are [class, x0, y0, x1, y1] normalised to the image. The overlay
 * unions these with whatever the detector finds, so an override can only
 * add coverage, never remove it. Regenerate the table from
 * tools/overrides.json; the review sheets that justified each row are
 * described in the vault note.
 *
 * Other mods can add rows for their own media:
 *   XCLBB.overrides.register("mymod/girl/body.jpg", [["FEMALE_GENITALIA_EXPOSED", .3, .8, .5, .9]])
 */
;(function () {
  "use strict";

  var NS = window.XCLBB;
  if (!NS) return;

  var TABLE = {
    "characters/nude/body/liya.jpg": [["FEMALE_GENITALIA_EXPOSED", 0.27, 0.8, 0.5, 0.92]],
    "characters/nude/bust/jade 1.jpg": [["FEMALE_BREAST_EXPOSED", 0.099, 0.481, 0.927, 0.774]],
    "characters/nude/cassidy/1.jpg": [["FEMALE_GENITALIA_EXPOSED", 0.306, 0.81, 0.545, 1]],
    "characters/nude/cassidy/3.jpg": [["FEMALE_BREAST_EXPOSED", 0.298, 0.528, 1, 0.861]],
    "characters/nude/ella/pussy/1.jpg": [["FEMALE_GENITALIA_EXPOSED", 0.238, 0, 0.836, 1]],
    "characters/nude/ella/pussy/4.jpg": [["FEMALE_GENITALIA_EXPOSED", 0.18, 0, 0.818, 1]],
    "characters/nude/pussy/alina.jpg": [["FEMALE_GENITALIA_EXPOSED", 0.0, 0.0, 1.0, 1.0]],
    "characters/nude/pussy/cassidy.jpg": [["FEMALE_GENITALIA_EXPOSED", 0.0, 0.0, 1.0, 1.0]],
    "characters/nude/pussy/ella.jpg": [["FEMALE_GENITALIA_EXPOSED", 0.0, 0.0, 1.0, 1.0]],
    "characters/nude/pussy/jia.jpg": [["FEMALE_GENITALIA_EXPOSED", 0.0, 0.0, 1.0, 1.0]],
    "characters/nude/pussy/lana.jpg": [["FEMALE_GENITALIA_EXPOSED", 0.0, 0.0, 1.0, 1.0]],
    "characters/nude/pussy/liya.jpg": [["FEMALE_GENITALIA_EXPOSED", 0.0, 0.0, 1.0, 1.0]],
    "characters/nude/pussy/mia.jpg": [["FEMALE_GENITALIA_EXPOSED", 0.0, 0.0, 1.0, 1.0]],
    "characters/nude/pussy/rae.jpg": [["FEMALE_GENITALIA_EXPOSED", 0.0, 0.0, 1.0, 1.0]],
    "characters/nude/pussy/scarlit.jpg": [["FEMALE_GENITALIA_EXPOSED", 0.0, 0.0, 1.0, 1.0]],
  };

  var extra = {};

  function norm(path) {
    var p = String(path || "");
    try {
      p = decodeURIComponent(p);
    } catch (e) {}
    p = p.replace(/\\/g, "/");
    var i = p.toLowerCase().lastIndexOf("/img/");
    if (i >= 0) p = p.slice(i + 5);
    else p = p.replace(/^\.?\/?img\//i, "");
    return p.split("?")[0].split("#")[0].toLowerCase();
  }

  var lower = {};
  Object.keys(TABLE).forEach(function (k) { lower[k.toLowerCase()] = TABLE[k]; });

  NS.overrides = {
    register: function (path, boxes) {
      if (!path || !Array.isArray(boxes)) return;
      extra[norm(path)] = boxes;
      NS.overlay && NS.overlay.clearCache && NS.overlay.clearCache();
    },
    lookup: function (src) {
      var key = norm(src);
      return extra[key] || lower[key] || null;
    },
    /* Returns the detector's boxes plus any override rows for this media. */
    apply: function (src, boxes) {
      var rows = NS.overrides.lookup(src);
      if (!rows) return boxes;
      var out = (boxes || []).slice();
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        out.push({
          cls: r[0], ci: NS.CLASSES.indexOf(r[0]), score: 1, override: true,
          x0: r[1], y0: r[2], x1: r[3], y1: r[4],
        });
      }
      return out;
    },
    count: function () { return Object.keys(TABLE).length + Object.keys(extra).length; },
  };
})();
