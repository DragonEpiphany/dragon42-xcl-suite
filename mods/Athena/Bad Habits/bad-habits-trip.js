/* Bad Habits — psychedelic visual layer.
 *
 * Live CSS + animated SVG displacement, rather than pre-rendered variants. Three reasons:
 *   - it can MOVE. A frozen warp is not what tripping looks like; feTurbulence with an
 *     animated baseFrequency genuinely breathes.
 *   - it covers every image AND video in the game, including other mods' art, for free.
 *   - zero files. Pre-rendering scene variants would have been hundreds of images.
 *
 * The one thing it cannot do is dilate a pupil, which is a local edit at a face landmark.
 * That stays a composited portrait (img/characters/shrooms/<gender>/<id> <tier>.jpg) and
 * the two layers compose: portrait supplies the eyes, CSS supplies the world.
 *
 * The whole file is wrapped: the mod loader concatenates every mod's JS into one script, so
 * an uncaught throw at load time kills every file after it, alphabetically, across mods.
 */
(function () {
  "use strict";
  try {
    var STYLE_ID = "bad-habits-trip-style";
    var DEFS_ID = "bad-habits-trip-defs";
    var TIER_CLASSES = ["bh-trip-1", "bh-trip-2", "bh-trip-3", "bh-trip-4"];

    // Images and video, but never the UI chrome: filtering text makes it unreadable.
    var TARGET_LIST = [
      "tw-story img",
      "tw-story video",
      "#portrait img",
      "tw-hook[name='portrait'] img",
      "tw-hook[name='image'] img",
      "tw-hook[name='centerpicture'] img",
      "tw-hook[name='npcportrait'] img"
    ];
    var TARGETS = TARGET_LIST.join(", ");
    // Prefixing a comma-separated selector LIST scopes only the first selector; the rest
    // apply unconditionally, and the unscoped filter:none tail of the nomotion rule then
    // out-cascaded every tier filter on hook-contained images (i.e. nearly all of them),
    // so no trip visual ever rendered at any tier. Scope each selector individually.
    function scoped(cls) {
      return TARGET_LIST.map(function (t) { return "." + cls + " " + t; }).join(", ");
    }

    function injectDefs() {
      if (document.getElementById(DEFS_ID)) return;
      var ns = "http://www.w3.org/2000/svg";
      var svg = document.createElementNS(ns, "svg");
      svg.setAttribute("id", DEFS_ID);
      svg.setAttribute("aria-hidden", "true");
      svg.style.cssText = "position:absolute;width:0;height:0;pointer-events:none";
      // tier -> [baseFreq, octaves, displacement scale, animation seconds]
      // Tier 1 exists: a bare saturate() bump was imperceptible, and a tolerance-flattened
      // trip spends its whole arc at tier 1, so the player saw nothing at all (playtest).
      var cfg = { 1: [0.008, 2, 4, 18], 2: [0.012, 2, 7, 14], 3: [0.016, 3, 15, 10], 4: [0.022, 4, 26, 7] };
      Object.keys(cfg).forEach(function (t) {
        var c = cfg[t];
        var f = document.createElementNS(ns, "filter");
        f.setAttribute("id", "bhTripWarp" + t);
        var turb = document.createElementNS(ns, "feTurbulence");
        turb.setAttribute("type", "fractalNoise");
        turb.setAttribute("baseFrequency", c[0]);
        turb.setAttribute("numOctaves", c[1]);
        turb.setAttribute("seed", String(3 + Number(t) * 4));
        turb.setAttribute("result", "bhNoise");
        var anim = document.createElementNS(ns, "animate");
        anim.setAttribute("attributeName", "baseFrequency");
        anim.setAttribute("dur", c[3] + "s");
        anim.setAttribute("values", [c[0] * 0.82, c[0] * 1.5, c[0] * 0.82].join(";"));
        anim.setAttribute("repeatCount", "indefinite");
        turb.appendChild(anim);
        var disp = document.createElementNS(ns, "feDisplacementMap");
        disp.setAttribute("in", "SourceGraphic");
        disp.setAttribute("in2", "bhNoise");
        disp.setAttribute("scale", c[2]);
        disp.setAttribute("xChannelSelector", "R");
        disp.setAttribute("yChannelSelector", "G");
        f.appendChild(turb);
        f.appendChild(disp);
        svg.appendChild(f);
      });
      (document.body || document.documentElement).appendChild(svg);
    }

    function injectStyle() {
      if (document.getElementById(STYLE_ID)) return;
      var css = [
        "@keyframes bhTripSway{0%,100%{transform:scale(1) rotate(0deg)}50%{transform:scale(1.035) rotate(.5deg)}}",
        scoped(TIER_CLASSES[0]) +
          "{filter:url(#bhTripWarp1) hue-rotate(6deg) saturate(1.12) brightness(1.03);" +
          "animation:bhTripSway 12s ease-in-out infinite}",
        scoped(TIER_CLASSES[1]) +
          "{filter:url(#bhTripWarp2) hue-rotate(12deg) saturate(1.18) brightness(1.04);" +
          "animation:bhTripSway 9s ease-in-out infinite}",
        scoped(TIER_CLASSES[2]) +
          "{filter:url(#bhTripWarp3) hue-rotate(26deg) saturate(1.40) brightness(1.06) contrast(1.05);" +
          "animation:bhTripSway 6s ease-in-out infinite}",
        scoped(TIER_CLASSES[3]) +
          "{filter:url(#bhTripWarp4) hue-rotate(44deg) saturate(1.65) brightness(1.09) contrast(1.08);" +
          "animation:bhTripSway 4s ease-in-out infinite}",
        // Player setting, and the OS-level preference, both strip the motion but keep colour.
        scoped("bh-trip-nomotion") + "{animation:none !important;filter:none}",
        "@media (prefers-reduced-motion: reduce){" + TARGETS + "{animation:none !important}}",
        // The game's stylesheet gives content images a decorative leaf-corner radius
        // (~184px on one diagonal). On base's tall photos it reads as style; on the mod's
        // 128px square transparent item icons it clipped them into a weird circle inside
        // the buy tooltips (playtest finding). The noborder class kills the border but
        // not the radius, so square it up here, narrowly scoped to tooltip content.
        ".xcl-hint-popover-content img.noborder{border-radius:0 !important}"
      ].join("\n");
      var el = document.createElement("style");
      el.id = STYLE_ID;
      el.textContent = css;
      (document.head || document.documentElement).appendChild(el);
    }

    /* Called from the [mod_status] hook on every sidebar refresh.
     * tier   0 = sober, 1-4 = the trip arc
     * setting "Full" | "Capped at Peaking" | "Off"
     */
    function apply(tier, setting) {
      try {
        var root = document.body;
        if (!root) return;
        TIER_CLASSES.forEach(function (c) { root.classList.remove(c); });
        root.classList.remove("bh-trip-nomotion");

        // The stylesheet now also carries the tooltip-icon radius fix, which must apply
        // for SOBER players too, so it injects before the sober early-exit. The SVG
        // filter defs stay lazy: only an actual trip needs those.
        injectStyle();

        var t = Math.max(0, Math.min(4, parseInt(tier, 10) || 0));
        if (!t) return;                       // sober: no classes, no cost

        var s = String(setting || "");
        if (s.indexOf("Off") !== -1) return;  // visuals disabled entirely
        if (s.indexOf("Capped") !== -1) t = Math.min(t, 3);

        injectDefs();
        root.classList.add(TIER_CLASSES[t - 1]);
      } catch (e) {
        /* never let a cosmetic layer break a turn */
      }
    }

    window.BadHabitsTrip = { apply: apply };
  } catch (e) {
    if (window && window.console) {
      console.error("Bad Habits trip layer failed to initialise:", e);
    }
  }
})();
