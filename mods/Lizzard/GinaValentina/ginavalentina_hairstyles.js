// Written by XCL Mod Tools from the Looks tab; change her hairstyles there.
// Her own hairstyles. Presets other mods may share, and the game's older salon ones she
// keeps, are registered only if nothing has them yet. The salon offers hers through the
// [register_salon_hairstyles] passage the Looks tab writes beside this file.
(function () {
  "use strict";
  var custom = [];
  var presets = [];
  var legacy = [
    {
      "id": "bangs",
      "label": "Bangs",
      "aliases": [],
      "tags": [
        "cute",
        "face-framing"
      ],
      "colors": [],
      "asset": "bangs",
      "length": "medium",
      "effort": "medium",
      "hold": "loose",
      "face_framing": true,
      "salon_only": false,
      "axis_bias": {
        "cute": 0.35,
        "stylish": 0.18,
        "sincere": 0.08
      },
      "presentation_visible_bias": {
        "cuteness": 0.5,
        "relatability": 0.12
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You comb your fingers lightly through your bangs, checking how they frame your face.",
      "reason": "face-framing bangs"
    },
    {
      "id": "bob",
      "label": "Bob",
      "aliases": [],
      "tags": [
        "short",
        "clean"
      ],
      "colors": [],
      "asset": "bob",
      "length": "short",
      "effort": "medium",
      "hold": "loose",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "stylish": 0.28,
        "demure": 0.14,
        "sincere": 0.08
      },
      "presentation_visible_bias": {
        "style": 0.45,
        "classiness": 0.28
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You tuck the bob behind one ear, checking the clean line around your jaw.",
      "reason": "clean bob"
    },
    {
      "id": "colored waves",
      "label": "Colored Waves",
      "aliases": [],
      "tags": [
        "colored",
        "edgy",
        "playful",
        "long"
      ],
      "colors": [],
      "asset": "colored waves",
      "length": "long",
      "effort": "high",
      "hold": "loose",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "stylish": 0.42,
        "bratty": 0.2,
        "cute": 0.18
      },
      "presentation_visible_bias": {
        "cuteness": 0.5,
        "relatability": 0.12,
        "style": 0.8,
        "brattiness": 1.35,
        "classiness": 0.08
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You comb your fingers through the colored waves, watching the brighter pieces move through the style.",
      "reason": "colored waves"
    },
    {
      "id": "cornrow braid",
      "label": "Cornrow Braids",
      "aliases": [],
      "tags": [
        "braided",
        "protective",
        "structured",
        "grab-resistant"
      ],
      "colors": [],
      "asset": "cornrow braid",
      "length": "medium",
      "effort": "medium",
      "hold": "structured",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "stylish": 0.34,
        "sincere": 0.18,
        "demure": 0.12
      },
      "presentation_visible_bias": {
        "style": 0.67,
        "classiness": 0.28
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You run your fingertips along the cornrow braids, feeling the clean rows hold their pattern.",
      "reason": "cornrow braids"
    },
    {
      "id": "fancy",
      "label": "Fancy",
      "aliases": [],
      "tags": [
        "formal",
        "glam",
        "structured"
      ],
      "colors": [],
      "asset": "fancy",
      "length": "medium",
      "effort": "high",
      "hold": "structured",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "stylish": 0.55,
        "demure": 0.28
      },
      "presentation_visible_bias": {
        "sluttiness": 0.18,
        "style": 1.6199999999999999,
        "classiness": 0.91
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You adjust the fancy style with tiny touches, preserving all the parts that took work.",
      "reason": "fancy style",
      "home_skill": 6,
      "home_tools": [
        "hairbrush",
        "curling iron",
        "bobby pins",
        "hair spray"
      ],
      "home_hold": 5,
      "home_time": 35,
      "home_note": "A real event style without the stylist.",
      "home": true
    },
    {
      "id": "half updo",
      "label": "Half Updo",
      "aliases": [],
      "tags": [
        "formal",
        "soft",
        "face-framing"
      ],
      "colors": [],
      "asset": "half updo",
      "length": "medium",
      "effort": "high",
      "hold": "loose",
      "face_framing": true,
      "salon_only": false,
      "axis_bias": {
        "stylish": 0.38,
        "cute": 0.2,
        "demure": 0.2
      },
      "presentation_visible_bias": {
        "cuteness": 0.2,
        "relatability": 0.35,
        "style": 0.8,
        "classiness": 0.91
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You smooth the half updo with your fingers, checking the pinned section and the loose fall beneath it.",
      "reason": "half updo",
      "home_skill": 4,
      "home_tools": [
        "hairbrush",
        "bobby pins",
        "hair spray"
      ],
      "home_hold": 4,
      "home_time": 22,
      "home_note": "A dressier shape you can still manage at home.",
      "home": true
    },
    {
      "id": "high ponytail",
      "label": "Ponytail (High)",
      "aliases": [],
      "tags": [
        "sporty",
        "clean",
        "bimbo"
      ],
      "colors": [],
      "asset": "high ponytail",
      "length": "medium",
      "effort": "medium",
      "hold": "structured",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "stylish": 0.24,
        "cute": 0.2,
        "bratty": 0.12
      },
      "presentation_visible_bias": {
        "style": 0.67,
        "classiness": 0.28,
        "sluttiness": 0.18,
        "cuteness": 0.35
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You brush your fingers under the high ponytail, feeling the lift at the crown.",
      "reason": "high ponytail",
      "home_skill": 2,
      "home_tools": [
        "hairbrush",
        "hair ties",
        "hair spray"
      ],
      "home_hold": 3,
      "home_time": 12,
      "home_note": "Higher tension, cleaner shape.",
      "home": true
    },
    {
      "id": "long and layered",
      "label": "Long and Layered",
      "aliases": [],
      "tags": [
        "long",
        "soft",
        "polished"
      ],
      "colors": [],
      "asset": "long and layered",
      "length": "long",
      "effort": "medium",
      "hold": "loose",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "stylish": 0.34,
        "cute": 0.22,
        "demure": 0.08
      },
      "presentation_visible_bias": {
        "cuteness": 0.2,
        "relatability": 0.35,
        "style": 0.45,
        "classiness": 0.28
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You run your fingers through your long layers, checking how they fall over your shoulders.",
      "reason": "long layers"
    },
    {
      "id": "odango",
      "label": "Odango Buns",
      "aliases": [],
      "tags": [
        "cute",
        "playful",
        "bratty"
      ],
      "colors": [],
      "asset": "odango",
      "length": "medium",
      "effort": "medium",
      "hold": "structured",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "cute": 0.46,
        "bratty": 0.24,
        "stylish": 0.12
      },
      "presentation_visible_bias": {
        "cuteness": 0.5,
        "relatability": 0.12,
        "style": 0.67,
        "brattiness": 1.35,
        "classiness": -0.08
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You cup the odango buns lightly, checking that both round knots are still sitting right.",
      "reason": "odango buns",
      "home_skill": 4,
      "home_tools": [
        "hairbrush",
        "hair ties",
        "bobby pins",
        "hair spray"
      ],
      "home_hold": 4,
      "home_time": 22,
      "home_note": "Round buns that need shape and pins.",
      "home": true
    },
    {
      "id": "pigtails",
      "label": "Pigtails",
      "aliases": [],
      "tags": [
        "cute",
        "playful",
        "bimbo",
        "young"
      ],
      "colors": [],
      "asset": "pigtails",
      "length": "medium",
      "effort": "medium",
      "hold": "loose",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "cute": 0.58,
        "bratty": 0.22,
        "sincere": 0.08
      },
      "presentation_visible_bias": {
        "cuteness": 0.85,
        "relatability": 0.12,
        "sluttiness": 0.18
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You run your fingers through your pigtails, feeling the tied-off sections sway.",
      "reason": "playful pigtails",
      "home_skill": 1,
      "home_tools": [
        "hairbrush",
        "hair ties"
      ],
      "home_hold": 2,
      "home_time": 12,
      "home_note": "Cute and obvious without being technically hard.",
      "home": true
    },
    {
      "id": "pigtails and bangs",
      "label": "Pigtails and Bangs",
      "aliases": [],
      "tags": [
        "cute",
        "playful",
        "bimbo",
        "face-framing"
      ],
      "colors": [],
      "asset": "pigtails and bangs",
      "length": "medium",
      "effort": "medium",
      "hold": "loose",
      "face_framing": true,
      "salon_only": false,
      "axis_bias": {
        "cute": 0.65,
        "bratty": 0.22
      },
      "presentation_visible_bias": {
        "cuteness": 0.85,
        "relatability": 0.12,
        "sluttiness": 0.18
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You straighten your bangs, then run your fingers down your pigtails to settle the whole style.",
      "reason": "pigtails with bangs",
      "home_skill": 4,
      "home_tools": [
        "hairbrush",
        "hair ties",
        "bobby pins"
      ],
      "home_hold": 3,
      "home_time": 20,
      "home_note": "Cute, but the front has to sit right.",
      "home": true
    },
    {
      "id": "playful waves",
      "label": "Playful Waves",
      "aliases": [],
      "tags": [
        "playful",
        "cute",
        "long"
      ],
      "colors": [],
      "asset": "playful waves",
      "length": "long",
      "effort": "medium",
      "hold": "loose",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "cute": 0.34,
        "stylish": 0.2,
        "bratty": 0.08
      },
      "presentation_visible_bias": {
        "cuteness": 0.5,
        "relatability": 0.12
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You bounce your fingers through your playful waves, letting the shape spring loose.",
      "reason": "playful waves",
      "home_skill": 3,
      "home_tools": [
        "hairbrush",
        "curling iron",
        "heat protectant"
      ],
      "home_hold": 3,
      "home_time": 20,
      "home_note": "More shape and bounce than basic waves.",
      "home": true
    },
    {
      "id": "ponytail",
      "label": "Ponytail",
      "aliases": [],
      "tags": [
        "sporty",
        "clean"
      ],
      "colors": [],
      "asset": "ponytail",
      "length": "medium",
      "effort": "low",
      "hold": "structured",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "sincere": 0.26,
        "stylish": 0.12,
        "cute": 0.08
      },
      "presentation_visible_bias": {
        "style": 0.67,
        "classiness": 0.28,
        "relatability": 0.12
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You run your fingers along your ponytail, checking the tie and smoothing the tail.",
      "reason": "clean ponytail",
      "home_skill": 1,
      "home_tools": [
        "hairbrush",
        "hair ties"
      ],
      "home_hold": 3,
      "home_time": 10,
      "home_note": "Clean, fast, and hard to mess up.",
      "home": true
    },
    {
      "id": "tousled pony wave",
      "label": "Tousled Pony Wave",
      "aliases": [],
      "tags": [
        "sporty",
        "loose",
        "sexy"
      ],
      "colors": [],
      "asset": "tousled pony wave",
      "length": "medium",
      "effort": "medium",
      "hold": "loose",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "stylish": 0.3,
        "sincere": 0.16,
        "slutty": 0.12
      },
      "presentation_visible_bias": {
        "cuteness": 0.2,
        "relatability": 0.35
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You rake your fingers through the tousled pony wave, keeping the tail loose and textured.",
      "reason": "tousled pony wave",
      "home_skill": 3,
      "home_tools": [
        "hairbrush",
        "hair ties",
        "curling iron"
      ],
      "home_hold": 3,
      "home_time": 18,
      "home_note": "Ponytail plus texture.",
      "home": true
    },
    {
      "id": "updo",
      "label": "Up-do",
      "aliases": [],
      "tags": [
        "formal",
        "professional",
        "structured"
      ],
      "colors": [],
      "asset": "updo",
      "length": "medium",
      "effort": "high",
      "hold": "structured",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "demure": 0.42,
        "stylish": 0.38
      },
      "presentation_visible_bias": {
        "style": 1.02,
        "classiness": 0.91
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You skim your fingers around the updo, careful not to pull out the pinned shape.",
      "reason": "formal updo",
      "home_skill": 5,
      "home_tools": [
        "hairbrush",
        "bobby pins",
        "hair spray"
      ],
      "home_hold": 5,
      "home_time": 25,
      "home_note": "Formal enough to need steady hands.",
      "home": true
    },
    {
      "id": "volume",
      "label": "Extra Volume",
      "aliases": [],
      "tags": [
        "glam",
        "big-hair",
        "bimbo"
      ],
      "colors": [],
      "asset": "volume",
      "length": "long",
      "effort": "high",
      "hold": "loose",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "stylish": 0.45,
        "cute": 0.22,
        "slutty": 0.12
      },
      "presentation_visible_bias": {
        "sluttiness": 0.36,
        "style": 0.95,
        "cuteness": 0.35,
        "classiness": 0.16
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You lift the extra volume at the roots with your fingers, making sure the height is still there.",
      "reason": "extra volume",
      "home_skill": 5,
      "home_tools": [
        "hairbrush",
        "blow dryer",
        "hair spray"
      ],
      "home_hold": 4,
      "home_time": 25,
      "home_note": "Big hair without letting it collapse.",
      "home": true
    },
    {
      "id": "wavy",
      "label": "Wavy",
      "aliases": [],
      "tags": [
        "soft",
        "loose",
        "long"
      ],
      "colors": [],
      "asset": "wavy",
      "length": "long",
      "effort": "medium",
      "hold": "loose",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "cute": 0.2,
        "stylish": 0.28,
        "sincere": 0.12
      },
      "presentation_visible_bias": {
        "cuteness": 0.2,
        "relatability": 0.35
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You rake your fingers gently through your waves, separating them without pulling them flat.",
      "reason": "soft waves",
      "home_skill": 2,
      "home_tools": [
        "hairbrush",
        "curling iron",
        "heat protectant"
      ],
      "home_hold": 3,
      "home_time": 20,
      "home_note": "Soft waves with a little heat work.",
      "home": true
    },
    {
      "id": "curly",
      "label": "Bouncy Curls",
      "aliases": [],
      "tags": [
        "bouncy",
        "cute",
        "glam"
      ],
      "colors": [],
      "asset": "curly",
      "length": "medium",
      "effort": "medium",
      "hold": "loose",
      "face_framing": false,
      "salon_only": false,
      "axis_bias": {
        "cute": 0.32,
        "stylish": 0.26,
        "slutty": 0.08
      },
      "presentation_visible_bias": {
        "cuteness": 0.5,
        "relatability": 0.12,
        "sluttiness": 0.18,
        "style": 0.6
      },
      "presentation_tags": [],
      "diagnostics": {},
      "mirror_touch": "You pull one bouncy curl loose and let it spring back into the shape you styled.",
      "reason": "bouncy curls",
      "home_skill": 4,
      "home_tools": [
        "wide-tooth comb",
        "curling iron",
        "curl cream"
      ],
      "home_hold": 4,
      "home_time": 22,
      "home_note": "Defined curls, not just loose texture.",
      "home": true
    }
  ];
  var tries = 0;
  function register() {
    var P = window.GE && window.GE.Presentation;
    if (!P || typeof P.registerHairstyle !== "function" || typeof P.getHairstyle !== "function") {
      if (++tries < 200) setTimeout(register, 50);
      return;
    }
    custom.forEach(function (style) {
      P.registerHairstyle(style);
    });
    presets.concat(legacy).forEach(function (style) {
      if (!P.getHairstyle(style.id)) P.registerHairstyle(style);
    });
  }
  register();
})();
