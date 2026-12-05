/*
 * Cucked - the clip manifest, and the one macro that picks from it.
 *
 * THE UNIT IS THE ACT, NOT THE FILE. Twelve `tease ride` clips are one act and
 * share one prose bank, so a girl who registers `tease ride` inherits it. Prose
 * is written to what every clip of an act has in common, never to what our
 * particular file shows.
 *
 * The table is hand-maintained because there is no build step between this mod
 * and the game. tools/check-clips.js is what fails when it and the disk
 * disagree, which is the only thing that catches a bound that no longer matches
 * the files.
 */
(function () {
  "use strict";

  /*
   * THE FILENAME CONTRACT
   *   img/scenes/generic/cucked/<category>/<base>[ <n>].<ext>
   *
   * `base` defaults to "<category> <act>"; three categories predate that and
   * override per act rather than renaming shipped media. `numbered` defaults to
   * count > 1, overridden by the two acts that ship one numbered file. A girl's
   * own clips do not use `base` - her tree is namespaced by folder.
   *
   * THE ECONOMY FIELDS are read by the service session and mean nothing anywhere
   * else. They live on the act, so a new act is a data row.
   *
   *   her     her pleasure, toward her orgasm
   *   sat     her satisfaction, which is the session clock
   *   you     the PLAYER's pleasure. This is the FAIL case - a passed
   *           orgasm-control check halves it.
   *   credit  what the act pays toward his key or his orgasm
   *   effort  "active" costs 1 stamina, "passive" is free. Per act, not per
   *           category: train suck costs and train peg does not.
   *   skill   which base skill it is checked against; "" means no check. Also
   *           per act - being pegged is "passive sex", sucking her strap-on is
   *           "bj", and they sit in the same family.
   *
   * NOTHING PAYS MORE THAN sat: 2. Satisfaction is the clock that ends the night
   * and a fumble costs 2, so the bar has to move in both directions.
   *
   * Categories carry defaults and acts override.
   *
   * PROPS. Two things wear this name and only one gates. Scene-supplied props - a
   * crop, a leash, a strap-on - she brings out, so there is nothing to track; they
   * are listed so the prose can name the thing before the clip shows it.
   * Persistent props are worn by the PLAYER when the clip starts, so an act
   * needing one is unreachable until he has it.
   */
  const PERSISTENT_PROPS = ["chastidick"];

  /*
   * SOUND IS PER FILE, NOT PER ACT. Just over half the generic clips carry no
   * usable audio and the split does not follow the acts - sixteen are mixed - so
   * `silent` lists the indices that need a fallback.
   *
   * Measured with ffprobe and volumedetect, testing peak volume at or below -35 dB
   * rather than "has no audio stream", because three clips ship a stream nobody
   * can hear. `check-clips.js --audio` re-probes and fails if the lists drift.
   *
   * `audio` names a bank below, chosen to suit the act rather than the file. Empty
   * means the calling beat already owns the sound.
   *
   * SHAPE IS PER FILE TOO. `portrait` lists the indices shot vertical, which need
   * (vid:)'s "left" slot or they render into a landscape box. The roll publishes
   * the answer as `position` on $cucked_clip, so a beat passes it straight to
   * (vid:). A girl's own clips answer from the shape she registered instead.
   */
  const AUDIO = {
    // Loops, for anything with a rhythm to it.
    hj:      { route: "sex loop", path: "aud/se/sex/loops/hj neutral loop.mp3" },
    bj:      { route: "sex loop", path: "aud/se/sex/loops/bj neutral loop.mp3" },
    sex:     { route: "sex loop", path: "aud/se/sex/loops/sex loop.mp3" },
    sex2:    { route: "sex loop", path: "aud/se/sex/loops/sex loop 2.mp3" },
    // The only sustained motor noise base ships. Stands in for her vibrator and
    // for the fucking machine alike, which is close enough at this volume.
    vibe:    { route: "sex loop", path: "aud/se/scene/club/bitchbox/vibe.mp3" },

    // One-shots, for acts that are a single event rather than a rhythm.
    slap:    { route: "sound", path: "aud/se/slap/slap <n>.mp3", count: 5 },
    clink:   { route: "sound", path: "aud/se/clink.mp3" },
    camera:  { route: "sound", path: "aud/se/camera.mp3" },
    strip:   { route: "sound", path: "aud/se/sex/strip <n>.mp3", count: 2 },
    jingle:  { route: "sound", path: "aud/se/clothing/jingle <n>.mp3", count: 2 }
  };

  /*
   * ROLES AN UNQUALIFIED ASK NEVER RETURNS. An ask with no act or role must not
   * stumble into the fail state or the post-orgasm sting, so outcomes are filtered
   * from every pool built without one.
   *
   * `scripted` is the general case: a clip belonging to exactly one authored beat,
   * referenced there by literal path. It is in the table anyway so check-clips.js
   * guards it in both directions, and because the table is the only written record
   * of where a file is used.
   */
  const UNROLLED_ROLES = ["fail", "sting", "watch", "scripted"];

  const CLIPS = {
    // TEASE - free to take, and the only family that fills the player's own
    // meter. The `you` spread is the choice: humiliation acts are cheap to sit
    // through, anything with a hand or a hole on it endangers you.
    tease: {
      defaults: { cage: "caged", effort: "passive", her: 0, sat: 1, you: 3, credit: 1, skill: "orgasm control" },
      acts: {
        // The dangerous half. Something is moving on or around the cage.
        "ride":                  { count: 12, you: 5, sat: 2, audio: "sex", silent: [1, 2, 3, 4] },
        "ass":                   { count: 8, audio: "sex", silent: [3] },
        "ghost":                 { count: 7, you: 5, sat: 2, props: ["sheath"], audio: "hj", silent: [1, 2, 3, 4, 5, 6, 7] },
        "chastidick":            { count: 6, you: 5, sat: 2, props: ["chastidick"], needsStyle: "flat", audio: "hj", silent: [1, 2, 3, 4, 5, 6] },
        "hand":                  { count: 5, audio: "hj", silent: [1, 3, 4] },
        "foot":                  { count: 3, audio: "hj", silent: [2, 3] },
        "fleshlight":            { count: 3, you: 5, props: ["sheath"], audio: "hj", silent: [3] },
        "jerk cage":             { count: 3, you: 5, audio: "hj", silent: [1, 2, 3] },
        "vibe balls":            { count: 3, you: 5, audio: "vibe", silent: [1, 2] },
        "shoejob":               { count: 2, audio: "hj", silent: [2] },
        "missionary":            { count: 1, numbered: false, you: 5, audio: "sex", silent: [] },
        "scissoring":            { count: 1, numbered: false, you: 5, audio: "sex", silent: [] },
        "footjob":               { count: 1, numbered: false, cage: "uncaged", you: 6, audio: "hj", silent: [] },
        "vibe ass":              { count: 1, numbered: false, you: 5, props: ["plug"], audio: "vibe", silent: [] },
        "ghost fleshlight":      { count: 1, numbered: false, you: 5, props: ["sheath"], audio: "hj", silent: [1] },
        "auto fleshlight":       { count: 1, numbered: false, you: 5, props: ["sheath", "machine"], audio: "vibe", silent: [1] },
        "strapon jerk":          { count: 1, numbered: false, sat: 2, props: ["strapon"], audio: "hj", silent: [] },
        "strapon fuck":          { count: 2, sat: 2, you: 5, props: ["strapon"], audio: "sex", silent: [] },

        // Out of the cage, which is hotter and rarer. She is not doing this to be
        // kind, she is doing it because a man who has just been let out is easier
        // to push over the edge than one who never was.
        "jerk nocage":           { count: 3, cage: "uncaged", you: 6, audio: "hj", silent: [] },
        "nocage hand":           { count: 1, numbered: false, cage: "uncaged", you: 6, audio: "hj", silent: [] },
        "nocage pussyjob":       { count: 1, numbered: false, cage: "uncaged", you: 6, audio: "sex", silent: [] },
        "nocage thighjob":       { count: 1, numbered: false, cage: "uncaged", you: 5, audio: "sex", silent: [] },
        "fleshlight nocage":     { count: 1, numbered: false, cage: "uncaged", you: 6, audio: "hj", silent: [] },
        "auto fleshlight nocage":{ count: 1, numbered: false, cage: "uncaged", you: 6, props: ["machine"], audio: "vibe", silent: [1] },
        "full cycle":            { count: 2, cage: "cycle", you: 6, sat: 2, audio: "hj", silent: [] },
        "chastidick full cycle": { count: 1, numbered: false, cage: "cycle", you: 6, sat: 2, props: ["chastidick"], needsStyle: "flat", audio: "hj", silent: [] },

        // The humiliation half. Almost nothing happens to the cage, and she gets
        // more out of it than any of the above. The fallbacks here are one-shots
        // rather than loops on purpose: these acts are an event - a shutter, a
        // zip, a crack - and a rhythm track under them would be describing a
        // different scene.
        "blackmail":             { count: 1, numbered: false, you: 2, sat: 2, audio: "camera", silent: [1] },
        "key change clothes":    { count: 1, numbered: false, cage: "any", you: 2, sat: 2, audio: "jingle", silent: [1] },
        "dress up":              { count: 1, numbered: false, you: 2, sat: 2, props: ["dressed"], audio: "strip", silent: [1] },
        "leak panties":          { count: 2, you: 3, sat: 2, props: ["dressed"], audio: "hj", silent: [1, 2] },
        "crop":                  { count: 2, you: 2, sat: 2, props: ["crop"], audio: "slap", silent: [2] },
        "smack":                 { count: 2, you: 2, sat: 2, audio: "slap", silent: [1] },
        "plap":                  { count: 1, numbered: true, you: 2, sat: 2, audio: "slap", silent: [1] },
        "heels":                 { count: 1, numbered: false, you: 2, sat: 2, audio: "hj", silent: [1] },
        "nails":                 { count: 2, you: 2, sat: 2, audio: "hj", silent: [1, 2] },

        // She is the one getting something out of it directly, so the player's
        // meter barely moves and neither does her patience.
        "masturbate herself":    { count: 1, numbered: false, cage: "any", her: 1, you: 2, sat: 1, audio: "vibe", silent: [] },
        "vibe herself":          { count: 2, cage: "any", her: 1, you: 2, sat: 1, audio: "vibe", silent: [2] }
      }
    },

    // TRAIN - best credit, least risk, and nothing for her pleasure at all, so a
    // player who only trains never reaches the orgasm that pays triple.
    train: {
      defaults: { cage: "caged", effort: "passive", her: 0, sat: 2, you: 1, credit: 2, skill: "passive sex" },
      acts: {
        "peg":             { count: 9, props: ["strapon"], audio: "sex", silent: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
        // The one training act he performs rather than receives, so the one that
        // costs stamina. `her` stays 0 - it is a strap-on, so she is enjoying
        // being obeyed, which is satisfaction, not pleasure.
        "suck":            { count: 3, effort: "active", sat: 2, props: ["strapon"], skill: "bj", audio: "bj", silent: [1, 2, 3] },
        "fuck machine":    { count: 1, numbered: false, you: 2, props: ["machine"], audio: "vibe", silent: [1] },
        // NO FALLBACK ON PURPOSE - the quiet is the beat. Every other silent clip
        // gets a track because going dead reads as a bug; this one reads as the
        // room.
        "follow on leash": { count: 1, numbered: false, you: 0, sat: 2, props: ["leash"], skill: "", audio: "", silent: [1] }
      }
    },

    // PLEASE - the only family that lowers the player's meter and the only one
    // that moves her toward the orgasm. All active, so all costs stamina.
    please: {
      defaults: { cage: "any", effort: "active", her: 2, sat: 1, you: -1, credit: 1, skill: "girl pleasure" },
      // Every `audio` here is empty on purpose: the per-girl licking loop is
      // already running under these beats, so a fallback would fight it.
      acts: {
        "lick":       { count: 5, audio: "", silent: [1, 2, 3] },
        "facesit":    { count: 2, sat: 2, audio: "", silent: [1] },
        "finger her": { count: 1, numbered: false, audio: "", silent: [] },
        "dildo her":  { count: 1, numbered: false, audio: "", silent: [] },
        "massage":    { count: 1, numbered: false, her: 1, sat: 2, audio: "", silent: [] }
      }
    },

    /*
     * CUM - not a menu family. These are outcomes, asked for by `role`:
     *   reward  she let you            fail   it happened anyway; the session ends
     *   watch   during a watching scene sting  NOT an orgasm - she carries on
     *
     * NOTHING HERE CARRIES A FALLBACK TRACK. Every route in plays
     * `cuck cage cum sound` first, which opens with (masteraudio:"stopall"), so a
     * loop started here would be killed by it or fight it. `silent` is recorded
     * for the checker rather than acted on.
     */
    cum: {
      defaults: { role: "reward", audio: "" },
      acts: {
        "cage foot":       { count: 2, cage: "caged", silent: [1, 2] },
        "cage grip":       { count: 2, cage: "caged", silent: [1] },
        "cage plap":       { count: 4, cage: "caged", silent: [1, 2, 3, 4] },
        "cage ride":       { count: 2, cage: "caged", silent: [1, 2] },
        "cage vibe":       { count: 4, cage: "caged", silent: [1, 2, 3, 4] },
        "cage ghost":      { count: 1, numbered: false, cage: "caged", silent: [1] },
        "cage heel":       { count: 1, numbered: false, cage: "caged", silent: [1] },
        "cage jerk":       { count: 1, numbered: false, cage: "caged", silent: [] },
        "nocage handjob":  { count: 4, cage: "uncaged", silent: [1, 2, 3, 4] },
        "nocage fleshlight": { count: 1, numbered: false, cage: "uncaged", silent: [1] },
        "nocage ghost":    { count: 1, numbered: false, cage: "uncaged", silent: [1] },
        "nocage ruined":   { count: 7, cage: "uncaged", role: "watch", silent: [1, 2, 3] },
        // The two fail states, one per cage state. `prejac` is specifically the
        // cage coming off and it being over before she has really touched you,
        // which is the only thing more humiliating than `hands free`.
        "cage hands free": { count: 1, numbered: false, cage: "caged", role: "fail", silent: [1], portrait: [1] },
        "nocage prejac":   { count: 1, numbered: false, cage: "uncaged", role: "fail", silent: [1] },
        "nocage postjac":  { count: 1, numbered: false, cage: "uncaged", role: "sting", silent: [] }
      }
    },

    /*
     * CAGE - the styles, modeled as acts so the builder needs no special case.
     * Which one she picks is remembered in $character's "cucked cage style", so
     * every later beat describes the cage the player watched go on.
     *
     * `put on flat` is the chastidick prerequisite - the only style with a screw
     * hole, and `tease chastidick` requires it. `put on black bitch` records itself
     * as `black`, and is also asked for by name once: a bitch locking a man up for
     * the first time reaches for hers. Every cage after that is an ordinary roll,
     * including for her.
     *
     * THE LADDER. The first three cages are the ordinary full-length ones and the
     * short and punishing styles open up on the fourth.
     *
     * `minCagings` counts $character's "cucked cagings" INCLUDING THIS ONE, because
     * `cucked apply cage` increments that counter before it rolls a style - so
     * `minCagings: 4` is "the fourth cage may be this". A style is only ever rolled
     * into an EMPTY "cucked cage style", so the two counts stay in step.
     *
     * Every scene here writes a line about the click, so a silent clip would be
     * conspicuous - hence the fallback.
     */
    cage: {
      defaults: { role: "put on", audio: "clink" },
      acts: {
        "put on birdcage":   { count: 2, style: "birdcage", silent: [] },
        "put on black":      { count: 3, style: "black", silent: [1, 2] },
        "put on black bitch":{ count: 1, numbered: false, style: "black", trait: "bitch", silent: [] },
        "put on pink":       { count: 1, numbered: false, style: "pink", silent: [1] },
        "put on white":      { count: 1, numbered: false, style: "white", silent: [1] },
        "put on metal":      { count: 1, numbered: false, style: "metal", silent: [1] },

        // Three cages in, and she stops being gentle about the shape of it.
        // See the ladder note above for why the floor reads 4 and not 3.
        "put on flat":       { count: 2, style: "flat", minCagings: 4, silent: [] },
        "put on nub":        { count: 1, numbered: false, style: "nub", minCagings: 4, silent: [] },
        "put on pink small": { count: 1, numbered: false, style: "pink small", minCagings: 4, silent: [1] },

        // NOT A STYLE, AND NEVER ROLLED - see UNROLLED_ROLES. Every other clip in this
        // category is her hands closing the lock; this one is you putting it back on
        // yourself, on a video call, while she watches. It belongs to one beat,
        // `cucked recage comply`, reached when a temporary pill has worn off.
        //
        // NO `style`, because nothing about the cage changes here: it is the same cage
        // going back onto the same man. That is also why the role matters -
        // `cucked apply cage` asks for a cage clip and must never be handed this, or a
        // first caging would show the player locking a cage on himself.
        //
        // Shot vertical, like a phone propped against a lamp, which is what makes it
        // read as a call, and (vid:)ed "left" in `cucked recage comply` for that.
        "self":              { count: 1, numbered: false, role: "scripted", silent: [] },

        // TWO STILLS FROM ONE AUTHORED BEAT, not styles and never rolled - see
        // UNROLLED_ROLES. `snapped` is the moment she turns the key the wrong way and
        // `broken` is her handing you what is left of it, both (pic:)ed by literal path
        // in `cucked keyholder snap moment` and `cucked keyholder snap service`. They
        // live in cage/ because that is what they are pictures of, and the `role`
        // override keeps `cucked apply cage` from ever offering one as a cage.
        "snapped":           { count: 1, numbered: false, role: "scripted", base: "snapped", ext: "jpg", audio: "", silent: [] },
        "broken":            { count: 1, numbered: false, role: "scripted", base: "broken", ext: "jpg", audio: "", silent: [] }
      }
    },

    /*
     * CLEANUP - her, after he has finished in her. `creampie_pic` is the one
     * still in the whole table, hence `ext`.
     */
    // Empty `audio` for the same reason as `please`: every route here is a lick
    // beat with the per-girl licking loop already running under it.
    cleanup: {
      defaults: { audio: "" },
      acts: {
        "lick creampie": { count: 4, base: "lick creampie", silent: [4] },
        "lick body":     { count: 1, numbered: true, base: "lick body", silent: [] },
        /*
         * The one still in the table, so there is nothing to be silent about.
         *
         * THE ACT IS `creampie`, THE GENERIC FILE IS STILL `creampie_pic.jpg`. A girl's
         * own file is named after the ACT, so the act name is what she has to type, and
         * `cleanup/creampie pic.jpg` is a silly thing to ask anyone for. `base` is the
         * generic side only, and renaming it would orphan a shipped file for no gain.
         */
        "creampie":      { count: 1, numbered: false, base: "creampie_pic", ext: "jpg", silent: [] },
        /*
         * THE TWO GIRL-ONLY ACTS. We ship no file for either and that is the point:
         * `count: 0` says there is nothing of ours to fall back to, so the picker skips
         * them entirely unless she registered her own, and check-clips.js expects no
         * file.
         *
         *   kiss facial   he came on her FACE and you kiss it off her -
         *                 `girl kiss cuck facial`, the cleanup after a facial
         *   lick facial   the same clip family reused by the creampie cleanup,
         *                 `girl lick cuck creampie`
         */
        "kiss facial":   { count: 0, girlOnly: true, silent: [] },
        "lick facial":   { count: 0, girlOnly: true, silent: [] },
        // NOT ONE OF THE CLEANUP OPTIONS - see UNROLLED_ROLES. This is the floor,
        // after Dredd has finished on it, and it belongs to one beat:
        // `cucked beg lick floor` in twee/cage/Cucked - Cage.twee, which (vid:)s
        // it by literal path after killing the sex loop.
        "cum floor":     { count: 1, numbered: false, role: "scripted", base: "cum floor", silent: [] }
      }
    },

    /*
     * BEDTIME - she texts you a video at night, knowing you are caged and cannot
     * do anything about it. Mistress only; see twee/girls/Cucked - Bedtime.twee.
     *
     * NO FALLBACK ON PURPOSE, like `train follow on leash`. These are teases
     * rather than sex, so a loop laid under the silent one describes a different
     * clip than the one playing.
     */
    bedtime: {
      defaults: {},
      acts: {
        "teaser": { count: 5, audio: "", silent: [5], portrait: [1, 2, 3, 4] }
      }
    },

    /*
     * MISTRESS - the chastidick molding scene and nothing else. Every file belongs
     * to one authored beat in twee/service/Cucked - Service Chastidick.twee and is
     * shown there by literal path, so the whole category is `scripted`: it is in
     * the table to be guarded and recorded, never to be rolled from.
     */
    mistress: {
      defaults: { role: "scripted", audio: "" },
      acts: {
        "cloneawilly":  { count: 1, numbered: false, base: "cloneawilly", ext: "jpg", silent: [] },
        "cloneprocess": { count: 1, numbered: false, base: "cloneprocess", ext: "jpg", silent: [] },
        "process":      { count: 3, base: "process", silent: [2] }
      }
    },

    // The two categories whose filenames predate the reorg's naming and are
    // overridden rather than renamed.
    /*
     * THE PLAYER'S MOUTH, so the clip is picked by who HE is rather than by a roll.
     * The act name is `<his race> <the cock>` and is also the filename;
     * `cuck scene check` builds it.
     *
     * NOT REGISTERABLE: every other category asks "which of HER clips is this", and
     * no bar girl has an opinion about this one.
     *
     * Five files for eight combinations. The gaps are covered in `cuck scene check`,
     * not here - a manifest entry must point at a file that exists.
     */
    bj: {
      defaults: { audio: "" },
      acts: {
        "l w": { count: 1, numbered: false, base: "l w", silent: [] },
        "a w": { count: 1, numbered: false, base: "a w", silent: [] },
        "b w": { count: 1, numbered: false, base: "b w", silent: [] },
        "b b": { count: 1, numbered: false, base: "b b", silent: [] },
        "w b": { count: 1, numbered: false, base: "w b", silent: [] }
      }
    },

    // Her hand on the real thing, so it is only reachable with the cage off.
    // Paired with `cum nocage handjob` AT THE SAME INDEX by `cuck cage reward`,
    // which is what (cucked_clip_at:) exists for.
    handjob: {
      defaults: {},
      acts: {
        "handjob": { count: 4, base: "handjob", cage: "uncaged", audio: "hj", silent: [1, 2, 3, 4] }
      }
    }
  };

  // Exported for tools/check-clips.js, which runs in node and has no Harlowe
  // to talk to. Everything below it is engine-side and does nothing under node.
  const api = { table: CLIPS, audio: AUDIO, persistentProps: PERSISTENT_PROPS };
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.CuckedClips = api;

  if (typeof window === "undefined") return;
  if (!window.GE || typeof window.GE.registerMacroOnce !== "function") return;

  /*
   * SHARED HELPERS COME FROM scripts/Cucked - Macros.js, at call time rather than
   * at load time. Scripts load in filename order, so this file is parsed before
   * that one and the namespace does not exist yet - but a macro body does not run
   * until a passage calls it, by which point every script has loaded.
   *
   * Reached for rather than copied, because a second copy of a check like
   * (is_caged:) is a second chance to get it subtly wrong.
   */
  function shared() {
    return window.CuckedInternal || null;
  }

  // XLowe is the current namespace; Harlowe is the legacy alias older scripts
  // here were written against. One helper so the preference is stated once and a
  // runtime exposing only the legacy name still works.
  // Complex values come back BY REFERENCE, which is why nothing below copies
  // defensively - every write is an explicit set.
  function sv(name, value) {
    // window.Harlowe rather than a bare Harlowe: an undeclared identifier throws
    // a ReferenceError instead of falling back, which would take the whole macro
    // down on a runtime that only exposes the new name.
    const api = window.XLowe && typeof window.XLowe.variable === "function"
      ? window.XLowe
      : window.Harlowe;
    if (!api || typeof api.variable !== "function") return undefined;
    return arguments.length > 1 ? api.variable(name, value) : api.variable(name);
  }

  function lower(value) {
    return value === undefined || value === null ? "" : String(value).trim().toLowerCase();
  }

  /*
   * THE SEEDED PRNG, NOT Math.random(): reloading a save has to roll the same
   * clip, or scumming a scene changes what is on screen. The last resort SHOUTS,
   * because a guard that fails silently here pins every clip in the mod at index 1
   * forever.
   */
  let warnedNoRng = false;
  function twist(min, max) {
    if (max <= min) return min;

    if (typeof window.twist === "function") return window.twist(min, max);

    const dice = window.GE && window.GE.aphrodice;
    if (dice && typeof dice.intInRange === "function") return dice.intInRange(min, max);

    if (!warnedNoRng) {
      warnedNoRng = true;
      console.error(
        "Cucked - Clips.js: AphroDICE is unavailable, so clip selection is not " +
        "random. Every roll will return its lowest value."
      );
    }
    return min;
  }

  function pickIndex(count) {
    return twist(1, Math.max(1, count));
  }

  // Category defaults plus the act's overrides, flattened, so no reader has to
  // know defaults exist.
  function resolveAct(category, act) {
    const cat = CLIPS[category];
    if (!cat) return null;
    const key = Object.keys(cat.acts).find((name) => lower(name) === lower(act));
    if (key !== undefined) {
      return Object.assign({ category: category, act: key }, cat.defaults, cat.acts[key]);
    }
    return null;
  }

  function isNumbered(entry) {
    return entry.numbered === undefined ? entry.count > 1 : entry.numbered === true;
  }

  function genericFile(entry, index) {
    const base = entry.base === undefined ? entry.category + " " + entry.act : entry.base;
    const ext = entry.ext === undefined ? "mp4" : entry.ext;
    return base + (isNumbered(entry) ? " " + index : "") + "." + ext;
  }

  function genericPath(entry, index) {
    return "scenes/generic/cucked/" + entry.category + "/" + genericFile(entry, index);
  }

  function girlPath(entry, id, index) {
    const ext = entry.ext === undefined ? "mp4" : entry.ext;
    // HER ID WITH ITS ORIGINAL CASE. Ids are compared folded, but her folder on disk
    // is `Jewelz Blu` and the folded id builds `jewelz blu`, which 404s once the game
    // is served. See registeredId in scripts/Cucked - Media.js.
    const media = window.CuckedMedia;
    const dir = media && typeof media.registeredId === "function"
      ? media.registeredId(id)
      : id;
    // Namespaced by folder, so the act name is used flat and there is no `base`
    // on this side.
    return "npc/girls/" + dir + "/cucked/" + entry.category + "/" + entry.act
      + (entry.girlCount > 1 ? " " + index : "") + "." + ext;
  }

  /*
   * WHAT SHE REGISTERED FOR ONE ACT, from the "media" key on her registry entry.
   * Returns her count and silent list, or 0.
   *
   * ONE REGISTRY, AND scripts/Cucked - Media.js OWNS THE SHAPE OF IT. A beat
   * folder is keyed by the category name and its files are named after the act.
   *
   * Read through that file at CALL time rather than reimplemented here, so there
   * is exactly one parser for the registration and the two cannot drift.
   */
  function registeredClips(id, category, act) {
    const none = { count: 0, silent: [], shape: "" };
    if (id === "") return none;
    const media = window.CuckedMedia;
    if (!media || typeof media.entry !== "function") return none;
    const entry = media.entry(id, category, act);
    if (entry === null) return none;
    return {
      count: entry.count,
      silent: entry.silent,
      shape: entry.shape === undefined ? "" : entry.shape
    };
  }

  // Which track goes under a clip with no usable audio. Null when the clip can
  // speak for itself, the act declares no bank, or the calling beat owns the
  // sound. `track` is a stable name per bank and index, so re-registering it is
  // idempotent - which `girl sex tracks cuck` already relies on.
  function fallbackAudio(entry, index, silent) {
    if (!silent) return null;
    const key = entry.audio === undefined ? "" : entry.audio;
    if (key === "" || !AUDIO[key]) return null;

    const bank = AUDIO[key];
    const pick = bank.count ? twist(1, bank.count) : 1;
    return {
      route: bank.route,
      path: bank.count ? bank.path.replace("<n>", String(pick)) : bank.path,
      track: "cucked clip " + key + " " + pick
    };
  }

  function registeredProse(id) {
    if (id === "") return "";
    const registry = sv("$cucked_registry");
    if (!Array.isArray(registry)) return "";
    for (const entry of registry) {
      if (entry instanceof Map && lower(entry.get("id")) === id) {
        return entry.get("clip prose") === undefined ? "" : String(entry.get("clip prose"));
      }
    }
    return "";
  }

  // Is this act legal now. The cage test lives here rather than at the call
  // site: a filter every caller has to remember is one somebody forgets, and
  // handing a caged player an uncaged clip is what (is_caged:) exists to end.
  // "cycle" clips start and end caged, so they are legal for a caged player.
  function actIsLegal(entry, caged, traits, id) {
    /*
     * A GIRL-ONLY ACT IS ILLEGAL UNTIL SHE REGISTERS IT. There is no generic
     * file behind one, so letting an unqualified roll reach it would return a
     * path to something nobody ships. `id` is threaded in rather than read here
     * so this stays a pure function of its arguments, like the rest of the file.
     */
    if (entry.girlOnly === true && registeredClips(id === undefined ? "" : id, entry.category, entry.act).count === 0) {
      return false;
    }

    const wants = entry.cage === undefined ? "any" : entry.cage;
    if (wants === "caged" || wants === "cycle") {
      if (!caged) return false;
    } else if (wants === "uncaged") {
      if (caged) return false;
    }

    const props = Array.isArray(entry.props) ? entry.props : [];
    for (const prop of props) {
      if (!PERSISTENT_PROPS.includes(prop)) continue;
      if (!traits.props.includes(lower(prop))) return false;
    }

    // Which cage he is actually wearing. `needsStyle` is the requirement and is
    // a different question from `style`, which is what a cage act PUTS ON him -
    // the chastidick screws into a flat cage and nothing else has the hole.
    if (entry.needsStyle !== undefined && lower(entry.needsStyle) !== traits.style) return false;

    // How many cages he has worn, this one included. Only the cage category
    // uses it; everything else defaults to 0 and is unaffected.
    const floor = entry.minCagings === undefined ? 0 : entry.minCagings;
    if (traits.cagings < floor) return false;

    if (entry.trait !== undefined && !traits.npc.includes(lower(entry.trait))) return false;
    return true;
  }

  function currentTraits() {
    const helpers = shared();
    const character = helpers ? helpers.asMap(sv("$character")) : null;
    const npc = helpers ? helpers.resolveNpc("npc") : null;

    const worn = character ? character.get("cucked props") : null;
    const traits = npc ? npc.get("traits") : null;
    // "cucked cagings" is the running total `cucked apply cage` keeps, already
    // incremented by the time a cage act is rolled - so it counts the cage
    // going on right now. The manifest's `minCagings` floors are written to
    // match; see the note on the cage category.
    const cagings = character ? Number(character.get("cucked cagings")) : 0;
    return {
      props: Array.isArray(worn) ? worn.map(lower) : [],
      npc: Array.isArray(traits) ? traits.map(lower) : [],
      style: character ? lower(character.get("cucked cage style")) : "",
      cagings: Number.isFinite(cagings) ? cagings : 0
    };
  }

  function caged() {
    const helpers = shared();
    if (!helpers) return false;
    return helpers.isCaged(helpers.asMap(sv("$character")));
  }

  function girlId() {
    const helpers = shared();
    if (!helpers) return "";
    return helpers.idOf(helpers.resolveNpc("npc"));
  }

  /*
   * Rolls a legal act from a category, a named act if it is legal, or one filling
   * a given role.
   *
   * Returns the path, and LEAVES THE WHOLE ROLL IN $cucked_clip. That is not a
   * convenience: a beat that plays her stroking you has to play the matching cum
   * clip at the same index a passage later, and without this each such beat needs
   * its own dangling clip variable. The datamap also carries the act's economy
   * numbers, so the service round needs no second lookup.
   */
  window.GE.registerMacroOnce("cucked_clip", function (category, second, third) {
    const cat = CLIPS[lower(category)];
    if (!cat) return "";
    const catKey = lower(category);

    const isCaged = caged();
    const traits = currentTraits();
    const id = girlId();

    // Build the pool. An explicit act is a pool of one, still filtered - asking
    // for an uncaged clip while caged should get nothing rather than get it.
    let names;
    if (second !== undefined && lower(second) === "role" && third !== undefined) {
      names = Object.keys(cat.acts).filter((name) => {
        const entry = resolveAct(catKey, name);
        return lower(entry.role) === lower(third);
      });
    } else if (second !== undefined && lower(second) !== "") {
      names = Object.keys(cat.acts).filter((name) => lower(name) === lower(second));
    } else {
      // An unqualified ask never returns an outcome clip. Nothing should stumble
      // into a fail state or a post-orgasm sting by asking for "a cum clip".
      names = Object.keys(cat.acts).filter((name) => {
        return UNROLLED_ROLES.indexOf(lower(resolveAct(catKey, name).role)) === -1;
      });
    }

    const pool = names
      .map((name) => resolveAct(catKey, name))
      .filter((entry) => actIsLegal(entry, isCaged, traits, id));

    if (pool.length === 0) return "";

    const entry = pool.length === 1 ? pool[0] : pool[twist(1, pool.length) - 1];

    /*
     * HER CLIPS WIN WHEN BOTH EXIST. She registered the act because it is hers,
     * and a bar girl who went to the trouble of shipping her own pegging clips
     * should not be pegging you with somebody else's.
     */
    const mine = registeredClips(id, entry.category, entry.act);
    const fromGirl = mine.count > 0;
    const index = pickIndex(fromGirl ? mine.count : entry.count);
    const path = fromGirl
      ? girlPath(Object.assign({}, entry, { girlCount: mine.count }), id, index)
      : genericPath(entry, index);

    const silentList = fromGirl
      ? mine.silent
      : (Array.isArray(entry.silent) ? entry.silent : []);
    const silent = silentList.indexOf(index) !== -1;
    const sound = fallbackAudio(entry, index, silent);

    const portraitList = Array.isArray(entry.portrait) ? entry.portrait : [];
    const isPortrait = fromGirl
      ? lower(mine.shape) === "portrait"
      : portraitList.indexOf(index) !== -1;

    sv("$cucked_clip", new Map([
      ["category", entry.category],
      ["act", entry.act],
      ["index", index],
      ["file", path],
      ["source", fromGirl ? "girl" : "generic"],
      ["girl", id],
      ["prose", registeredProse(id)],
      ["cage", entry.cage === undefined ? "any" : entry.cage],
      ["role", entry.role === undefined ? "" : entry.role],
      ["style", entry.style === undefined ? "" : entry.style],
      ["props", Array.isArray(entry.props) ? entry.props.slice() : []],
      ["effort", entry.effort === undefined ? "passive" : entry.effort],
      ["skill", entry.skill === undefined ? "" : entry.skill],
      ["her", entry.her === undefined ? 0 : entry.her],
      ["sat", entry.sat === undefined ? 0 : entry.sat],
      ["you", entry.you === undefined ? 0 : entry.you],
      ["credit", entry.credit === undefined ? 0 : entry.credit],
      // The sound half, consumed by `cucked clip audio`. Empty route means the
      // clip needs nothing: either it can be heard, or the beat owns its own.
      ["silent", silent],
      // (vid:)'s format argument. "" is what it defaults to anyway, so a beat can
      // pass this through without asking whether the roll needed it.
      ["position", isPortrait ? "left" : ""],
      ["audio route", sound ? sound.route : ""],
      ["audio path", sound ? sound.path : ""],
      ["audio track", sound ? sound.track : ""]
    ]));

    return path;
  });

  /*
   * The same act at a KNOWN index, for the second half of a beat that already
   * rolled one. A fresh roll would make the two clips visibly different people.
   *
   * Does not touch $cucked_clip: the roll it is matching is already in there.
   */
  window.GE.registerMacroOnce("cucked_clip_at", function (category, act, index) {
    const entry = resolveAct(lower(category), act);
    if (!entry) return "";

    const id = girlId();
    const mine = registeredClips(id, entry.category, entry.act);
    const n = Math.max(1, Math.min(Number(index) || 1, mine.count > 0 ? mine.count : entry.count));

    return mine.count > 0
      ? girlPath(Object.assign({}, entry, { girlCount: mine.count }), id, n)
      : genericPath(entry, n);
  });

  /*
   * (cucked_img:) - "bbc" or "bwc", which man's folder her clips live under.
   * Derived from WHO HE IS, never read off the global $img and never off a slot:
   * $img is set at the top of a watching scene and never cleared, and $npc2
   * survives a scene the player navigated away from just as it does. The whole
   * answer is `cuckFolder` in scripts/Cucked - Macros.js, which asks about HER the
   * way (cuck_bull:) does.
   */
  window.GE.registerMacroOnce("cucked_img", function () {
    const helpers = shared();
    if (!helpers || typeof helpers.cuckFolder !== "function") return "bbc";
    return helpers.cuckFolder();
  });

  /*
   * One of her portrait stills as a path (pic:) can use, or "" if she has no
   * portrait directory. Every bar girl ships these as core portrait states, so the
   * beats that use them work for every girl.
   *
   * THE `img/` PREFIX IS THE CATCH: "img dir" is a full src path, because it is
   * written straight into $npc's "img" for the sidebar, while (pic:) takes paths
   * RELATIVE to img/. That is the entire reason this is a macro rather than
   * concatenation.
   */
  window.GE.registerMacroOnce("cucked_still", function (state) {
    const helpers = shared();
    if (!helpers) return "";
    const npc = helpers.resolveNpc("npc");
    if (!npc) return "";

    let dir = helpers.str(npc.get("img dir"));
    if (dir === "") return "";
    if (dir.indexOf("img/") === 0) dir = dir.slice(4);

    return dir + helpers.str(state) + ".jpg";
  });

  /*
   * Which prose bank describes the clip in $cucked_clip. Returns the most specific
   * passage that exists, or "".
   *
   *   1. cucked clip text <category> <act> <girl id>   her own line
   *   2. cucked clip text <category> <act>             ours, one bank per act
   *   3. whatever she registered as "clip prose"       an unwritten act
   *   4. cucked clip text <category>                   the catch-all
   *
   * Tier 2 has to be written to what every clip of the act has in common, which is
   * what makes 1 and 3 optional.
   *
   * Probed with Passages.has(): against a missing name (passage:) throws, so the
   * source-is-not-empty idiom produces the error it was written to prevent.
   */
  window.GE.registerMacroOnce("cucked_prose_passage", function () {
    const clip = window.CuckedInternal
      ? window.CuckedInternal.asMap(sv("$cucked_clip"))
      : null;
    if (!clip) return "";

    const stem = "cucked clip text " + clip.get("category");
    const act = clip.get("act");
    const candidates = [
      stem + " " + act + " " + clip.get("girl"),
      stem + " " + act,
      clip.get("prose"),
      stem,
    ];

    for (const name of candidates) {
      if (typeof name !== "string" || name === "") continue;
      if (typeof Passages !== "undefined" && Passages.has(name)) return name;
    }
    return "";
  });

  /*
   * Did SHE register that act? The clip analogue of the media check, and a
   * different question from (cucked_clip_has:) directly below it: this asks whose
   * files a roll would return, that one asks whether a roll is legal at all. A
   * beat with a hardcoded fallback needs this one, to know whether to prefer her.
   *
   * Optional third argument is the girl, resolved like every other person argument
   * in the mod; omitted means $npc.
   */
  window.GE.registerMacroOnce("cucked_has_clip", function (category, act, who) {
    const entry = resolveAct(lower(category), act);
    if (!entry) return false;

    const helpers = shared();
    const target = who === undefined || who === null || String(who).trim() === "" ? "npc" : who;
    const id = helpers ? helpers.idOf(helpers.resolveNpc(target)) : "";
    return registeredClips(id, entry.category, entry.act).count > 0;
  });

  /*
   * Whether an act is legal right now, without rolling one. For a menu that has to
   * know whether a family has anything left to offer before it draws the button,
   * and for the debug harness.
   */
  window.GE.registerMacroOnce("cucked_clip_has", function (category, act) {
    const cat = CLIPS[lower(category)];
    if (!cat) return false;

    const isCaged = caged();
    const traits = currentTraits();
    const id = girlId();

    const names = act === undefined || lower(act) === ""
      ? Object.keys(cat.acts).filter((name) => {
          return UNROLLED_ROLES.indexOf(lower(resolveAct(lower(category), name).role)) === -1;
        })
      : Object.keys(cat.acts).filter((name) => lower(name) === lower(act));

    return names.some((name) => actIsLegal(resolveAct(lower(category), name), isCaged, traits, id));
  });
})();
