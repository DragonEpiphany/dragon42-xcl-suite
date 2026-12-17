(function () {
    "use strict";

    // ═══════════════════════════════════════════════════════════════════════════
    //  LESBIANED MOD - Custom Macros
    //  Provides helper macros for the Lesbianed mod's lesbian sex mechanics,
    //  including fully engine-integrated skills for pussy eating, scissoring,
    //  and toys.
    // ═══════════════════════════════════════════════════════════════════════════

    const MAX_BOUND = 10;

    // ---------- internal helpers ----------

    function _getVar(name) {
        return Harlowe.variable("$" + name);
    }

    function _setVar(name, val) {
        return Harlowe.variable("$" + name, val);
    }

    function _clamp(v, min, max) {
        return Math.min(Math.max(v, min), max);
    }

    function toMap(obj) {
        const m = new Map();
        for (const [k, v] of Object.entries(obj)) {
            m.set(k, v);
        }
        return m;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  SKILL DEFINITIONS
    // ═══════════════════════════════════════════════════════════════════════════

    // Standard XP curve (matches blowjob, handjob, dom_sex, sub_sex, etc.)
    const XP_STANDARD = new Map([
        [0, 0], [1, 15], [2, 65], [3, 175], [4, 360],
        [5, 580], [6, 850], [7, 1150], [8, 1500], [9, 1900],
    ]);

    const LESBIANED_SKILLS = [
        {
            name: "pussy_eating",
            id: "pussy_eating_talent",
            label: "Pussy Eating",
            emoji: "👅",
            xpCurve: XP_STANDARD,
            initialLevel: 1,
            daysBeforeDecay: 14,
        },
        {
            name: "scissoring",
            id: "scissoring_talent",
            label: "Scissoring",
            emoji: "✂️",
            xpCurve: XP_STANDARD,
            initialLevel: 1,
            daysBeforeDecay: 14,
        },
        {
            name: "toys",
            id: "toys_talent",
            label: "Toys",
            emoji: "🪄",
            xpCurve: XP_STANDARD,
            initialLevel: 1,
            daysBeforeDecay: 14,
        },
    ];

    const REQUIRED_PROPS = [
        "level", "effective level", "minimum level", "maximum level",
        "maximum bound", "target", "modifiers", "days idle",
        "days before decay", "xp", "xp to level",
    ];

    // ═══════════════════════════════════════════════════════════════════════════
    //  STAT ENGINE — shared functions used by all skills
    // ═══════════════════════════════════════════════════════════════════════════

    function _ensureModifiersMap(stat) {
        let mods = stat.get("modifiers");
        if (!(mods instanceof Map)) {
            mods = toMap({});
            stat.set("modifiers", mods);
        }
        return mods;
    }

    function _recomputeEffective(stat) {
        const level = Number(stat.get("level")) || 1;
        const mods = _ensureModifiersMap(stat);
        const buff = Number(mods.get("buff")) || 0;
        const maxBound = stat.get("maximum bound") || MAX_BOUND;
        stat.set("effective level", _clamp(level + buff, 1, maxBound));
    }

    function _getStatMap(statId) {
        const stat = _getVar(statId);
        if (!(stat instanceof Map)) {
            throw new Error("Invalid stat structure for " + statId);
        }
        return stat;
    }

    function _notifyLevelChange(label, emoji, oldLevel, newLevel, reason) {
        if (oldLevel === newLevel) return;
        if (typeof window === "undefined" || !window.GE ||
            typeof window.GE.showNotification !== "function") return;

        try {
            const master = _getVar("notifications_enabled");
            if (master === false || master === "false") return;
            const skillNotifs = _getVar("skill_notifications");
            if (skillNotifs === false || skillNotifs === "false") return;
        } catch (e) { /* allow if vars don't exist */ }

        const up = newLevel > oldLevel;
        const verb = up ? "increased" : "decreased";
        const title = `Your ${label} skill ${verb} from ${oldLevel} to ${newLevel}.`;

        try {
            window.GE.showNotification(title, emoji, reason || "");
        } catch (e) {
            console.warn("[lesbianed] Notification failed:", e);
        }
    }

    function _get_stat(statId, field) {
        const stat = _getStatMap(statId);
        if (field === "effective level") {
            return stat.get("effective level") || stat.get("level") || 1;
        }
        const val = stat.get(field);
        return (val !== undefined) ? val : 0;
    }

    function _set_stat(skillDef, field, value) {
        const stat = _getStatMap(skillDef.id);
        const oldLevel = Number(stat.get("level")) || 1;

        field = String(field).trim().toLowerCase();

        if (field === "level") {
            stat.set("level", _clamp(Number(value), 1, stat.get("maximum level") || 10));
        } else if (field === "minimum level") {
            stat.set("minimum level", _clamp(Number(value), 1, 10));
        } else if (field === "maximum level") {
            stat.set("maximum level", _clamp(Number(value), 1, MAX_BOUND));
        } else {
            stat.set(field, value);
        }

        _recomputeEffective(stat);
        _setVar(skillDef.id, stat);

        const newLevel = Number(stat.get("level")) || 1;
        _notifyLevelChange(skillDef.label, skillDef.emoji, oldLevel, newLevel, "");

        return stat;
    }

    function _gain_stat(skillDef, amount, field) {
        const stat = _getStatMap(skillDef.id);
        const oldLevel = Number(stat.get("level")) || 1;

        field = String(field || "level").trim().toLowerCase();

        if (field === "xp") {
            const currentXP = Number(stat.get("xp")) || 0;
            stat.set("xp", Math.max(currentXP + amount, 0));
        } else if (field === "level") {
            const currentLevel = Number(stat.get("level")) || 1;
            const minLevel = Number(stat.get("minimum level")) || 1;
            const maxLevel = Number(stat.get("maximum level")) || 10;
            stat.set("level", _clamp(currentLevel + amount, minLevel, maxLevel));
        }

        _recomputeEffective(stat);
        _setVar(skillDef.id, stat);

        const newLevel = Number(stat.get("level")) || 1;
        _notifyLevelChange(skillDef.label, skillDef.emoji, oldLevel, newLevel, "");

        return stat;
    }

    function _clamp_xp_to_level(statId) {
        const stat = _getStatMap(statId);
        const level = Number(stat.get("level")) || 1;
        const xpToLevel = stat.get("xp to level");
        if (!(xpToLevel instanceof Map)) return;

        const xpNeeded = xpToLevel.get(level - 1) || 0;
        const xpNext = xpToLevel.get(level);

        if (Number(stat.get("xp")) < xpNeeded) stat.set("xp", xpNeeded);
        if (xpNext !== undefined && Number(stat.get("xp")) >= xpNext) stat.set("xp", xpNext - 1);

        _setVar(statId, stat);
    }

    function _clamp_level_to_xp(skillDef) {
        const stat = _getStatMap(skillDef.id);
        const xp = Number(stat.get("xp")) || 0;
        const xpToLevel = stat.get("xp to level");
        const minLevel = Number(stat.get("minimum level")) || 1;
        const maxLevel = Number(stat.get("maximum level")) || 10;
        if (!(xpToLevel instanceof Map)) return;

        const oldLevel = Number(stat.get("level")) || 1;
        let newLevel = 1;

        for (let i = 9; i >= 0; i--) {
            const threshold = xpToLevel.get(i);
            if (threshold !== undefined && xp >= threshold) {
                newLevel = i + 1;
                break;
            }
        }

        newLevel = _clamp(newLevel, minLevel, maxLevel);
        stat.set("level", newLevel);
        _recomputeEffective(stat);
        _setVar(skillDef.id, stat);

        _notifyLevelChange(skillDef.label, skillDef.emoji, oldLevel, newLevel, "");
    }

    function _initializeStat(skillDef) {
        let stat;
        try {
            stat = _getVar(skillDef.id);
        } catch (e) {
            stat = null;
        }

        if (stat instanceof Map) {
            // Existing stat — ensure all required props are present
            let changed = false;
            const defaults = {
                "level": skillDef.initialLevel,
                "effective level": 0,
                "minimum level": 1,
                "maximum level": 10,
                "maximum bound": MAX_BOUND,
                "target": 0,
                "modifiers": toMap({}),
                "days idle": 0,
                "days before decay": skillDef.daysBeforeDecay,
                "xp": 0,
                "xp to level": skillDef.xpCurve,
            };

            REQUIRED_PROPS.forEach(function (p) {
                if (!stat.has(p)) {
                    stat.set(p, defaults[p]);
                    changed = true;
                }
            });

            if ((stat.get("maximum bound") || MAX_BOUND) !== MAX_BOUND) {
                stat.set("maximum bound", MAX_BOUND);
                changed = true;
            }

            _ensureModifiersMap(stat);

            if (stat.get("xp to level") !== skillDef.xpCurve) {
                stat.set("xp to level", skillDef.xpCurve);
                changed = true;
            }

            const level = stat.get("level");
            if (level < 1 || level > 10) {
                stat.set("level", _clamp(level, 1, 10));
                changed = true;
            }

            _recomputeEffective(stat);
            if (changed) _setVar(skillDef.id, stat);
        } else {
            // Create fresh
            const newStat = toMap({
                "level": skillDef.initialLevel,
                "effective level": skillDef.initialLevel,
                "minimum level": 1,
                "maximum level": 10,
                "maximum bound": MAX_BOUND,
                "target": 0,
                "modifiers": toMap({}),
                "days idle": 0,
                "days before decay": skillDef.daysBeforeDecay,
                "xp": 0,
                "xp to level": skillDef.xpCurve,
            });
            _setVar(skillDef.id, newStat);
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  0.25 BASE INTEGRATION — register our skills with the base stat system.
    //  0.25 refactored stats behind window.GE.stats: (gainxp:), the XP-gain widget,
    //  and the $skill_check → skill aliases all read a central registry, and a skill
    //  MUST be registered there or (gainxp:) throws (which was cascading into the
    //  "quicktime initialize" infinite loop). GE.stats.register() plugs a skill into
    //  statsMapping + SKILL_CHECK_ALIASES + the get_/set_/gain_/clamp_/initialize_
    //  macros + var init — exactly what our copied 0.23.5 engine did by hand. So on
    //  0.25+ we register through the base API; on older bases we fall back to the
    //  hand-rolled factory below.
    // ═══════════════════════════════════════════════════════════════════════════
    var _statsApi = (window.GE && window.GE.stats) || null;
    var _useBaseStats = !!(_statsApi &&
        typeof _statsApi.register === "function" &&
        typeof _statsApi.registerXpCurve === "function");

    if (_useBaseStats) {
        try { _statsApi.registerXpCurve("lesbianed_standard", XP_STANDARD); }
        catch (e) { console.warn("[Lesbianed Macros] registerXpCurve failed:", e); }
        // The $skill_check labels the minigames feed to (gainxp:) / the skill-check
        // passages (with spaces), mapped to the canonical skill name.
        var _LESBIANED_ALIASES = {
            pussy_eating: ["pussy eating"],
            scissoring: ["scissoring"],
            toys: ["toys"]
        };
        LESBIANED_SKILLS.forEach(function (s) {
            try {
                _statsApi.register({
                    name: s.name,
                    id: s.id,
                    xpCurve: "lesbianed_standard",
                    initialLevel: s.initialLevel,
                    daysBeforeDecay: s.daysBeforeDecay,
                    emoji: s.emoji,
                    label: s.label,
                    aliases: (_LESBIANED_ALIASES[s.name] || []).concat([s.label])
                });
            } catch (e) {
                console.warn("[Lesbianed Macros] GE.stats.register failed for " + s.name + ":", e);
            }
        });
    }

    // Tells the gain-xp [around] whether the base stat system already awards our
    // skills (0.25+), so it doesn't also award them a second time.
    Harlowe.macro("lesbianed_base_stats", function () { return _useBaseStats; });

    // ═══════════════════════════════════════════════════════════════════════════
    //  MACRO FACTORY (fallback, ≤0.23.5) — generates get_/set_/gain_/clamp_/
    //  initialize_ for each skill. Skipped on 0.25+ where the base provides them.
    // ═══════════════════════════════════════════════════════════════════════════

    if (!_useBaseStats) LESBIANED_SKILLS.forEach(function (skillDef) {
        var name = skillDef.name;
        var id = skillDef.id;

        // (get_<name>:) -> effective level
        // (get_<name>:"field") -> value
        Harlowe.macro("get_" + name, function (field) {
            try {
                var f = (typeof field === "string") ? field : "effective level";
                return _get_stat(id, f);
            } catch (e) {
                console.warn("(get_" + name + ":) error:", e);
                return 0;
            }
        });

        // (set_<name>: value) -> sets level
        // (set_<name>: "field", value) -> sets field
        // (set_<name>: value, "field") -> alt order
        Harlowe.macro("set_" + name, function (arg1, arg2) {
            try {
                var field, value;
                if (typeof arg1 === "number" && (typeof arg2 === "string" || arg2 === undefined)) {
                    value = arg1;
                    field = arg2 || "level";
                } else if (typeof arg1 === "string" && typeof arg2 !== "undefined") {
                    field = arg1;
                    value = arg2;
                } else {
                    throw new Error("Invalid arguments for (set_" + name + ":)");
                }
                _set_stat(skillDef, field, value);
            } catch (e) {
                console.warn("(set_" + name + ":) error:", e);
            }
        });

        // (gain_<name>: amount) -> gain level
        // (gain_<name>: amount, "xp") -> gain XP
        // (gain_<name>: 0) -> recalculate/clamp
        Harlowe.macro("gain_" + name, function (arg1, arg2) {
            try {
                var amount, field;
                if (typeof arg1 === "number" && (typeof arg2 === "string" || arg2 === undefined)) {
                    amount = arg1;
                    field = arg2 || "level";
                } else if (typeof arg1 === "string" && typeof arg2 === "number") {
                    field = arg1;
                    amount = arg2;
                } else {
                    throw new Error("Invalid arguments for (gain_" + name + ":)");
                }
                _gain_stat(skillDef, amount, field);
            } catch (e) {
                console.warn("(gain_" + name + ":) error:", e);
            }
        });

        // (clamp_<name>_xp_to_level:)
        Harlowe.macro("clamp_" + name + "_xp_to_level", function () {
            try {
                _clamp_xp_to_level(id);
            } catch (e) {
                console.warn("(clamp_" + name + "_xp_to_level:) error:", e);
            }
        });

        // (clamp_<name>_level_to_xp:)
        Harlowe.macro("clamp_" + name + "_level_to_xp", function () {
            try {
                _clamp_level_to_xp(skillDef);
            } catch (e) {
                console.warn("(clamp_" + name + "_level_to_xp:) error:", e);
            }
        });

        // (initialize_<name>:)
        Harlowe.macro("initialize_" + name, function () {
            try {
                _initializeStat(skillDef);
            } catch (e) {
                console.warn("(initialize_" + name + ":) error:", e);
            }
        });
    });

    // (initialize_lesbianed_skills:) -> initializes ALL lesbianed skills at once.
    // On 0.25+ the base owns init (register() seeds the vars and the base's stat
    // init re-seeds on new game/load); ensure them if the base exposes ensure().
    Harlowe.macro("initialize_lesbianed_skills", function () {
        LESBIANED_SKILLS.forEach(function (skillDef) {
            try {
                if (_useBaseStats) {
                    if (typeof _statsApi.ensure === "function") { _statsApi.ensure(skillDef.name); }
                } else {
                    _initializeStat(skillDef);
                }
            } catch (e) {
                console.warn("(initialize_lesbianed_skills:) error initializing " + skillDef.name + ":", e);
            }
        });
    });

    // ═══════════════════════════════════════════════════════════════════════════
    //  CONVENIENCE MACROS
    // ═══════════════════════════════════════════════════════════════════════════

    // (is_lesbianed:) -> true/false
    Harlowe.macro("is_lesbianed", function () {
        try {
            var npc = _getVar("npc");
            if (!(npc instanceof Map)) return false;
            var tags = npc.get("tags");
            if (!Array.isArray(tags)) return false;
            // LESBIANED never handles coworkers — they fall through to the base game,
            // so every coworker/office branch inside this mod is unreachable.
            if (tags.includes("coworker")) return false;
            return tags.includes("lesbianed");
        } catch (e) {
            return false;
        }
    });

    // (is_fingering:) -> true/false
    Harlowe.macro("is_fingering", function () {
        try {
            return _getVar("lesbianed_sex_mode") === "fingering";
        } catch (e) {
            return false;
        }
    });

    // (is_scissoring:) -> true/false
    Harlowe.macro("is_scissoring", function () {
        try {
            return _getVar("lesbianed_sex_mode") === "scissoring";
        } catch (e) {
            return false;
        }
    });

    // (npc_is: "tag") -> true/false
    Harlowe.macro("npc_is", function (tag) {
        try {
            var npc = _getVar("npc");
            if (!(npc instanceof Map)) return false;
            var tags = npc.get("tags");
            return Array.isArray(tags) && tags.includes(tag);
        } catch (e) {
            return false;
        }
    });

    // (lesbianed_cum_limit:) -> number
    Harlowe.macro("lesbianed_cum_limit", function () {
        try {
            var setting = _getVar("lesbianedCumLimit");
            if (typeof setting === "string") {
                var match = setting.match(/(\d+)/);
                if (match) return Number(match[1]);
            }
            return 2;
        } catch (e) {
            return 2;
        }
    });

    // (findfemalefuckbuddies:) -> array of NPC IDs for female fuckbuddies
    Harlowe.macro("findfemalefuckbuddies", function () {
        try {
            var lesbianed = _getVar("lesbianed");
            if (!(lesbianed instanceof Map)) return [];

            var fbs = lesbianed.get("fuck buddies");
            if (!Array.isArray(fbs) || fbs.length === 0) return [];

            // Check BOTH registries. The offer persists her with "save npc male", but that
            // is (npc_persist:$npc) with no kind, and the service layer infers the kind from
            // the record - a generated lesbianed girl carries gender:"female", so she lands
            // in $npcs, never $npcs_men. Checking only $npcs_men therefore returned an empty
            // list forever: she was recorded in $lesbianed's "fuck buddies" but never showed
            // up in "Invite girl over", and the 1-in-7 evening call could never fire because
            // its gate reads this same list. Verified in-engine on a fresh generated girl.
            // The list itself is authoritative (only girls the player accepted an offer from
            // are in it), so accepting either store cannot pull in unrelated NPCs, and saves
            // that already have girls sitting in $npcs start working immediately.
            var npcs_men, npcs_all;
            try { npcs_men = _getVar("npcs_men"); } catch (e) { npcs_men = null; }
            try { npcs_all = _getVar("npcs"); } catch (e) { npcs_all = null; }

            var out = [];
            for (var i = 0; i < fbs.length; i++) {
                var npcId = String(fbs[i]).trim();
                if (!npcId) continue;

                // Verify the NPC still exists in either registry
                if ((npcs_men instanceof Map && npcs_men.has(npcId)) ||
                    (npcs_all instanceof Map && npcs_all.has(npcId))) {
                    out.push("npc " + npcId);
                }
            }
            return out;
        } catch (e) {
            console.warn("(findfemalefuckbuddies:) error:", e);
            return [];
        }
    });

    // (strip_lesbian_positions: array) -> the array with any lesbian-tagged position
    // datamaps removed. LESBIANED registers its positions into the SHARED position database
    // sharing the "active sex" skill, so the base game pulls them into non-lesbian scenes
    // (e.g. a male partner's passive inventory). Used by the "npc position inventory [around]"
    // hook to keep lesbian positions out of straight/male-partner bedroom scenes.
    Harlowe.macro("strip_lesbian_positions", function (arr) {
        try {
            if (!Array.isArray(arr)) return arr;
            return arr.filter(function (p) {
                if (!(p instanceof Map)) return true;
                var tags = p.get("tags");
                return !(Array.isArray(tags) && tags.indexOf("lesbian") >= 0);
            });
        } catch (e) {
            console.warn("(strip_lesbian_positions:) error:", e);
            return arr;
        }
    });

    // ═══════════════════════════════════════════════════════════════════════════
    //  MEDIA SYSTEM — Race-combo-aware video path resolution (Tier 1: Generic)
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * PC skin tone lookup table.
     * Maps PC character ID → skin category character.
     *   "l" = light (white, latina, redhead)
     *   "d" = dark  (black)
     *   "a" = asian
     * Modded/unknown PCs default to "l".
     */
    var PC_SKIN_MAP = {
        alina:   "l",
        cassidy: "l",
        ella:    "l",
        jia:     "l",
        lana:    "l",
        liya:    "l",
        mia:     "l",
        jade:    "a",
        rae:     "a",
        scarlit: "d",
    };

    /**
     * NPC race string → skin category character.
     *   "white"  → "l"
     *   "latin"  → "l"
     *   "black"  → "d"
     *   "asian"  → "a"
     */
    var NPC_SKIN_MAP = {
        white: "l",
        latin: "l",
        black: "d",
        asian: "a",
    };

    function lesbianed_pc_skin(pcId) {
        if (PC_SKIN_MAP[pcId]) return PC_SKIN_MAP[pcId];
        // Modded playable character: derive the skin bucket from her race stat
        // instead of hard-defaulting to light, so generic media still matches.
        try {
            var character = _getVar("character");
            if (character instanceof Map) {
                var race = character.get("race");
                if (race && NPC_SKIN_MAP[race]) return NPC_SKIN_MAP[race];
            }
        } catch (e) { /* fall through to default */ }
        return "l";
    }

    function lesbianed_npc_skin(npcRace) {
        return NPC_SKIN_MAP[npcRace] || "l";
    }

    /**
     * Returns the 2-character race combo string (e.g. "ll", "al", "dl")
     * for the current $character (PC) and $npc.
     *
     * Combos are UNORDERED (decision 2026-08-08, media deep cut): the pair is
     * sorted alphabetically, so a light PC with an asian NPC and an asian PC
     * with a light NPC both resolve to "al" and share one clip pool. The six
     * combos are: aa, ad, al, dd, dl, ll. The old "reversed" direction argument
     * is still accepted for call-site compatibility but no longer changes the
     * result.
     */
    function _getRaceCombo(reversed) {
        var pcId = "";
        var npcRace = "white";
        try {
            var character = _getVar("character");
            if (character instanceof Map) pcId = character.get("id") || "";
        } catch (e) { /* use default */ }
        try {
            var npc = _getVar("npc");
            if (npc instanceof Map) npcRace = npc.get("race") || "white";
        } catch (e) { /* use default */ }
        var pcSkin = lesbianed_pc_skin(pcId);
        var npcSkin = lesbianed_npc_skin(npcRace);
        return (pcSkin <= npcSkin) ? (pcSkin + npcSkin) : (npcSkin + pcSkin);
    }

    // (lesbianed_race_combo:) → "al" (sorted pair; "reversed" accepted, ignored)
    Harlowe.macro("lesbianed_race_combo", function (direction) {
        return _getRaceCombo(direction === "reversed");
    });

    // --- Video slug registry ---
    // Maps position ID → video slug string (e.g. "scissoring/basic")
    window.GE = window.GE || {};
    window.GE.lesbianed_video_slugs = window.GE.lesbianed_video_slugs || new Map();

    /**
     * Register a video slug for a position.
     * Called from lesbianed-positions.js after position creation.
     */
    window.GE.registerLesbianedVideoSlug = function (positionId, slug) {
        window.GE.lesbianed_video_slugs.set(positionId, slug);
    };

    // --- Flirt tracking (bar girls) ---
    // Successful pickup lines per girl id, stored in $lesbianed's "flirted".
    // Nested value MUST be a real Map: a plain object would make Harlowe's
    // `is a datamap` checks fail on it. Datamaps come back by reference, so
    // mutating in place updates the story variable.
    function _lesbianedFlirtMap(create) {
        var lz = _getVar("lesbianed");
        if (!(lz instanceof Map)) return null;
        var f = lz.get("flirted");
        if (!(f instanceof Map)) {
            if (!create) return null;
            f = new Map();
            lz.set("flirted", f);
        }
        return f;
    }

    function _lesbianedCurrentNpcId() {
        var npc = _getVar("npc");
        return (npc instanceof Map) ? (npc.get("id") || "") : "";
    }

    // (lesbianed_flirt_count:) → how many pickup lines have landed on this girl
    Harlowe.macro("lesbianed_flirt_count", function () {
        try {
            var id = _lesbianedCurrentNpcId();
            var f = _lesbianedFlirtMap(false);
            if (!f || !id) return 0;
            var n = f.get(id);
            return (typeof n === "number" && isFinite(n)) ? n : 0;
        } catch (e) {
            return 0;
        }
    });

    // (lesbianed_flirt_record:) → count one landed pickup line for this girl
    Harlowe.macro("lesbianed_flirt_record", function () {
        try {
            var id = _lesbianedCurrentNpcId();
            var f = _lesbianedFlirtMap(true);
            if (f && id) {
                var n = f.get(id);
                f.set(id, ((typeof n === "number" && isFinite(n)) ? n : 0) + 1);
            }
        } catch (e) {
            console.log("[Lesbianed Macros] flirt record failed:", e);
        }
        return "";
    });

    // (lesbianed_ensure_positions:) — make sure the current player character has the
    // lesbian position set registered. The ten core characters are registered at load
    // by lesbianed-positions.js; a modded playable character gets them here, lazily,
    // the first time a lesbianed bedroom scene initializes. No-op when already done.
    Harlowe.macro("lesbianed_ensure_positions", function () {
        try {
            var character = _getVar("character");
            var id = (character instanceof Map) ? (character.get("id") || "") : "";
            if (id && window.GE && typeof window.GE.registerLesbianedPositionsFor === "function") {
                window.GE.registerLesbianedPositionsFor(id);
            }
        } catch (e) {
            console.log("[Lesbianed Macros] ensure positions failed:", e);
        }
        return "";
    });

    // (lesbianed_position_slug: positionId) → slug string or "none"
    Harlowe.macro("lesbianed_position_slug", function (positionId) {
        if (!positionId) return "none";
        var slug = window.GE.lesbianed_video_slugs.get(positionId);
        return slug || "none";
    });

    /**
     * (lesbianed_video: path, variantCount)
     * Resolves a Tier 1 generic video path.
     * Returns: "scenes/lesbianed/generic/{path}/{combo}/{random 1-N}.mp4"
     *
     * Example: (lesbianed_video: "sex/fingering", 4)
     *   → "scenes/lesbianed/generic/sex/fingering/ll/3.mp4"
     */
    Harlowe.macro("lesbianed_video", function (path, variantCount) {
        var combo = _getRaceCombo();
        var count = (typeof variantCount === "number" && variantCount > 0) ? variantCount : 2;
        var variant = Math.floor(Math.random() * count) + 1;
        return "scenes/lesbianed/generic/" + path + "/" + combo + "/" + variant + ".mp4";
    });

    /**
     * (lesbianed_image: path, variantCount)
     * Same as lesbianed_video but returns .jpg
     */
    Harlowe.macro("lesbianed_image", function (path, variantCount) {
        var combo = _getRaceCombo();
        var count = (typeof variantCount === "number" && variantCount > 0) ? variantCount : 2;
        var variant = Math.floor(Math.random() * count) + 1;
        return "scenes/lesbianed/generic/" + path + "/" + combo + "/" + variant + ".jpg";
    });

    console.log("[Lesbianed Macros] Loaded — " + LESBIANED_SKILLS.length + " skills registered: " +
        LESBIANED_SKILLS.map(function (s) { return s.label; }).join(", ") + ". Media system ready.");
})();
