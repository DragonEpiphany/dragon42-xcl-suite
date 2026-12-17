/* Beta Blockers: Offline - core.
 *
 * Makes Phil's Beta Blockers treatment work off x-change.life. Base gates the
 * whole feature on window.location.hostname and, when it is on, swaps the
 * img/ prefix for a censored/ media mirror that only the hosted site has.
 * This mod leaves the media alone and instead censors what is on screen at
 * runtime: a detector (BBU-10-runtime.js) finds the parts, an overlay canvas
 * (BBU-30-overlay.js) paints a censor style (BBU-20-styles.js) over them.
 *
 * This file owns the shared namespace, the player settings, and the gate
 * patch that convinces base the treatment is possible here.
 *
 * Leading semicolon is deliberate: a previous mod's file ending without one
 * would otherwise swallow this file into its expression.
 */
;(function () {
  "use strict";

  var NS = (window.XCLBB = window.XCLBB || {});
  NS.version = "1.1.0";

  /* Base game save variables. $beta_blockers_treatment is the one the shop
   * writes and the one a save carries to x-change.life; it stays the source
   * of truth. The other two are derived by base and reset by base's own media
   * resolver on every call, so they are re-asserted rather than trusted. */
  var TREATMENT = "$beta_blockers_treatment";
  var ACTIVE = "$beta_blockers_active";
  var ON = "$censorship_on";
  var POSSIBLE = "$censorship_possible";

  function hv(name) {
    try {
      return window.Harlowe && window.Harlowe.variable
        ? window.Harlowe.variable(name)
        : undefined;
    } catch (e) {
      return undefined;
    }
  }

  function sv(name, value) {
    try {
      if (window.Harlowe && window.Harlowe.variable) {
        window.Harlowe.variable(name, value);
      }
    } catch (e) {}
  }

  NS.hv = hv;
  NS.sv = sv;

  /* Model classes, in output order. Only the EXPOSED female ones are covered
   * by default; that is exactly what Phil sells. */
  NS.CLASSES = [
    "FEMALE_FACE",
    "MALE_FACE",
    "FEMALE_GENITALIA_COVERED",
    "FEMALE_GENITALIA_EXPOSED",
    "BUTTOCKS_COVERED",
    "BUTTOCKS_EXPOSED",
    "FEMALE_BREAST_COVERED",
    "FEMALE_BREAST_EXPOSED",
    "MALE_BREAST_EXPOSED",
    "ARMPITS_EXPOSED",
    "BELLY_EXPOSED",
    "MALE_GENITALIA_EXPOSED",
    "ANUS_EXPOSED",
    "FEET_COVERED",
    "FEET_EXPOSED",
    "EYE",
  ];
  NS.CENSOR_CLASSES = ["FEMALE_BREAST_EXPOSED", "FEMALE_GENITALIA_EXPOSED"];
  NS.EXEMPT_CLASS = "MALE_GENITALIA_EXPOSED";

  /* Player-facing names for the settings checklist, in the order shown. */
  NS.CLASS_LABELS = {
    FEMALE_BREAST_EXPOSED: "Breasts, bare",
    FEMALE_GENITALIA_EXPOSED: "Pussy, bare",
    BUTTOCKS_EXPOSED: "Butt, bare",
    ANUS_EXPOSED: "Anus",
    MALE_GENITALIA_EXPOSED: "Cock",
    MALE_BREAST_EXPOSED: "Male chest",
    FEMALE_BREAST_COVERED: "Breasts, covered",
    FEMALE_GENITALIA_COVERED: "Pussy, covered",
    BUTTOCKS_COVERED: "Butt, covered",
    BELLY_EXPOSED: "Belly",
    ARMPITS_EXPOSED: "Armpits",
    FEET_EXPOSED: "Feet, bare",
    FEET_COVERED: "Feet, covered",
    FEMALE_FACE: "Female face",
    MALE_FACE: "Male face",
    EYE: "Eyes",
  };

  /* ---- settings -------------------------------------------------------- */

  /* Player preferences live in localStorage, not the save: which censor
   * style you like is a preference of the person at the keyboard, and it
   * should survive a New Game the same way the audio sliders do. */
  var DEFAULTS = {
    style: "mosaic",
    block: 14, // mosaic block size, CSS pixels
    conf: 0.35, // detector confidence threshold
    cadence: 120, // ms between detections on a playing video
    pad: 8, // % grown on every side of a detected box
    color: "#e0304a", // accent for the flat styles
    classes: ["FEMALE_BREAST_EXPOSED", "FEMALE_GENITALIA_EXPOSED"], // what gets covered
    invert: false, // cover everything EXCEPT the selected parts
    uniform: true, // one style for every part; off = per-part styles below
    partStyles: {}, // class name -> style id, used when uniform is off
    exempt: true, // Phil's exception: never cover a cock
    debug: false, // draw every raw detection with its label
    customImage: "img/xclbb/custom.png",
  };

  var KEY = "xclbb_settings";
  var settings = null;

  function load() {
    var out = {};
    var k;
    for (k in DEFAULTS) out[k] = DEFAULTS[k];
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        for (k in DEFAULTS) {
          if (Object.prototype.hasOwnProperty.call(parsed, k)) out[k] = parsed[k];
        }
        // 1.0.x had a single "strict" switch instead of the checklist.
        if (parsed.strict && !Object.prototype.hasOwnProperty.call(parsed, "classes")) {
          out.classes = out.classes.concat(["BUTTOCKS_EXPOSED", "ANUS_EXPOSED"]);
        }
      }
    } catch (e) {}
    if (!Array.isArray(out.classes)) out.classes = DEFAULTS.classes.slice();
    out.classes = out.classes.filter(function (c) { return NS.CLASSES.indexOf(c) >= 0; });
    if (!out.partStyles || typeof out.partStyles !== "object") out.partStyles = {};
    return out;
  }

  NS.settings = {
    get: function () {
      if (!settings) settings = load();
      return settings;
    },
    set: function (key, value) {
      var s = NS.settings.get();
      if (!(key in DEFAULTS)) return;
      s[key] = value;
      try {
        window.localStorage.setItem(KEY, JSON.stringify(s));
      } catch (e) {}
      NS.emit("settings", { key: key, value: value });
    },
    reset: function () {
      settings = null;
      try {
        window.localStorage.removeItem(KEY);
      } catch (e) {}
      NS.emit("settings", { key: "*" });
    },
    defaults: DEFAULTS,
    /* The style a given part is painted with. Reverse mode paints one
     * region with holes, so it can only ever use the main style. */
    styleFor: function (cls) {
      var s = NS.settings.get();
      if (s.uniform || s.invert) return s.style;
      return s.partStyles[cls] || s.style;
    },
    setPartStyle: function (cls, styleId) {
      var s = NS.settings.get();
      var map = {};
      var k;
      for (k in s.partStyles) map[k] = s.partStyles[k];
      if (styleId) map[cls] = styleId;
      else delete map[cls];
      NS.settings.set("partStyles", map);
    },
    /* Flip one class in or out of the covered set. */
    toggleClass: function (cls, on) {
      var s = NS.settings.get();
      var list = s.classes.filter(function (c) { return c !== cls; });
      if (on) list.push(cls);
      NS.settings.set("classes", list);
    },
  };

  /* ---- modder entry point ---------------------------------------------- */

  /* Mod scripts run in load order, so a mod that loads before this one
   * cannot call XCLBB.styles.register at its own load time. Either mod may
   * push a function onto window.XCLBBQueue before we exist, or call
   * XCLBB.ready(fn) after; the function runs once the registries are up. */
  var readyFns = [];
  var isReady = false;
  NS.ready = function (fn) {
    if (typeof fn !== "function") return;
    if (isReady) {
      try { fn(NS); } catch (e) { console.error("[BBU] ready callback failed:", e); }
    } else readyFns.push(fn);
  };
  NS._markReady = function () {
    isReady = true;
    var queued = (window.XCLBBQueue || []).concat(readyFns);
    window.XCLBBQueue = { push: function (fn) { NS.ready(fn); } };
    readyFns = [];
    for (var i = 0; i < queued.length; i++) NS.ready(queued[i]);
  };

  /* Tiny event bus so the overlay and the settings panel can react to each
   * other without either one importing the other. */
  var listeners = {};
  NS.on = function (name, fn) {
    (listeners[name] = listeners[name] || []).push(fn);
  };
  NS.emit = function (name, payload) {
    var list = listeners[name] || [];
    for (var i = 0; i < list.length; i++) {
      try {
        list[i](payload);
      } catch (e) {
        console.error("[BBU] listener failed:", e);
      }
    }
  };

  /* ---- treatment state -------------------------------------------------- */

  function truthy(v) {
    return v === true || v === 1 || v === "true";
  }

  NS.hasTreatment = function () {
    return truthy(hv(TREATMENT));
  };

  /* Base's own resolver writes these to false on every (pic:), because its
   * hostname check fails here. The night-time "examine yourself" passage
   * reads $beta_blockers_active for the Beta Block-Her achievement, so the
   * true values have to win the race: re-assert after every media call. */
  NS.reassert = function () {
    var on = NS.hasTreatment();
    sv(POSSIBLE, true);
    if (hv(ACTIVE) !== on) sv(ACTIVE, on);
    if (hv(ON) !== on) sv(ON, on);
    return on;
  };

  /* ---- gate patch ------------------------------------------------------- */

  /* Everything base checks goes through the window.XCLMedia object at call
   * time (nanonano.js delegates to it, gameplay-menu.js delegates to it), so
   * replacing the methods on that object is enough. The resolver's own
   * closures keep using the img/ prefix, which is what we want: there is no
   * censored/ mirror to point at. */
  var patched = false;

  function patchMedia() {
    var M = window.XCLMedia;
    if (!M || patched || typeof M.toUrl !== "function") return false;
    patched = true;

    M.isOfficialHostedVersion = function () {
      return true;
    };
    M.isCensorshipPossible = function () {
      sv(POSSIBLE, true);
      return true;
    };
    M.hasBetaBlockersTreatment = function () {
      return NS.hasTreatment();
    };
    M.isBetaBlockersActive = function () {
      return NS.reassert();
    };
    M.isCensorshipOn = function () {
      return NS.reassert();
    };
    M.refreshCensorshipState = function () {
      var on = NS.reassert();
      return { possible: true, betaBlockersActive: on, on: on };
    };

    var toUrl = M.toUrl;
    M.toUrl = function () {
      var out = toUrl.apply(this, arguments);
      NS.reassert();
      return out;
    };
    var rewrite = M.rewriteHtmlSources;
    if (typeof rewrite === "function") {
      M.rewriteHtmlSources = function () {
        var out = rewrite.apply(this, arguments);
        NS.reassert();
        return out;
      };
    }

    NS.reassert();
    NS.emit("gate", { patched: true });
    return true;
  }

  /* XCLMedia is defined by a base script that loads before mod scripts, but
   * the Harlowe variable store is not ready until the story starts. Patch
   * now if possible and keep trying briefly otherwise. */
  (function tryPatch(tries) {
    if (patchMedia()) return;
    if (tries < 200) setTimeout(function () { tryPatch(tries + 1); }, 50);
    else console.warn("[BBU] window.XCLMedia never appeared; gate not patched");
  })(0);

  NS.log = function () {
    if (!NS.settings.get().debug) return;
    var args = ["[BBU]"];
    for (var i = 0; i < arguments.length; i++) args.push(arguments[i]);
    console.log.apply(console, args);
  };
})();
