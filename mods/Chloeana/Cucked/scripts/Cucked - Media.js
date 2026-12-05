/*
 * Cucked - the media registry. One registration surface for everything a girl's
 * own mod ships.
 *
 * THE WHOLE CONTRACT IS THREE WORDS: folder, filename, how many. The key is the
 * folder under img/npc/girls/<id>/cucked/, the value is the filename, and the
 * number is how many of it there are - count 1 is the bare name, count 3 is
 * "facial 1.jpg" through "facial 3.jpg". That rule is the same for every name,
 * ours or hers, which is the point.
 *
 * The seam this file cuts on:
 *
 *   bbc/ and bwc/     HER, WITH HIM. Stills and clips together, named whatever
 *                     you like. Anything in here she can text you afterwards;
 *                     the handful of names in KNOWN below also feed scene beats.
 *
 *   any other folder  YOUR VERSION OF A BEAT WE WROTE. The names come from our
 *                     list, because the beat already has prose and an economy
 *                     row waiting for the files.
 */
(function () {
  "use strict";

  /*
   * The only place a man is named, and it is named by folder because whose cock
   * is in the frame is a fact about the FILE. There is deliberately no fallback
   * between the two and no unscoped third option: a girl with Dredd art and no
   * Bruce art gets the beat skipped on a Bruce night, which is the only outcome
   * that never shows the wrong man.
   *
   * Beat folders are never man-scoped, `cleanup` included, because one rule with
   * one exception is two rules.
   */
  const MAN_FOLDERS = ["bbc", "bwc"];

  /*
   * SHAPE IS ABOUT THE SCREEN, NOT THE FILE FORMAT. Base does not stretch
   * anything, but two things go wrong without a shape:
   *
   *   the reserved box   getAspectRatio() gives a "center" media 16/9 when
   *                      nothing says otherwise, so a portrait file reserves a
   *                      landscape box and visibly reflows the passage when it
   *                      loads.
   *   the width          100% of the center column is enormous for a 540x960
   *                      phone photo.
   *
   * `cucked show media` is the one place that turns a shape into options.
   */
  const SHAPES = {
    portrait:  { aspect: "9 / 16", width: "50%" },
    square:    { aspect: "1 / 1",  width: "60%" },
    landscape: { aspect: "16 / 9", width: "100%" }
  };

  const DEFAULT_SHAPE = "portrait";

  /*
   * `lewd` IS A RANK, 1 TO 5, AND IT IS WHAT THE FINALE SORTS ON. Not a judgment
   * about the picture but the order she escalates in: how far into the arc she
   * has to be before she will send you this one.
   *
   * An unlisted name takes DEFAULT_LEWD, except that a VIDEO in her folder takes
   * DEFAULT_LEWD_VIDEO, because a clip she filmed of the two of them is the thing
   * she sends when she is done being coy.
   */
  const LEWD = { min: 1, max: 5 };
  const DEFAULT_LEWD = 3;
  const DEFAULT_LEWD_VIDEO = 5;

  /*
   * THE NAMES WE ACT ON. Everything else in her folder is hers alone and is only
   * ever reached by the attachment ladder, which needs no vocabulary at all. A
   * row here buys a beat that asks for the name, plus a default shape and rank so
   * the bare count is enough. Both are overridable per girl.
   */
  const KNOWN = {
    "selfie":           { shape: "portrait",  lewd: 1 },
    "normal selfie":    { shape: "portrait",  lewd: 1 },
    "cock selfie":      { shape: "portrait",  lewd: 2 },
    "cock selfie wide": { shape: "landscape", lewd: 2 },
    "bj":               { shape: "portrait",  lewd: 3 },
    "facial":           { shape: "portrait",  lewd: 3 },
    "creampie":         { shape: "landscape", lewd: 4 },
    "anal":             { shape: "landscape", lewd: 4 },
    /*
     * HER, JUST AFTER HE FINISHED INSIDE HER, IN THAT POSITION. `girl cum cuck
     * creampie` asks for the one matching $position, so the name has to end in
     * a position the sex engine actually sets. Landscape because the shot has
     * two people in it.
     */
    "load doggy":       { shape: "landscape", lewd: 4 },
    "load missionary":  { shape: "landscape", lewd: 4 },
    "load riding":      { shape: "landscape", lewd: 4 },
    /*
     * A SECOND FACIAL, AND A WORSE ONE. Ranked above `creampie` because it is
     * the furthest thing in the vocabulary, which is what puts it at the top of
     * the attachment ladder; `girl kiss cuck facial` prefers it once she has
     * cucked you before.
     */
    "ruined":           { shape: "landscape", lewd: 5 }
  };

  const api = {
    // Read at CALL time by scripts/Cucked - Clips.js, so that one parser serves
    // both halves of the registry and they cannot drift. Not a public API.
    entry: function (id, folder, name) { return mediaEntry(id, folder, name); },
    names: function (id, folder) { return mediaNames(id, folder); },
    // Her id with its original case, for path building. See registeredId.
    registeredId: function (id) { return registeredId(id); },
    manFolders: MAN_FOLDERS,
    shapes: SHAPES,
    known: KNOWN,
    lewd: LEWD,
    defaultShape: DEFAULT_SHAPE,
    defaultLewd: DEFAULT_LEWD,
    defaultLewdVideo: DEFAULT_LEWD_VIDEO
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.CuckedMedia = api;

  if (typeof window === "undefined") return;
  if (!window.GE || typeof window.GE.registerMacroOnce !== "function") return;

  // Shared helpers come from scripts/Cucked - Macros.js at CALL time. A macro
  // body does not run until a passage calls it, by which point every script has
  // loaded, so load order between these files does not matter.
  function shared() {
    return window.CuckedInternal || null;
  }

  function sv(name, value) {
    const runtime = window.XLowe && typeof window.XLowe.variable === "function"
      ? window.XLowe
      : window.Harlowe;
    if (!runtime || typeof runtime.variable !== "function") return undefined;
    return arguments.length > 1 ? runtime.variable(name, value) : runtime.variable(name);
  }

  function lower(value) {
    return value === undefined || value === null ? "" : String(value).trim().toLowerCase();
  }

  function str(value) {
    return value === undefined || value === null ? "" : String(value).trim();
  }

  /*
   * THE SEEDED PRNG, NOT Math.random(): reloading a save has to roll the same
   * file, or scumming a scene changes what is on screen.
   */
  function twist(min, max) {
    if (max <= min) return min;
    if (typeof window.twist === "function") return window.twist(min, max);
    const dice = window.GE && window.GE.aphrodice;
    if (dice && typeof dice.intInRange === "function") return dice.intInRange(min, max);
    return min;
  }

  // "facial.jpg" -> { stem: "facial", ext: "jpg" }. A name with no extension is
  // legal and means a still; the beats that ask by name pass the stem alone.
  function splitName(name) {
    const text = str(name);
    const dot = text.lastIndexOf(".");
    if (dot < 1) return { stem: text, ext: "" };
    return { stem: text.slice(0, dot), ext: text.slice(dot + 1).toLowerCase() };
  }

  function defaultsFor(stem, ext) {
    const key = Object.keys(KNOWN).find((name) => name === lower(stem));
    const known = key === undefined ? null : KNOWN[key];
    const isVideo = ext === "mp4";
    return {
      shape: known ? known.shape : DEFAULT_SHAPE,
      lewd: known ? known.lewd : (isVideo ? DEFAULT_LEWD_VIDEO : DEFAULT_LEWD)
    };
  }

  // Her whole registration, or null. Reads $cucked_registry directly for the
  // reason every macro here does: a JS macro cannot fire the rebuild tag, and
  // `cucked build girl registry` owns that.
  function entryFor(id) {
    if (id === "") return null;
    const registry = sv("$cucked_registry");
    if (!Array.isArray(registry)) return null;
    for (const record of registry) {
      if (record instanceof Map && lower(record.get("id")) === id) return record;
    }
    return null;
  }

  /*
   * HER ID WITH ITS ORIGINAL CASE, for building a path with. Ids are COMPARED
   * folded, but a path is not a comparison: img/npc/girls/jewelz blu/ resolves on
   * a case-insensitive filesystem and 404s everywhere else, which only appears
   * once the game is served rather than opened.
   *
   * Falls back to what it was given, so an unregistered girl still gets a path.
   */
  function registeredId(id) {
    const record = entryFor(id);
    if (!record) return id;
    const declared = str(record.get("id"));
    return declared === "" ? id : declared;
  }

  function folderMap(id, folder) {
    const record = entryFor(id);
    if (!record) return null;
    const media = record.get("media");
    if (!(media instanceof Map)) return null;
    for (const [name, contents] of media.entries()) {
      if (lower(name) === lower(folder) && contents instanceof Map) return contents;
    }
    return null;
  }

  /*
   * ONE FILE SET SHE REGISTERED, or null.
   *
   * `name` may carry an extension or not - the beats ask by stem, a registration
   * writes the filename, and they have to meet. The value is either the bare
   * count or a datamap overriding the defaults, which is the same short-or-long
   * idiom used everywhere else in the mod.
   */
  function mediaEntry(id, folder, name) {
    const contents = folderMap(id, folder);
    if (!contents) return null;

    const wanted = splitName(name);
    for (const [key, declared] of contents.entries()) {
      const have = splitName(key);
      if (lower(have.stem) !== lower(wanted.stem)) continue;
      if (wanted.ext !== "" && have.ext !== "" && have.ext !== wanted.ext) continue;

      const ext = have.ext === "" ? (wanted.ext === "" ? "jpg" : wanted.ext) : have.ext;
      const base = defaultsFor(have.stem, ext);

      if (!(declared instanceof Map)) {
        return {
          stem: have.stem, ext: ext, folder: folder,
          count: Math.max(0, Number(declared) || 0),
          shape: base.shape, lewd: base.lewd, silent: []
        };
      }

      const count = Math.max(0, Number(declared.get("count")) || 0);
      /*
       * `silent` ONLY MEANS ANYTHING IN A BEAT FOLDER, where a clip plays under
       * prose and a fallback track has to cover a file with no usable audio.
       * A BARE COUNT ASSUMES HER CLIPS HAVE SOUND, the opposite of our own
       * shipped default: the failure modes are not symmetrical, because silence
       * is a quiet moment while a loop over existing audio sounds broken.
       */
      let silent = [];
      const declaredSilent = declared.get("silent");
      if (declaredSilent === true) {
        for (let n = 1; n <= count; n++) silent.push(n);
      } else if (Array.isArray(declaredSilent)) {
        silent = declaredSilent.map(Number);
      }

      return {
        stem: have.stem,
        ext: declared.has("ext") ? lower(declared.get("ext")) : ext,
        folder: folder,
        count: count,
        shape: declared.has("shape") ? lower(declared.get("shape")) : base.shape,
        lewd: declared.has("lewd") ? Number(declared.get("lewd")) || base.lewd : base.lewd,
        silent: silent
      };
    }
    return null;
  }

  // Every filename she registered in one folder, as written. The attachment
  // ladder needs the whole list; mediaEntry answers about one.
  function mediaNames(id, folder) {
    const contents = folderMap(id, folder);
    if (!contents) return [];
    return Array.from(contents.keys()).map(str).filter((name) => name !== "");
  }

  // Count 1 is the bare name; anything more is numbered from 1. The same rule
  // for every folder, which is what lets the docs state it in one line.
  function mediaPath(entry, id, index) {
    const suffix = entry.count > 1 ? " " + index : "";
    // registeredId, not the folded id - see the note on that function.
    return "npc/girls/" + registeredId(id) + "/cucked/" + entry.folder + "/"
      + entry.stem + suffix + "." + entry.ext;
  }

  // Which man's folder. Beat folders are passed explicitly and never come here.
  function manFolder() {
    const helpers = shared();
    return helpers && typeof helpers.cuckFolder === "function" ? helpers.cuckFolder() : "bbc";
  }

  function girlId(who) {
    const helpers = shared();
    if (!helpers) return "";
    const target = who === undefined || who === null || str(who) === "" ? "npc" : who;
    return helpers.idOf(helpers.resolveNpc(target));
  }

  function shapeOf(name) {
    return SHAPES[name] === undefined ? SHAPES[DEFAULT_SHAPE] : SHAPES[name];
  }

  // Everything a resolved roll leaves behind, so a beat that picks in one hook
  // and draws in another needs no scratch variable of its own.
  function publish(entry, id, index, extra) {
    const shape = shapeOf(entry.shape);
    const map = new Map([
      ["name", entry.stem],
      ["folder", entry.folder],
      ["file", mediaPath(entry, id, index)],
      ["ext", entry.ext],
      ["index", index],
      ["count", entry.count],
      ["girl", id],
      ["shape", entry.shape],
      ["aspect", shape.aspect],
      ["width", shape.width],
      ["lewd", entry.lewd],
      ["silent", entry.silent.indexOf(index) !== -1],
      ["attachment", ""]
    ]);
    if (extra) for (const key of Object.keys(extra)) map.set(key, extra[key]);
    sv("$cucked_media", map);
    return map.get("file");
  }

  /*
   * Returns the path relative to img/, or "" if she did not register it, and
   * leaves the whole roll in $cucked_media for `cucked show media`. Takes a name,
   * an optional beat folder, and an optional slot for a girl who is not in $npc.
   */
  window.GE.registerMacroOnce("cucked_media", function (name, folder, who) {
    sv("$cucked_media", 0);
    const id = girlId(who);
    const use = str(folder) === "" ? manFolder() : lower(folder);
    const entry = mediaEntry(id, use, name);
    if (!entry || entry.count < 1) return "";
    return publish(entry, id, twist(1, entry.count));
  });

  /*
   * The same file set at a KNOWN index, for the second half of a beat that
   * already rolled one. Does not touch $cucked_media: the roll it is matching is
   * already in there.
   */
  window.GE.registerMacroOnce("cucked_media_at", function (name, folder, index) {
    const id = girlId("");
    const use = str(folder) === "" ? manFolder() : lower(folder);
    const entry = mediaEntry(id, use, name);
    if (!entry || entry.count < 1) return "";
    return mediaPath(entry, id, Math.max(1, Math.min(Number(index) || 1, entry.count)));
  });

  // Does she ship it, for the man in play or from the folder named. An
  // unregistered girl answers false to everything, which is correct: every beat
  // that asks has a fallback on art the base game ships.
  window.GE.registerMacroOnce("cucked_has_media", function (name, folder, who) {
    if (str(name) === "") return false;
    const use = str(folder) === "" ? manFolder() : lower(folder);
    const entry = mediaEntry(girlId(who), use, name);
    return entry !== null && entry.count > 0;
  });

  /*
   * Every step of a media lookup, as one <br>-joined string, or one name traced
   * on its own.
   *
   * Every other macro in this file answers yes or no and says nothing about how
   * it got there, so "her still did not show" has half a dozen indistinguishable
   * causes: the slot did not resolve to her, $cucked_registry was stale, her
   * record is under a different id, the folder is not the one the beat asked for,
   * or the filename and the act name disagree. This prints all of them at once.
   *
   * IT READS THE LIVE REGISTRY AND DOES NOT REBUILD IT, which is the point:
   * `cucked girl record` rebuilds before it reads, so the debug screen can show a
   * perfectly good registration while a scene mid-evening is reading something
   * older. If this and the Registration block above it disagree, that gap is the
   * bug.
   */
  window.GE.registerMacroOnce("cucked_media_debug", function (name, folder, who) {
    const out = [];
    const helpers = shared();
    out.push("CuckedInternal: " + (helpers ? "loaded" : "MISSING - Macros.js did not run"));

    const id = girlId(who);
    out.push("girl id: " + (id === "" ? "(EMPTY - the npc slot did not resolve)" : id));

    const registry = sv("$cucked_registry");
    if (!Array.isArray(registry)) {
      out.push("$cucked_registry: NOT AN ARRAY (" + typeof registry + ") - nothing can resolve");
      return out.join("<br>");
    }
    out.push("$cucked_registry: " + registry.length + " entries");
    out.push("registered ids: " + registry
      .map((r) => (r instanceof Map ? str(r.get("id")) : "?"))
      .join(", "));

    const record = entryFor(id);
    out.push("her record: " + (record ? "found" : "NOT FOUND for id '" + id + "'"));
    if (record) {
      const media = record.get("media");
      if (!(media instanceof Map)) {
        out.push("  media: NOT A DATAMAP (" + typeof media + ")");
      } else if (media.size === 0) {
        out.push("  media: empty");
      } else {
        for (const folderName of media.keys()) {
          out.push("  " + folderName + ": " + mediaNames(id, folderName).join(", "));
        }
      }
    }

    out.push("man folder now: " + manFolder());

    if (str(name) !== "") {
      const use = str(folder) === "" ? manFolder() : lower(folder);
      const entry = mediaEntry(id, use, name);
      out.push("lookup '" + str(name) + "' in '" + use + "': "
        + (entry === null ? "no match" : "count " + entry.count
          + ", shape " + entry.shape + ", lewd " + entry.lewd));
      if (entry !== null && entry.count > 0) {
        out.push("  path: " + mediaPath(entry, id, 1));
      }
    }
    return out.join("<br>");
  });

  /*
   * ============================================================
   * WHAT SHE ATTACHES TO THE TEXT AFTERWARDS
   * ============================================================
   *
   * EVERYTHING IN HER FOLDER IS A CANDIDATE, which is why this needs no
   * vocabulary and no second registry: a still, a clip, a name nobody
   * anticipated, all of it ranked by `lewd`.
   *
   * SHE ESCALATES, AND WALKING OUT COSTS YOU. The ceiling comes off how many
   * times she has cucked you, and leaving early raises it one, which is the sting
   * the "Look what you missed out on" caption is written for. The TOP tier at or
   * below that ceiling wins, so the arc only goes one way.
   *
   * PER FILE SET, NOT PER FILE, so shipping ten car clips does not drown out the
   * one balcony clip.
   */
  const LEWD_STEPS = [
    { times: 20, tier: 5 },
    { times: 10, tier: 4 },
    { times: 5, tier: 3 },
    { times: 2, tier: 2 }
  ];

  function lewdCeiling(times, leftEarly) {
    let tier = LEWD.min;
    for (const step of LEWD_STEPS) {
      if (times >= step.times) { tier = step.tier; break; }
    }
    return Math.max(LEWD.min, Math.min(LEWD.max, tier + (leftEarly ? 1 : 0)));
  }

  function cuckedTimes() {
    const helpers = shared();
    const npc = helpers ? helpers.resolveNpc("npc") : null;
    const times = npc ? Number(npc.get("cucked times")) : 0;
    return Number.isFinite(times) ? times : 0;
  }

  window.GE.registerMacroOnce("cucked_attachment", function (ending) {
    const id = girlId("");
    const folder = manFolder();
    const want = lower(ending) === "left" ? "left" : "stayed";

    /*
     * RESOLVED ONCE PER EVENING, AND THE CACHE IS LOAD-BEARING. Three places ask
     * what she is about to send and all three have to agree - the link label, the
     * line the player types, and the beat that attaches it - while the seeded
     * PRNG advances on every roll.
     *
     * Stamped with the girl and the ending so it cannot be mistaken for what
     * `cucked show media` leaves in this same variable mid-scene, and cleared by
     * `cucked evening cleanup` so tomorrow rolls fresh.
     */
    const held = shared() ? shared().asMap(sv("$cucked_media")) : null;
    if (held && lower(held.get("attachment")) === want && lower(held.get("girl")) === id) {
      return str(held.get("file"));
    }
    sv("$cucked_media", 0);

    const pool = [];
    for (const name of mediaNames(id, folder)) {
      const entry = mediaEntry(id, folder, name);
      if (entry && entry.count > 0) pool.push(entry);
    }
    if (pool.length === 0) return "";

    const ceiling = lewdCeiling(cuckedTimes(), want === "left");
    const eligible = pool.filter((entry) => entry.lewd <= ceiling);
    if (eligible.length === 0) return "";

    const top = eligible.reduce((best, entry) => Math.max(best, entry.lewd), LEWD.min);
    const tier = eligible.filter((entry) => entry.lewd === top);
    const pick = tier.length === 1 ? tier[0] : tier[twist(1, tier.length) - 1];

    return publish(pick, id, twist(1, pick.count), { attachment: want });
  });
})();
