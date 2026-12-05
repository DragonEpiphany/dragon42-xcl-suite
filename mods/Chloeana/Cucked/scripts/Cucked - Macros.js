/*
 * Cucked - mod macros. Value macros for use inside conditions, which twee cannot
 * define. registerMacroOnce is idempotent; a second registration of the same
 * name throws and takes down every mod loaded after.
 *
 * A passage that fires a tag can never move here: a JS macro cannot fire one.
 */
(function () {
  "use strict";

  if (!window.GE || typeof window.GE.registerMacroOnce !== "function") return;

  // Accepts true, "true", and "TRUE"; rejects false, "false", 0, "" and
  // undefined. XCage writes the string, this mod writes the boolean.
  function truthy(value) {
    return value === true || String(value).toLowerCase() === "true";
  }

  function asMap(value) {
    return value instanceof Map ? value : null;
  }

  function str(value) {
    return value === undefined || value === null ? "" : String(value).trim();
  }

  function lower(value) {
    return str(value).toLowerCase();
  }

  // The optional person argument every macro here takes, resolved the way base's
  // (is_male:) resolves its own. An unmatched id returns a synthetic one-key map
  // and not null: the player's own id after an X-Change ships art but is not
  // necessarily loaded in $npcs.
  function resolveNpc(target) {
    if (target instanceof Map) return target;

    const name = str(target);
    if (name === "") return null;

    if (name.toLowerCase() === "npc") return asMap(Harlowe.variable("$npc"));
    if (name.toLowerCase() === "npc2") return asMap(Harlowe.variable("$npc2"));

    // $npcs first: these questions are asked about the girls far more often,
    // and an id in both rosters is a base-game bug, not something to resolve
    // here.
    const rosters = ["$npcs", "$npcs_men"];
    for (const roster of rosters) {
      const all = asMap(Harlowe.variable(roster));
      if (all && all.has(name)) return asMap(all.get(name));
    }
    return new Map([["id", name]]);
  }

  // Ids are authored by hand in a dozen mods - "Jewelz Blu" as often as "leah" -
  // so they are compared folded. Two entries differing only in case is a
  // registration bug and matching either of them is the kinder failure.
  function idOf(npc) {
    return npc ? lower(npc.get("id")) : "";
  }

  // (is_caged:) - is the player caged, whoever put it there. Two fields on
  // $character: "xcaged" is Get Caged: Redux's, "caged" is ours. That mod
  // initializes its field to the BOOLEAN false and compares it to the STRING
  // "true", so both types have to be accepted from both fields.
  function isCaged(character) {
    if (!character) return false;
    return truthy(character.get("caged")) || truthy(character.get("xcaged"));
  }

  window.GE.registerMacroOnce("is_caged", function () {
    return isCaged(asMap(Harlowe.variable("$character")));
  });

  // (cucked_own_cage:) - our cage, not theirs, for the blocks in
  // Compat-Reveals.twee. Testing (is_caged:) there would take every X-Caged
  // player's scene away from Get Caged: Redux and replace its writing with ours.
  window.GE.registerMacroOnce("cucked_own_cage", function () {
    const character = asMap(Harlowe.variable("$character"));
    if (!character) return false;
    return truthy(character.get("caged")) && !truthy(character.get("xcaged"));
  });

  // Clips.js needs these answers and cannot call a Harlowe macro from a script.
  // NOT a public API - another mod should call the macros.
  // Read at CALL time only: scripts load in filename order and Clips sorts
  // before Macros, so this does not exist yet while that file is parsed.
  window.CuckedInternal = {
    asMap: asMap,
    // Late-bound on purpose: cuckBull is defined further down this file, and
    // Clips.js reads this namespace at call time rather than at load time.
    cuckBull: function () {
      return cuckBullId();
    },
    idOf: idOf,
    isCaged: isCaged,
    lower: lower,
    resolveNpc: resolveNpc,
    str: str,
    truthy: truthy,
  };

  // (can_unlock:) / (can_unlock:"npc") - could that person take the cage off? The
  // argument is WHO IS TRYING; omitted means the player, per base's convention.
  // False collapses three reasons: somebody else holds the key, no working key is
  // left, or it is an X-Cage. Callers needing to know which read "cage key" and
  // "cage keyholder" directly. An uncaged player returns true.
  // No working key exists. Nobody opens it, whoever they are.
  const DEAD_KEY = new Set(["broken", "lost", "gone"]);

  window.GE.registerMacroOnce("can_unlock", function (who) {
    const character = asMap(Harlowe.variable("$character"));
    if (!character) return true;
    if (!isCaged(character)) return true;

    // Nanites, not a lock. Nobody has a key because there is no keyhole.
    if (truthy(character.get("xcaged"))) return false;

    const key = lower(character.get("cage key"));
    if (DEAD_KEY.has(key)) return false;

    // The player, asking about himself. "hers" is the whole point of the state:
    // she kept it, so he cannot.
    if (who === undefined || who === null || str(who) === "") {
      return key !== "hers";
    }

    // Somebody else, asking whether they can open it. Identity has to match the
    // keyholder, and a key that turns has to exist - which DEAD_KEY settled
    // above.
    const npc = resolveNpc(who);
    if (!npc) return false;
    return idOf(npc) !== "" && idOf(npc) === lower(character.get("cage keyholder"));
  });

  // (cage_vibe:) - what is buzzing: "cage", "eggs" or "". An X-Cage has no motor,
  // so she tapes eggs to that one. "" is a cage nobody set up for watching.
  window.GE.registerMacroOnce("cage_vibe", function () {
    const character = asMap(Harlowe.variable("$character"));
    return character ? lower(character.get("cage vibe")) : "";
  });


  // (cuck_stage:) - the highest rung a man has reached with her. Omit the man
  // and it answers about both, which is what every caller here means.
  // NOT $dredd_stage, which is the next rung up for his CURRENT target only.
  // An empty rung array means he achieved nothing, not that he finished.
  const RUNGS = ["beaten", "conquering", "fucking", "dating", "seducing"];

  // Highest rung one man has reached with her, or "none". Split out so
  // (cuck_man:) can ask about both without a second copy of the lookup.
  function stageOfMan(id, man) {
    const plans = asMap(Harlowe.variable(man === "bruce" ? "$bruce" : "$dredd"));
    if (!plans) return "none";

    // Keyed by her bare id, beside his other business - "target", "progress".
    let rungs = null;
    for (const [key, value] of plans.entries()) {
      if (typeof key === "string" && key.toLowerCase() === id) {
        rungs = value;
        break;
      }
    }
    if (!Array.isArray(rungs)) return "none";

    const reached = rungs.map(lower);
    for (const rung of RUNGS) {
      if (reached.includes(rung)) return rung;
    }
    return "none";
  }

  // Lower is further along; "none" sorts last. RUNGS is already highest-first.
  function rungRank(stage) {
    const at = RUNGS.indexOf(lower(stage));
    return at === -1 ? RUNGS.length : at;
  }

  window.GE.registerMacroOnce("cuck_stage", function (who, man) {
    const npc = resolveNpc(who === undefined || who === null || str(who) === "" ? "npc" : who);
    const id = idOf(npc);
    if (id === "") return "none";

    // Omitted means whoever has gotten furthest, across both men.
    if (str(man) !== "") return stageOfMan(id, lower(man));

    let best = "none";
    for (const candidate of CUCK_MEN) {
      const stage = stageOfMan(id, candidate);
      if (rungRank(stage) < rungRank(best)) best = stage;
    }
    return best;
  });

  // (is_mistress:) - is she the player's mistress. THERE IS ONLY EVER ONE, and
  // reading the global rather than an event on her record is what enforces it:
  // an event is per-girl, so nothing would stop two of them carrying it.
  window.GE.registerMacroOnce("is_mistress", function (who) {
    const held = lower(Harlowe.variable("$cucked_mistress"));
    if (held === "") return false;

    const npc = resolveNpc(
      who === undefined || who === null || str(who) === "" ? "npc" : who,
    );
    return idOf(npc) === held;
  });

  // (cucked_address:) - what the PLAYER calls her. Not $her_name, which is also
  // the man's dialogue, and he does not call her Mistress. Her record is never
  // renamed: it would follow her into every base system that prints a name.
  // The fallback is base's own - an unintroduced girl is "the redhead".
  window.GE.registerMacroOnce("cucked_address", function (who) {
    const target =
      who === undefined || who === null || str(who) === "" ? "npc" : who;
    const npc = resolveNpc(target);
    if (!npc) return "";

    const held = lower(Harlowe.variable("$cucked_mistress"));
    if (held !== "" && idOf(npc) === held) return "Mistress";

    const unfamiliar = str(npc.get("unfamiliar name"));
    const events = npc.get("events");
    const introduced = Array.isArray(events)
      ? events.some((entry) => lower(entry) === "name")
      : false;
    if (unfamiliar !== "" && !introduced) return "the " + unfamiliar.toLowerCase();

    return str(npc.get("name"));
  });

  // (cuck_affection:) - how willing she is tonight, chosen once at the start.
  // Stored in $time_events, which `advance time` clears, so it lasts exactly one
  // evening. $scene cannot hold it either: two passages here rebuild $scene
  // mid-evening.
  const AFFECTION_PREFIX = "cucked affection ";
  const AFFECTION_LEVELS = ["low", "medium", "high"];
  const AFFECTION_DEFAULT = "medium";

  function affectionTokens() {
    return AFFECTION_LEVELS.map((level) => AFFECTION_PREFIX + level);
  }

  // Named rather than inline because (cucked_watch_target:) needs the same read,
  // and a second copy of this scan would be free to drift from it.
  function currentAffection() {
    const events = Harlowe.variable("$time_events");
    if (!Array.isArray(events)) return AFFECTION_DEFAULT;

    // Last one written wins, so scan from the end.
    for (let i = events.length - 1; i >= 0; i--) {
      const token = lower(events[i]);
      if (token.indexOf(AFFECTION_PREFIX) !== 0) continue;
      const level = token.slice(AFFECTION_PREFIX.length);
      if (AFFECTION_LEVELS.includes(level)) return level;
    }

    // Load-bearing, not defensive: several routes into the finale never set it.
    return AFFECTION_DEFAULT;
  }

  window.GE.registerMacroOnce("cuck_affection", currentAffection);

  window.GE.registerMacroOnce("cuck_affection_set", function (level) {
    const wanted = lower(level);
    if (!AFFECTION_LEVELS.includes(wanted)) return "";

    const events = Harlowe.variable("$time_events");
    const kept = (Array.isArray(events) ? events : []).filter(
      (entry) => !affectionTokens().includes(lower(entry)),
    );
    kept.push(AFFECTION_PREFIX + wanted);
    Harlowe.variable("$time_events", kept);
    return "";
  });

  // (cuck_man:) - WHICH MAN she cheats with. The one place that decides;
  // everything downstream follows it. Six tiers, most specific first: debug
  // override, registry entry, "only bbc"/"no bbc" trait, who is working her now,
  // who has gotten furthest, a per-girl flip. A trait beats a pursuer on purpose - a
  // trait is a fact about her, a target is a fact about his week. The flip is
  // derived from her id and not rolled, or she would have Dredd on the phone and
  // Bruce at her door.
  const CUCK_MEN = ["dredd", "bruce"];

  function cuckRegistryMan(id) {
    const registry = Harlowe.variable("$cucked_registry");
    if (!Array.isArray(registry)) return "";
    for (const entry of registry) {
      if (!(entry instanceof Map) || lower(entry.get("id")) !== id) continue;
      const man = lower(entry.get("man"));
      return CUCK_MEN.includes(man) ? man : "";
    }
    return "";
  }

  // Whichever man holds her as his target, or "" for neither or both.
  function cuckPursuerOf(id) {
    const hits = CUCK_MEN.filter(function (man) {
      const plans = asMap(Harlowe.variable(man === "bruce" ? "$bruce" : "$dredd"));
      return plans ? lower(plans.get("target")) === id : false;
    });
    return hits.length === 1 ? hits[0] : "";
  }

  function cuckCoinFlip(id) {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
    }
    return CUCK_MEN[hash % 2];
  }

  // The one man her registry entry or her trait allows, or "" for either.
  function cuckOnlyMan(npc) {
    const declared = cuckRegistryMan(idOf(npc));
    if (declared !== "") return declared;

    const traits = npc.get("traits");
    const hasTrait = function (wanted) {
      return Array.isArray(traits) && traits.some((t) => lower(t) === wanted);
    };
    const onlyBBC = hasTrait("only bbc");
    const noBBC = hasTrait("no bbc");
    if (onlyBBC && !noBBC) return "dredd";
    if (noBBC && !onlyBBC) return "bruce";
    return "";
  }

  // A man on an X-Change pill: base's "pill taken" is "none" while he is himself.
  // $dredd carries the same key once Dredding Intimacy gives him one.
  function alphaIsFemale(man) {
    const plans = asMap(Harlowe.variable(man === "bruce" ? "$bruce" : "$dredd"));
    if (!plans) return false;
    const pill = lower(plans.get("pill taken"));
    return pill !== "" && pill !== "none";
  }

  function cuckWantedOf(npc) {
    // The test hook. Traits are the other way to force a man, but both carry
    // progress-rate weight, so forcing that way changes what is being measured.
    const forced = lower(Harlowe.variable("$cucked_force_man"));
    if (CUCK_MEN.includes(forced)) return forced;

    const id = idOf(npc);
    // No girl resolved, and every caller is mid-scene. Dredd has prose for
    // every beat, so he is the safe fallback.
    if (id === "") return "dredd";

    const only = cuckOnlyMan(npc);
    if (only !== "") return only;

    const pursuer = cuckPursuerOf(id);
    if (pursuer !== "") return pursuer;

    // History outranks the hash: the tier above only knows who is working her this
    // week.
    const ranked = CUCK_MEN
      .map(function (man) { return { man: man, rank: rungRank(stageOfMan(id, man)) }; })
      .sort(function (a, b) { return a.rank - b.rank; });
    // A tie, or two men who never touched her, falls through to the flip.
    if (ranked.length > 1 && ranked[0].rank < ranked[1].rank && ranked[0].rank < RUNGS.length) {
      return ranked[0].man;
    }

    return cuckCoinFlip(id);
  }

  // "" when the man she wants is himself, "swap" when the other man stands in,
  // "none" when neither is available to her tonight.
  function cuckAlphaStatus(npc) {
    const wanted = cuckWantedOf(npc);
    if (!alphaIsFemale(wanted)) return "";
    if (npc && cuckOnlyMan(npc) !== "") return "none";
    const other = CUCK_MEN.find((man) => man !== wanted && !alphaIsFemale(man));
    return other ? "swap" : "none";
  }

  // On "none" this still answers the man she wanted, so no caller breaks; the
  // scenes end the evening on (cuck_alpha_status:) before he is ever loaded.
  function cuckManOf(npc) {
    const wanted = cuckWantedOf(npc);
    if (cuckAlphaStatus(npc) !== "swap") return wanted;
    return CUCK_MEN.find((man) => man !== wanted);
  }

  function npcArg(who) {
    return resolveNpc(
      who === undefined || who === null || str(who) === "" ? "npc" : who,
    );
  }

  window.GE.registerMacroOnce("cuck_man", function (who) {
    return cuckManOf(npcArg(who));
  });

  // Omitted, these ask about her, in whichever slot the scene put her.
  function herArg(who) {
    if (!(who === undefined || who === null || str(who) === "")) return resolveNpc(who);
    for (const slot of ["$npc", "$npc2"]) {
      const npc = asMap(Harlowe.variable(slot));
      if (npc && lower(npc.get("gender")) === "female") return npc;
    }
    return asMap(Harlowe.variable("$npc"));
  }

  window.GE.registerMacroOnce("cuck_man_wanted", function (who) {
    return cuckWantedOf(herArg(who));
  });

  window.GE.registerMacroOnce("cuck_alpha_status", function (who) {
    return cuckAlphaStatus(herArg(who));
  });

  // (cuck_man_times:) - how many times THIS MAN has cuckolded the player, ever.
  // Omit the argument for whoever is in play, per (cuck_bull:).
  //
  // A third counter, and all three are different questions: the NPC fields
  // "cucked times"/"cucked dredd times" are per girl, $cucked_times is the lifetime
  // total across everyone, and this is the lifetime total for one man.
  //
  // Reads $cucked_man_times, a datamap keyed by man id, written by
  // `cucked record cuck`.
  window.GE.registerMacroOnce("cuck_man_times", function (who) {
    const times = asMap(Harlowe.variable("$cucked_man_times"));
    if (!times) return 0;
    const id = who === undefined || who === null || str(who) === ""
      ? cuckBullId()
      : lower(who);
    const n = Number(times.get(id));
    return Number.isFinite(n) && n > 0 ? n : 0;
  });

  // (cuck_bull:) - which man is in play, as an id, for a caller with no girl to
  // hand. Every per-man router in Bull.twee reads this.
  // IT ASKS ABOUT HER, NOT ABOUT A SLOT: $npc2 survives a scene the player
  // navigated away from, so a slot-first answer returns the last evening's man.
  function cuckBullId() {
    for (const slot of ["$npc", "$npc2"]) {
      const npc = asMap(Harlowe.variable(slot));
      if (npc && lower(npc.get("gender")) === "female") return cuckManOf(npc);
    }

    for (const slot of ["$npc2", "$npc"]) {
      const npc = asMap(Harlowe.variable(slot));
      if (!npc || lower(npc.get("gender")) !== "male") continue;
      const id = idOf(npc);
      if (CUCK_MEN.includes(id)) return id;
    }

    return "dredd";
  }

  window.GE.registerMacroOnce("cuck_bull", cuckBullId);

  /*
   * Which folder his art lives in - "bbc" or "bwc". Derived from who he is and
   * never from a slot, because outside a scene $npc2 still holds the last
   * evening's man.
   *
   * The race read is the authority where a record exists, since another mod may
   * reskin either man. The id fallback under it is for a player who has never met
   * Bruce and therefore has no $npcs_men's "bruce" - base builds his record at the
   * changing room rather than at game start, so "no record" is an ordinary state.
   */
  function cuckFolder() {
    const id = cuckBullId();
    const men = asMap(Harlowe.variable("$npcs_men"));
    const man = men ? asMap(men.get(id)) : null;
    const race = man ? lower(man.get("race")) : "";
    if (race !== "") return race === "black" ? "bbc" : "bwc";
    return id === "bruce" ? "bwc" : "bbc";
  }

  window.CuckedInternal.cuckFolder = cuckFolder;

  // (cucked_service_target:) - how much credit she wants before the key or the
  // orgasm. Four inputs: the $cucked_service_target base, her mood, attraction plus
  // friendship taken off, and a stable per-girl jitter. Clamped 8-60. The jitter is
  // derived from her id rather than rolled, for the same reason the coin flip is.
  const TARGET_MOODS = [
    ["bitch", 1.25],
    ["religious", 1.1],
    ["slut", 0.9],
    ["kind", 0.75],
  ];

  function cuckTargetJitter(id) {
    // A different multiplier from cuckCoinFlip's, so her jitter and the man she
    // cheats with are not correlated by construction.
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = (hash * 33 + id.charCodeAt(i)) >>> 0;
    }
    return (hash % 5) - 2;
  }

  // Matched folded: $relationships is keyed by bare id, authored by hand.
  function cuckRelationship(id) {
    const rels = asMap(Harlowe.variable("$relationships"));
    if (!rels) return null;
    for (const [key, value] of rels.entries()) {
      if (typeof key === "string" && key.toLowerCase() === id) return asMap(value);
    }
    return null;
  }

  window.GE.registerMacroOnce("cucked_service_target", function (who) {
    const npc = resolveNpc(
      who === undefined || who === null || str(who) === "" ? "npc" : who,
    );

    let base = Number(Harlowe.variable("$cucked_service_target"));
    if (!isFinite(base) || base <= 0) base = 20;

    const id = idOf(npc);
    if (id === "") return Math.round(base);

    // The mistress arm sits above the trait ladder, as everywhere else in this
    // mod: she is not being pleased with you, she is being served.
    let mood = 1;
    if (lower(Harlowe.variable("$cucked_mistress")) === id) {
      mood = 1.5;
    } else {
      const traits = npc.get("traits");
      for (const entry of TARGET_MOODS) {
        if (Array.isArray(traits) && traits.some(function (t) { return lower(t) === entry[0]; })) {
          mood = entry[1];
          break;
        }
      }
    }

    const rel = cuckRelationship(id);
    const warmth = rel
      ? (Number(rel.get("attraction")) || 0) + (Number(rel.get("friendship")) || 0)
      : 0;
    const discount = Math.max(-4, Math.min(4, Math.round(warmth / 10)));

    const target = Math.round(base * mood) - discount + cuckTargetJitter(id);
    return Math.max(8, Math.min(60, target));
  });

  // (cucked_watch_target:) - how much credit she wants out of ONE night of being
  // watched before she will take the cage off at the end of it.
  //
  // A separate and much smaller number than (cucked_service_target:), on purpose:
  // that one is a per-girl running total across many visits and is the key economy
  // proper, while this is scored and spent inside a single evening against the
  // points paid by `cucked watch pay credit`.
  //
  // Reuses this file's mood table, jitter and warmth discount so both thresholds
  // bend the same way for the same girl. Clamped 10-18, and deliberately tight:
  // the spread between girls should be a nudge.
  window.GE.registerMacroOnce("cucked_watch_target", function (who) {
    const npc = resolveNpc(
      who === undefined || who === null || str(who) === "" ? "npc" : who,
    );

    const base = 14;
    const id = idOf(npc);
    if (id === "") return base;

    let mood = 1;
    if (lower(Harlowe.variable("$cucked_mistress")) === id) {
      mood = 1.5;
    } else {
      const traits = npc.get("traits");
      for (const entry of TARGET_MOODS) {
        if (Array.isArray(traits) && traits.some(function (t) { return lower(t) === entry[0]; })) {
          mood = entry[1];
          break;
        }
      }
    }

    // Tonight's willingness on top of her standing mood: the same girl asks for
    // less on a night she wanted you there.
    const affection = currentAffection();
    const willing = affection === "high" ? -2 : affection === "low" ? 2 : 0;

    const rel = cuckRelationship(id);
    const warmth = rel
      ? (Number(rel.get("attraction")) || 0) + (Number(rel.get("friendship")) || 0)
      : 0;
    const discount = Math.max(-2, Math.min(2, Math.round(warmth / 20)));

    const target =
      Math.round(base * mood) + willing - discount + cuckTargetJitter(id);
    return Math.max(10, Math.min(18, target));
  });
})();
