/* Partners - the diary sentence generator.
 *
 * First person past, house style: flowing sentences, no em dashes, no stacked
 * fragments. Nothing here is stored in the save. A sentence is rebuilt from
 * the entry every time the tab renders, with the variation banks indexed by
 * the entry id, so a given row always reads the same way while a later version
 * of the mod is still free to write it better.
 */
;(function () {
  "use strict";

  var NS = (window.XCLPartners = window.XCLPartners || {});

  function num(value, fallback) {
    var parsed = Number(value);
    return isFinite(parsed) ? parsed : fallback || 0;
  }

  function str(value, fallback) {
    return typeof value === "string" && value ? value : fallback || "";
  }

  /* Duck-typed exactly as the base dossier does it, rather than with
   * instanceof: a datamap that crosses a realm boundary (an iframe, the
   * Android bridge) is still a datamap, and instanceof would quietly say no. */
  function isMap(value) {
    return !!value && typeof value.get === "function";
  }

  function mget(map, key, fallback) {
    if (!isMap(map) || !map.has(key)) return fallback;
    var value = map.get(key);
    return value === undefined || value === null ? fallback : value;
  }

  function list(value) {
    return Array.isArray(value) ? value : [];
  }

  /* Deterministic pick: the same entry always draws the same line, but two
   * entries of the same shape rarely read identically. The offset keeps the
   * three slots of one sentence from moving in lockstep. */
  function pick(options, seed, offset) {
    if (!options || !options.length) return "";
    var index = Math.abs(Math.floor(seed) * 31 + (offset || 0) * 17);
    return options[index % options.length];
  }

  function count(n) {
    var words = ["", "once", "twice", "three times", "four times", "five times"];
    return words[n] || n + " times";
  }

  function pronouns(partner) {
    var female = str(mget(partner, "gender", "male"), "male") === "female";
    return female
      ? { they: "she", them: "her", their: "her" }
      : { they: "he", them: "him", their: "his" };
  }

  /* ---- clause banks ---------------------------------------------------- */

  /* Keyed by act, then by who the player was at the time. */
  var ACTS = {
    "blowjob given": {
      any: [
        "I gave {name} a blowjob",
        "I sucked {name} off",
        "I went down on {name}",
        "I got on my knees for {name}",
      ],
    },
    "blowjob received": {
      any: ["{name} blew me", "{name} sucked me off", "{name} went down on me"],
    },
    "cunnilingus given": {
      any: [
        "I went down on {name}",
        "I ate {name} out",
        "I put my mouth on {name}",
      ],
    },
    "cunnilingus received": {
      any: [
        "{name} went down on me",
        "{name} ate me out",
        "{name} put {their} mouth on me",
      ],
    },
    /* Every line has to survive being followed by any place clause, so none of
     * them can assume a bed, a bedroom or any other setting. */
    sex: {
      female: [
        "I fucked {name}",
        "{name} fucked me",
        "I let {name} have me",
        "{name} had me",
      ],
      male: ["I fucked {name}", "I had {name}", "I took {name} for myself"],
    },
    anal: {
      any: [
        "{name} fucked my ass",
        "I took {name} in the ass",
        "I let {name} have my ass",
      ],
    },
    solo: {
      any: [
        "I got myself off",
        "I took care of myself",
        "I saw to myself",
        "I had a quiet half hour to myself",
      ],
    },
    porn: {
      any: [
        "I got myself off to porn",
        "I put something on and took care of myself",
        "I found a video and saw to myself",
      ],
    },
  };

  /* Ranked so a mixed encounter leads with the act that defines it. */
  var ACT_RANK = [
    "anal",
    "sex",
    "blowjob given",
    "cunnilingus received",
    "cunnilingus given",
    "blowjob received",
    "porn",
    "solo",
  ];

  var OUTCOMES = {
    "creampie received": [
      "{they} finished inside me",
      "{they} came inside me",
      "{they} filled me up",
      "{they} emptied {themself} into me",
    ],
    "creampie given": [
      "I finished inside {them}",
      "I came inside {them}",
      "I emptied myself into {them}",
    ],
    facial: [
      "{they} came on my face",
      "{they} finished across my face",
      "{they} painted my face",
    ],
    swallowed: [
      "{they} came in my mouth and I swallowed",
      "{they} finished in my mouth and I took it all",
      "I swallowed every drop",
    ],
  };

  var OUTCOME_RANK = [
    "creampie received",
    "creampie given",
    "swallowed",
    "facial",
  ];

  /* LESBIANED routes its female encounters through the base game's male sex
   * engine, which bumps "blowjobs given" whatever the partner's anatomy: a
   * woman with no cock ends up recorded as having been blown. The stored act
   * stays faithful to the game's own counter, because that is what the base
   * Sex tab counts too. What the player READS is reconciled here against the
   * partner we actually recorded.
   *
   * Keyed on the snapshotted cock, never on gender alone: genital stats are
   * retained through a transformation, so "female and has a cock" is a real
   * combination and must still read as a blowjob. */
  function resolveAct(act, partner) {
    if (!isMap(partner)) return act;
    if (act !== "blowjob given") return act;

    var female = str(mget(partner, "gender", ""), "") === "female";
    var hasCock = num(mget(partner, "cock", 0), 0) > 0;
    return female && !hasCock ? "cunnilingus given" : act;
  }

  function resolveActs(acts, partner) {
    return list(acts).map(function (act) {
      return resolveAct(act, partner);
    });
  }

  /* ---- assembly -------------------------------------------------------- */

  function fill(template, partner, voice) {
    return String(template)
      .replace(/\{name\}/g, str(mget(partner, "name", "them"), "them"))
      .replace(/\{they\}/g, voice.they)
      .replace(/\{them\}/g, voice.them)
      .replace(/\{their\}/g, voice.their)
      .replace(/\{themself\}/g, voice.them + "self");
  }

  function leadAct(acts) {
    for (var i = 0; i < ACT_RANK.length; i += 1) {
      if (acts.indexOf(ACT_RANK[i]) !== -1) return ACT_RANK[i];
    }
    return acts.length ? acts[0] : "";
  }

  function leadOutcome(outcomes) {
    for (var i = 0; i < OUTCOME_RANK.length; i += 1) {
      if (outcomes.indexOf(OUTCOME_RANK[i]) !== -1) return OUTCOME_RANK[i];
    }
    return "";
  }

  function actClause(entry, partner, voice, seed) {
    var acts = resolveActs(mget(entry, "acts", []), partner);
    var lead = leadAct(acts);
    var bank = ACTS[lead];
    if (!bank) return partner ? "I was with {name}" : "I had some time to myself";

    var role = str(mget(entry, "role", "female"), "female");
    var options = bank[role] || bank.any || bank.female || bank.male;
    return pick(options, seed, 0);
  }

  /* "at the gym" reads right, "at Your Bedroom" does not, so a handful of
   * first-person places get a possessive and everything else takes "at". */
  function placeClause(entry) {
    var place = str(mget(entry, "location", ""), "");
    if (!place) return "";

    var lower = place.toLowerCase();
    if (lower.indexOf("your ") === 0) {
      return " in my " + place.slice(5).toLowerCase();
    }
    if (lower.indexOf("my ") === 0) return " in " + lower;
    /* Trust the game's own naming. Of its 266 location names only 21 carry
     * their own article, so adding one turns "Solaro Bay" into "the Solaro
     * Bay" far more often than it reads correctly. */
    if (lower.indexOf("the ") === 0) return " at the " + place.slice(4);
    return " at " + place;
  }

  function orgasmClause(entry, seed) {
    var mine = num(mget(entry, "orgasms", 0), 0);
    if (mine < 1) return "";

    /* Each of these can be followed by " and <outcome>", so none may end in a
     * trailing modifier: "I came once, hard and he finished inside me" reads
     * as a list rather than a sentence. */
    var options = [
      "I came " + count(mine),
      "I got there " + count(mine),
      "I came " + count(mine) + " before it was over",
    ];
    return pick(options, seed, 1);
  }

  function outcomeClause(entry, partner, voice, seed) {
    var lead = leadOutcome(list(mget(entry, "outcomes", [])));
    if (!lead || !OUTCOMES[lead]) return "";
    return fill(pick(OUTCOMES[lead], seed, 2), partner, voice);
  }

  function joinTail(orgasm, outcome) {
    if (orgasm && outcome) return orgasm + " and " + outcome;
    return orgasm || outcome || "";
  }

  function capitalize(text) {
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
  }

  /* The whole sentence for one entry. */
  function sentence(entry) {
    if (!isMap(entry)) return "";

    var partner = mget(entry, "partner", null);
    if (!isMap(partner)) partner = null;

    var voice = pronouns(partner);
    var seed = num(mget(entry, "id", 1), 1);

    var opening = fill(actClause(entry, partner, voice, seed), partner, voice);
    var first = capitalize(opening) + placeClause(entry) + ".";

    var tail = joinTail(
      orgasmClause(entry, seed),
      outcomeClause(entry, partner, voice, seed),
    );
    if (!tail) return first;

    return first + " " + capitalize(tail) + ".";
  }

  /* Short chip labels for the collapsed row. */
  function labels(entry) {
    var out = [];
    var partner = mget(entry, "partner", null);
    var acts = resolveActs(mget(entry, "acts", []), partner);
    var outcomes = list(mget(entry, "outcomes", []));

    for (var i = 0; i < acts.length; i += 1) out.push(acts[i]);
    for (var j = 0; j < outcomes.length; j += 1) out.push(outcomes[j]);
    return out;
  }

  NS.prose = {
    sentence: sentence,
    labels: labels,
    count: count,
  };
})();
