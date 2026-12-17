/* X-Fans - scene clip recorder (§3.4c)
 *
 * Athena's spec: a capture should remember the VIDEO CLIPS the encounter actually played, not a still.
 * A solo session yields one clip, a blowjob two (the act plus the finish), a full sex scene several.
 * The player then picks which of those clips their post leads with, and that clip is what the feed shows.
 *
 * There is no single base macro to hook - clips reach the page via (vid:), $sex_loop, ($play:), cumshot
 * renders and more. So instead of chasing every producer we watch the DOM: any <video> that shows up or
 * starts playing gets its source recorded, in play order, de-duplicated.
 *
 * Paths are normalised to the form the base game writes in the src attribute (e.g.
 * "img/scenes/generic/masturbate/male/w 1.mp4"), because that form is directly renderable and survives
 * the URL-encoding the browser applies to currentSrc.
 *
 * Harlowe reads the buffer through $xfans_js_clips, which is kept in sync on every record.
 */
(function () {
  "use strict";

  window.GE = window.GE || {};
  if (window.GE.xfansClips && window.GE.xfansClips.__v === "1.4.9") return;

  var MAX = 24;          // hard cap; a long scene can't grow the buffer without bound
  var clips = [];        // normalised paths, in the order they first played
  var stamps = [];       // Date.now() per clip, parallel to clips - used to bound the take window
  var mark = 0;          // index the current recording started at
  var inFlight = new Map();  // girl id -> pending discovery promise; overlapping kicks join, not re-probe

  var api = { __v: "1.4.9", debug: false };
  window.GE.xfansClips = api;

  /* ---- What is not footage ----
     A take is "every clip since the last capture", which sweeps up anything that played in between. Most
     of that is scene footage, but some of it is scenery: the empty-room backdrops the game shows while
     you move around the house, housework and shower clips, minigame and UI video. None of that belongs
     in a post, and seeing a photo of the kitchen offered as your lead frame is worse than offering
     nothing. So those classes are dropped at record time and never reach the buffer.
     This is a DENYLIST on purpose. X-Fans promises mod authors that any clip their scene plays is picked
     up, so anything unrecognised is kept; only the known-not-footage classes are named here. Mods can add
     their own with GE.xfansClips.exclude.push(/pattern/). */
  api.exclude = [
    /^img\/places\//i,     // room + location backdrops (bedroom, bathroom, laundry, beach, club, mall...)
    /\/chores\//i,         // housework, morning routine, shower, workout
    /^img\/minigame\//i,   // roulette, driving
    /^img\/tc\//i          // countdown / UI clips
  ];

  function isFootage(path) {
    for (var i = 0; i < api.exclude.length; i++) {
      if (api.exclude[i].test(path)) return false;
    }
    return true;
  }

  function log() {
    if (api.debug && window.console) console.log.apply(console, ["[xfans clips]"].concat([].slice.call(arguments)));
  }

  /* The directory the story is served from, as a decoded path prefix ("/", "/modded/", or on a
     file:// install the whole "/Users/you/Downloads/XCL v0.25.5 Full/modded/"). Recomputed per call
     rather than cached: it is two cheap string ops, and caching it at load time would bake in the
     wrong value on any boot order where the recorder loads before <base> is applied. */
  function baseDir() {
    try {
      return decodeURIComponent(new URL(".", document.baseURI).pathname);
    } catch (e) {
      return "/";
    }
  }

  /* Last-resort repair for a path that is not under the story directory. Game and mod media always
     live under an "img/" segment, so anything before the first one is machine-specific noise. Only
     ever reached when the base-relative strip failed, so an ordinary path never touches it. */
  function fromImgSegment(p) {
    var m = /(?:^|\/)(img\/.*)$/i.exec(p);
    return m ? m[1] : "";
  }
  api.fromImgSegment = fromImgSegment;

  function normalise(el) {
    /* CANONICALISE THROUGH ONE DECODER (2.0.7), RELATIVE TO THE STORY DIRECTORY (2.0.8).
       The attribute used to be returned VERBATIM, so the same file could enter the buffer under two
       spellings - a producer writing a pre-encoded src ("insert%20doggy.mp4") and another writing the
       spaced form - and indexOf de-duplication treated them as different clips. Both paths now round
       trip through URL + decodeURIComponent, so every spelling of one file lands as the same spaced,
       decoded string.

       2.0.7 got the decoding right and the BASE wrong: it returned u.pathname stripped of leading
       slashes, which is the path relative to the ORIGIN ROOT, not relative to the page. On a dev
       server rooted at "/" those are identical, which is exactly why this survived testing. Anywhere
       else they are not:
         file:// install  -> "Users/you/Downloads/XCL v0.25.5 Full/modded/img/scenes/..."
         served subpath   -> "modded/img/scenes/..."
       Both are unrenderable relative to the page, so every clip recorded on 2.0.7 played back as a
       black rectangle. Stripping the story directory instead gives the form the base game writes and
       every pending record already holds. See healPaths() below, and the Twee passage
       "x-fans heal clip paths" that calls it, for repairing saves recorded under the broken build. */
    var raw = (el.getAttribute && el.getAttribute("src")) || el.currentSrc || "";
    if (!raw) return "";
    try {
      var u = new URL(raw, document.baseURI);
      /* protocol + host rather than origin: a file:// page reports origin "null", and comparing two
         "null"s is a coincidence rather than a same-origin check. */
      if (u.protocol !== location.protocol || u.host !== location.host) return "";
      var p = decodeURIComponent(u.pathname);
      var b = baseDir();
      if (b && p.indexOf(b) === 0) return p.slice(b.length).replace(/^\/+/, "");
      return fromImgSegment(p) || p.replace(/^\/+/, "");
    } catch (e) {
      return "";
    }
  }

  /* ---- Repairing saves recorded under 2.0.7 ----
     Every video captured by the broken build stored machine-specific absolute paths in its "frames"
     array and "thumb", so the player's library renders black and stays that way: the poison is in the
     save, not in the code. Walks the two stores that hold recorder output and rewrites any path that
     carries junk ahead of its "img/" segment.
     Idempotent and cheap - a path already in the right form is left exactly as it is, so this is safe
     to run on every app open, and a save that never saw 2.0.7 is untouched. Returns the number of
     paths repaired so the caller can say so.

     Mutates the Maps and arrays Harlowe already owns rather than building new ones: a plain JS object
     written into a datamap slot fails `is a datamap` silently, and Harlowe arrays are plain JS arrays
     so a rebuilt array of strings reads straight back. */
  function healPaths() {
    var fixed = 0;
    function heal(s) {
      if (typeof s !== "string" || !s) return s;
      if (/^img\//i.test(s)) return s;          // already correct, by far the common case
      var r = fromImgSegment(s);
      if (r && r !== s) { fixed++; return r; }
      return s;
    }
    try {
      var S = window.Harlowe && window.Harlowe.API_ACCESS && window.Harlowe.API_ACCESS.STATE;
      var xf = S && S.variables && S.variables.x_fans;
      if (!xf || typeof xf.get !== "function") return 0;
      ["pending_content", "posted"].forEach(function (key) {
        var list = xf.get(key);
        if (!Array.isArray(list)) return;
        list.forEach(function (rec) {
          if (!rec || typeof rec.get !== "function") return;
          var frames = rec.get("frames");
          if (Array.isArray(frames)) rec.set("frames", frames.map(heal));
          var thumb = rec.get("thumb");
          if (typeof thumb === "string") rec.set("thumb", heal(thumb));
        });
      });
    } catch (e) {
      if (window.console) console.error("[xfans] clip path heal failed", e);
    }
    if (fixed) log("healed", fixed, "clip paths recorded under 2.0.7");
    return fixed;
  }
  api.healPaths = healPaths;

  /* Push a Harlowe-visible copy. Harlowe arrays are plain JS arrays, so a fresh array assigned onto the
     variables object is read straight back by (a:)-shaped Twee code. Guarded because the recorder loads
     before the story in some boot orders. */
  function sync() {
    try {
      var S = window.Harlowe && window.Harlowe.API_ACCESS && window.Harlowe.API_ACCESS.STATE;
      if (S && S.variables) S.variables.xfans_js_clips = clips.slice(mark);
    } catch (e) {}
  }

  /* The path this element contributes, or "" if it is not scene footage. Split out of record() so that
     mark() can ask the same question of an element without recording it. */
  function footagePath(el) {
    if (!el || el.tagName !== "VIDEO") return "";
    /* Ignore the app's own chrome: clips the X-Fans UI renders (feed cards, thumbnail pickers) are
       playback of already-captured content, not new scene footage, and must not feed back in. */
    if (el.closest && el.closest("#xf2-app")) return "";
    var p = normalise(el);
    if (!p) return "";
    if (!/\.(mp4|webm|m4v|ogv)$/i.test(p)) return "";
    if (!isFootage(p)) { log("skipped (not footage)", p); return ""; }
    return p;
  }

  function record(el) {
    var p = footagePath(el);
    if (!p) return;

    /* ---- ONE ELEMENT CONTRIBUTES EACH SOURCE ONCE, EVER ----
       The discriminator that path comparison cannot provide. A <video> from a scene the player has left
       keeps firing play/loadeddata for a while after Harlowe has moved on, and those late events used to
       land inside the NEXT recording: film a solo after a milking session and the solo led with the
       milking clip, because the outgoing element reported itself once the new take had already opened.

       Path alone cannot separate that from a scene legitimately replaying a file - which milking does,
       since "milking result" renders its clip a second time - because both look like "this path again".
       The element does separate them. A replay is a NEW element and is counted; a straggler is the SAME
       element that already contributed and is ignored.

       Keyed on the source rather than a bare flag because the base game reuses one <video> and swaps its
       src to move between clips, so a plain "seen" mark would silently swallow every clip after the first
       in any scene built that way. */
    if (el.__xfansSrc === p) return;
    el.__xfansSrc = p;

    /* ---- DE-DUP WITHIN THIS TAKE, NOT THE WHOLE BUFFER ----
       This used to be a plain indexOf over everything ever recorded, which quietly made a clip
       single-use for the rest of the buffer's life. Two ways that bites, both found end-to-end rather
       than in isolation:

       Milking. Its clip plays on the "Milk yourself" screen, BEFORE you press the record button. The
       watcher banks it there, then mark() lands after it, then "milking result" plays the very same file
       again - and the old guard threw that second play away as a duplicate. The take window was empty and
       the post went up with no footage, which is the bug as reported.

       Re-filming anything. Film a solo, then film the same scene again a few days later: same file, still
       in the buffer, silently dropped. Every repeat recording of an already-seen clip lost its footage.

       Searching from `mark` keeps the guard doing its actual job - one clip cannot land twice in a single
       take, however many play/loadeddata events it fires - while letting a genuinely new take record a
       file an earlier take already used. A path may now appear twice in the buffer, once on each side of
       the mark, which is correct: they are two different recordings of the same footage. */
    if (clips.indexOf(p, mark) !== -1) return;
    clips.push(p);
    stamps.push(Date.now());
    if (clips.length > MAX) {
      clips.shift();
      stamps.shift();
      if (mark > 0) mark--;
    }
    log("recorded", p, "(" + (clips.length - mark) + " this take)");
    sync();
  }

  function scan(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.tagName === "VIDEO") record(node);
    if (node.querySelectorAll) {
      var vs = node.querySelectorAll("video");
      for (var i = 0; i < vs.length; i++) record(vs[i]);
    }
  }

  /* ---- Preview playback ----
     The Upload screen's previews have to be MOVING to be useful - you are choosing which moment of the
     scene leads the post. The `autoplay` attribute alone is not enough: every interaction on the card
     (picking a frame, changing the framing) re-renders it into brand new <video> elements, and browsers
     additionally pause muted autoplay when the element is offscreen or the tab is backgrounded, then
     never resume it. So we drive them ourselves after every render, which is also immune to a user
     profile that blocks autoplay outright.
     Only .xf2-preview elements are touched. The feed's main clip deliberately does NOT autoplay - the
     screen promises "no autoplay" and it carries real controls. */
  function pumpPreviews() {
    var vs = document.querySelectorAll("#xf2-app video.xf2-preview");
    for (var i = 0; i < vs.length; i++) {
      var v = vs[i];
      v.muted = true;      // required for programmatic play to be allowed
      v.loop = true;
      v.playsInline = true;
      if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    }
  }
  api.pumpPreviews = pumpPreviews;

  function boot() {
    if (!document.body) return setTimeout(boot, 50);

    scan(document.body);

    var pumpQueued = false;
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === "attributes") { record(m.target); continue; }
        for (var j = 0; j < m.addedNodes.length; j++) scan(m.addedNodes[j]);
      }
      /* Coalesce: one Harlowe re-render fires many mutations, and we only need to pump once after it. */
      if (!pumpQueued) {
        pumpQueued = true;
        setTimeout(function () { pumpQueued = false; pumpPreviews(); }, 0);
      }
    }).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src"]
    });

    /* A <video> is usually inserted with an empty src and filled in a tick later, so the insert alone
       is not enough - catch it again once the media actually resolves. */
    ["loadeddata", "loadedmetadata", "play"].forEach(function (evt) {
      document.addEventListener(evt, function (e) { record(e.target); }, true);
    });

    /* A backgrounded tab pauses them regardless of what we do, so pick them back up on return. */
    document.addEventListener("visibilitychange", function () { if (!document.hidden) pumpPreviews(); });

    pumpPreviews();
    log("recorder armed");
  }

  /* ---- Harlowe-facing API ---- */

  /* Explicit scene-start mark. Rarely needed - take() self-marks - but exposed so a mod that knows
     exactly where its scene begins can be precise about it. */
  /* A mark is exactly where the buffer stands, and deliberately reaches backwards for nothing.
     Two attempts to make it reach back both leaked, and for the same underlying reason: at the moment a
     camera is armed there is no way to tell whether a clip already on screen belongs to the recording
     being started or to the scene the player is leaving. Walking the mark back adopted the previous
     scene's footage outright; snapshotting the screen as a fallback did the same thing whenever a
     recording captured nothing of its own, which put a milking clip on a blowjob.
     A scene that arms after its own footage has started is the one that knows what that footage is, so it
     states it through the "frames" override instead - see the milking capture. Guessing here is not
     something this layer can do correctly. */
  api.mark = function () {
    sweep();                       // DOM is settled here, so bank anything the watcher has not caught yet
    mark = clips.length;
    sync();
    log("mark set at", mark);
    return mark;
  };

  /* ---- The take window, brought up to date at the moment it is read ----
     $xfans_js_clips is written by sync(), which only runs when a clip is recorded - and recording is
     asynchronous. A scene that plays its clip in the same synchronous render as its capture, or that was
     already playing when the player armed, therefore hands the capture a stale (usually empty) window.
     ($xfans_capture:) calls this first so it reads the screen as it is right now.

     The sweep is what makes it work, together with the take-scoped de-dup in record(): a clip that played
     before the mark is banked again on this side of it, so footage the recording was pointed at counts
     even though the mark landed after it. A clip already in this take is left alone, so nothing doubles.
     Returns the window it wrote, for callers that want it directly. */
  /* Brings the mirror up to date at the moment ($xfans_capture:) reads it, since sync() only runs when a
     clip is recorded and recording is asynchronous. Worth doing for any capture that runs once its
     passage is on the page. It cannot help a capture that runs part-way down its own passage, because
     Harlowe builds a passage before attaching it and the scene's <video> is not in the document yet -
     that is what the "frames" override is for. */
  api.refresh = function () {
    sweep();
    sync();
    return clips.slice(mark);
  };

  /* The clips this take gets, and the reason there is no scene-start hook anywhere.
     Captures fire at the END of a scene, so marking at capture time would return nothing. Instead the
     mark is CONSUMED here: a take returns every clip played since the previous take, which is exactly
     the current scene's footage, because the previous take happened at the end of the previous scene.
     Self-marking means no scene needs to announce itself. */
  /* ---- The take window has a BACKWARD BOUND ----
     A take used to mean "everything since the previous capture", which is unbounded backwards: on a fresh
     save there has never been a capture, so the buffer held every clip played since the page loaded.
     Observed in a playthrough: the player's first solo video offered three clips of the STEPSISTER
     (her makeup scene, her shower) as lead-frame options, because those had played earlier that in-game
     day and nothing had consumed them.

     Widening the denylist was the wrong fix - a player scene genuinely can involve an NPC, so banning
     img/npc/ would strip real footage. The clips are not wrong because of where they live, they are wrong
     because they are from EARLIER. So the take now keeps only the most recent contiguous run: walking
     back from the newest clip, it stops at the first gap longer than SCENE_GAP_MS. Clips within a scene
     play one after another; anything from a previous part of the session is separated by a much longer
     pause and falls outside the run.

     A scene that legitimately takes longer than the gap to play its next clip loses its earlier frames,
     which is why the window is generous. Erring toward dropping a stale frame beats erring toward
     publishing someone else's. */
  var SCENE_GAP_MS = 8 * 60 * 1000;

  /* ---- SWEEP THE DOM BEFORE SLICING, and the reason milking recorded nothing ----
     Everything above this point is asynchronous: the MutationObserver fires as a microtask after the
     current synchronous run finishes, and loadeddata/play fire later still, once the file is fetched.
     That is fine when a scene plays its clip and captures LATER, which is every scene we had tested.

     Milking does not. "milking result" opens with (vid:$video) and runs its X-Fans capture further down
     the SAME passage, so Harlowe inserts the <video> and calls take() inside one synchronous render.
     Neither the observer nor any media event has run at that point, so the take came back empty and the
     video posted with "no footage" - a real recording, correctly scored and tagged, with nothing to play.

     So take() now sweeps the document first. record() is synchronous and already does all the filtering:
     it skips the app's own chrome, rejects non-footage paths, and returns early on anything already in
     the buffer. That last part is what makes the sweep safe rather than a duplicate source: a clip this
     scene played normally was recorded BEFORE the mark and is not re-added after it, so sweeping cannot
     drag an earlier clip forward into this take. Only a video that is on screen and was never recorded
     at all - precisely the bug - gets picked up. */
  function sweep() {
    var vs = document.querySelectorAll("video");
    for (var i = 0; i < vs.length; i++) record(vs[i]);
  }

  api.sweep = sweep;

  api.take = function () {
    var out = clips.slice(mark);
    var ts = stamps.slice(mark);
    if (out.length > 1) {
      var start = 0;
      for (var i = out.length - 1; i > 0; i--) {
        if (ts[i] - ts[i - 1] > SCENE_GAP_MS) { start = i; break; }
      }
      if (start > 0) {
        log("dropped", start, "stale clip(s) from before this scene");
        out = out.slice(start);
      }
    }
    mark = clips.length;
    sync();
    log("take of", out.length, "clip(s)");
    return out;
  };

  api.all = function () { return clips.slice(); };

  api.reset = function () { clips = []; stamps = []; mark = 0; sync(); };

  /* ---- Donor clip discovery ----
     The male rivals (Titan, Dante, Jax) ship no footage of their own, so their "sex with a girl" posts
     borrow from bar girls who are not creators. The PATHS are conventional - every bar girl, base or
     mod-added, lives at img/npc/girls/<id>/sex/{bbc,bwc}/ - but the FILENAMES are not: the base girls use
     "bj 1 / bj 2 / doggy 1 / doggy 2", while a mod girl (see mods/tiger - bar girl) uses
     "bj / bj rough / doggy / doggy rough" and ships no "insert *" at all.
     So we cannot hardcode a clip list. Instead we probe a candidate vocabulary against the server and
     keep whatever resolves, which means any mod girl following the convention is picked up with no
     registration step. Results are cached into $xfans_girl_clips so this runs once per girl per save. */

  /* Rebuilt (2.0.1) from a census of the 40 published bar-girl mods. The old flat 26-name list resolved
     barely half of what the heavier mods ship (worst case 14 of 181 clips): every miss was a numbered
     variant of one of these BASE names - "bj 3", "doggy rough 2", "breasts 14", up to "bj 21" - and a
     flat list can never chase numbering that deep. So each base is probed SEQUENTIALLY instead: the bare
     name, then "name 1", "name 2", ... stopping at the first miss (numbering in every surveyed mod is
     contiguous from 1). Replayed against the census this resolves 97% of everything shipped, at the same
     probe cost as the flat list it replaces, and a girl with modest media stays cheap because her chains
     stop immediately. */
  var VOCAB = [
    { stage: "foreplay", bases: ["kiss clothed", "kiss naked", "breasts"] },
    { stage: "oral",     bases: ["licking", "bj", "bj rough"] },
    { stage: "insert",   bases: ["insert missionary", "insert doggy", "insert riding"] },
    { stage: "act",      bases: ["missionary", "missionary rough", "doggy", "doggy rough", "riding", "riding rough"] },
    { stage: "finish",   bases: ["cum face", "cum tits", "cum mouth", "creampie",
                                 "creampie missionary", "creampie doggy", "creampie riding",
                                 "pull out", "pull out missionary", "pull out doggy", "pull out riding"] }
  ];
  var SEQ_CAP = 30;   // sanity bound on any one numbering chain
  api.vocab = VOCAB;

  /* PRESET-BACKED GIRLS (the PCs-as-NPCs pack). Their sex footage lives in the base player-character
     structure (img/scenes/characters/<preset>/...), not under their own npc folder - so probing their
     npc folder finds nothing and never will. The link from npc id to preset is readable from their own
     registration passage: each gates on `$available_dna ... contains "<preset>"`, and passage source is
     compiled into the page. Derived generically here (no per-girl hardcoding) and published to Twee as
     $xfans_pc_presets (a Map, so `is a datamap` holds); the girl-post builder then draws her clips from
     the base POSITION DATABASE - authoritative paths, zero probing, zero 404s. Girls whose registration
     carries no such gate simply are not in the map. */
  function buildPcPresets() {
    var out = new Map();
    try {
      var els = document.querySelectorAll("tw-passagedata");
      for (var i = 0; i < els.length; i++) {
        var name = els[i].getAttribute("name") || "";
        if (name.indexOf("add ") !== 0) continue;
        var m = (els[i].textContent || "").match(/\$available_dna\s+does\s+not\s+contain\s+"([^"]+)"/);
        if (m) out.set(name.slice(4), m[1]);
      }
    } catch (e) {}
    return out;
  }
  api.pcPresets = buildPcPresets;
  (function publishPcPresets() {
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      try {
        var S = window.Harlowe && window.Harlowe.API_ACCESS && window.Harlowe.API_ACCESS.STATE;
        if (S && S.variables) {
          S.variables.xfans_pc_presets = buildPcPresets();
          clearInterval(t);
          return;
        }
      } catch (e) {}
      if (tries > 80) clearInterval(t);
    }, 250);
  })();

  /* ---- Probe pool ----
     Discovery across a big mod library issues thousands of HEADs, and the browser holds ~6 connections
     per origin: unbounded parallel probes queue so deep that the local server starts refusing, and a
     refused fetch is indistinguishable from a missing file - which silently truncated numbering chains
     part-way (a girl with 90 real clips "discovered" 27, later girls got nearly nothing). Verified
     against installed mods before this pool existed. So: at most 12 probes in flight at once, and a
     NETWORK failure (fetch rejection, as opposed to a clean 404) retries once before counting as a
     miss. */
  var PROBE_MAX = 12, probeActive = 0, probeWaiters = [];
  function probeAcquire() {
    if (probeActive < PROBE_MAX) { probeActive++; return Promise.resolve(); }
    return new Promise(function (r) { probeWaiters.push(r); });
  }
  function probeRelease() {
    var w = probeWaiters.shift();
    if (w) w(); else probeActive--;
  }
  function headOnce(url) {
    return fetch(url, { method: "HEAD" }).then(function (r) { return r.ok; });
  }

  /* ---- Transport fallback ----
     HEAD probing assumes the thing serving the game answers HEAD requests. The dev server does; a
     packaged build may not - and on such a setup every probe reads as a miss while ordinary playback
     works fine, so a player's whole library "discovers" empty (seen in the field: a save with 79 girls
     all cached empty at the current generation, INCLUDING base-game Alexia, whose clips ship with the
     game and cannot be absent). So the transport is self-tested once against a SENTINEL file that
     exists in every install: if HEAD finds it, HEAD is trusted; if not, probing switches to media
     elements - a detached <video preload="metadata"> resolving on loadedmetadata/error - which by
     definition works anywhere the game itself can play video.
     DETACHED is load-bearing: the clip recorder watches every <video> in the DOCUMENT, so an attached
     probe would be recorded as scene footage. Detached elements still fetch media but never reach the
     MutationObserver or the document-level listeners. */
  var SENTINEL = "img/npc/girls/alexia/sex/bbc/bj 1.mp4";
  var probeMode = null;          // "head" | "media", decided once per page
  var probeModePromise = null;
  function mediaOnce(url) {
    return new Promise(function (resolve) {
      var v = document.createElement("video");
      var done = false;
      var settle = function (ok) {
        if (done) return;
        done = true;
        try { v.removeAttribute("src"); v.load(); } catch (e) {}
        resolve(ok);
      };
      var timer = setTimeout(function () { settle(false); }, 10000);
      v.preload = "metadata";
      v.muted = true;
      v.addEventListener("loadedmetadata", function () { clearTimeout(timer); settle(true); });
      v.addEventListener("error", function () { clearTimeout(timer); settle(false); });
      v.src = url;
    });
  }
  function ensureTransport() {
    if (probeModePromise) return probeModePromise;
    probeModePromise = headOnce(SENTINEL)
      .catch(function () { return false; })
      .then(function (ok) {
        if (ok) { probeMode = "head"; return probeMode; }
        return mediaOnce(SENTINEL).then(function (mok) {
          probeMode = mok ? "media" : "head";
          if (mok) {
            try {
              console.info(
                "%c[X-Fans] This setup does not answer HEAD requests - media discovery is using video-element probing instead.",
                "background:#7b2d8b;color:#fff;padding:2px 8px;border-radius:3px");
            } catch (e) {}
          } else {
            try { console.warn("[X-Fans] Media discovery transport self-test failed both ways; bar girl libraries may not resolve on this setup."); } catch (e) {}
          }
          return probeMode;
        });
      });
    return probeModePromise;
  }
  api.probeTransport = function () { return probeMode; };

  function exists(url) {
    return probeAcquire().then(function () {
      return ensureTransport()
        .then(function (mode) {
          if (mode === "media") return mediaOnce(url);
          return headOnce(url).catch(function () {
            return new Promise(function (r) { setTimeout(r, 300); }).then(function () { return headOnce(url); });
          });
        })
        .catch(function () { return false; })
        .then(function (ok) { probeRelease(); return ok; },
              function (e) { probeRelease(); throw e; });
    });
  }

  /* Probe one girl's lanes: the two partner lanes plus her own universal orgasm set.
     Returns {bbc:[{name,stage,path}], bwc:[...]}.
     The id is used VERBATIM as the folder name - never parsed, split or normalised. The 40 published
     mods use both shapes ("aidra fox" and "brandilove"), but within a mod the npc id and the media
     folder always agree, so the id is the one reliable key. */
  api.discoverGirl = function (id) {
    var lanes = ["bbc", "bwc"];
    var jobs = [];
    var found = { bbc: [], bwc: [] };
    /* One base's chain: the bare name, then "name 1", "name 2", ... until the first miss. Chains are
       serial within themselves (each step needs the last answer) but all bases, lanes and girls probe
       in parallel. */
    function chase(lane, grp, base) {
      var dir = "img/npc/girls/" + id + "/sex/" + lane + "/";
      function step(n) {
        if (n > SEQ_CAP) return Promise.resolve();
        var nm = base + " " + n;
        var path = dir + nm + ".mp4";
        return exists(path).then(function (ok) {
          if (!ok) return;
          found[lane].push({ name: nm, stage: grp.stage, path: path });
          return step(n + 1);
        });
      }
      var bare = dir + base + ".mp4";
      return exists(bare).then(function (ok) {
        if (ok) found[lane].push({ name: base, stage: grp.stage, path: bare });
        return step(1);
      });
    }
    lanes.forEach(function (lane) {
      VOCAB.forEach(function (grp) {
        grp.bases.forEach(function (base) {
          jobs.push(chase(lane, grp, base));
        });
      });
    });
    return Promise.all(jobs).then(function () {
      log("discovered", id, found.bbc.length + " bbc,", found.bwc.length + " bwc");
      return found;
    });
  };

  /* Discover every id given and publish the result to Harlowe as $xfans_girl_clips, a plain object of
     {id: {bbc:[paths], bwc:[paths]}}. Twee reads it on the nightly; a girl who has not resolved yet
     simply is not offered, and her borrower falls back to a solo post that night. */
  /* Stream-pool discovery removed: it probed for mod-shipped streaming footage that was never shipped
     (Phase 4 built partnered streaming from the position database instead), firing hundreds of 404s on
     every donor-discovery pass, and nothing ever read its output. */

  api.discoverAll = function (ids) {
    if (!Array.isArray(ids) || !ids.length) return Promise.resolve(new Map());
    var S = window.Harlowe && window.Harlowe.API_ACCESS && window.Harlowe.API_ACCESS.STATE;
    var prev = (S && S.variables && S.variables.xfans_girl_clips);
    /* MUST be a Map, not a plain object. Harlowe datamaps ARE Maps, and `is a datamap` rejects a plain
       object outright - so a `{}` here reads as "not a datamap" on the Twee side and every lookup fails
       silently, with no error and no clips. Cost a full test cycle to find. */
    var existing = (prev instanceof Map) ? prev : new Map();
    /* PROBE GENERATION. Every cache entry is stamped with the generation of the probing code that wrote
       it, and an entry from an older generation (or none - saves from before this existed) is re-probed
       once. This is what heals a save whose cache was written by a broken or interrupted earlier run:
       the flood-era discovery left girls with truncated or empty partner lanes, and a bare "is it
       empty" check could not tell those from a genuinely video-less girl - worse, a girl whose three
       orgasm stills resolved looked non-empty and was trusted forever, posting fallback stills while
       owning a full video library. Under a matching generation an entry is trusted as-is, empty or not,
       so nobody gets re-probed nightly. BUMP PROBE_GEN whenever the probing logic or vocabulary changes
       materially. */
    var PROBE_GEN = 3;   /* 3: transport fallback added - re-probe everything once through it */
    var stale = function (v) {
      if (!(v instanceof Map)) return true;
      return v.get("gen") !== PROBE_GEN;
    };
    var todo = ids.filter(function (id) { return !existing.has(id) || stale(existing.get(id)); });
    if (!todo.length) return Promise.resolve(existing);
    /* IN-FLIGHT JOIN (1.4.0). Discovery is kicked from every init cycle AND every nightly, and the todo
       filter above can only see girls already WRITTEN to the cache. Before this, a second kick arriving
       while the first was still probing (open the app, sleep; or open it twice) saw an empty cache and
       re-ran the ENTIRE probe storm alongside the first - measured: two kicks 2.5s apart, two complete
       storms, thousands of duplicate requests on a big library. A girl already being probed now hands
       the second caller her existing promise instead of a second probe chain. */
    var fresh = todo.filter(function (id) { return !inFlight.has(id); });
    var joined = todo.filter(function (id) { return inFlight.has(id); });
    if (fresh.length) {
      /* Say so BEFORE the probe storm, loudly: every clip a girl does not ship logs as a red 404 in the
         console, there is no way to suppress that from page JS, and several thousand of them on a big mod
         library reads as a broken game to anyone who opens devtools. The banner turns that into an
         explained, expected event. */
      try {
        console.info(
          "%c[X-Fans] Media discovery: probing " + fresh.length + " bar girl librar" + (fresh.length === 1 ? "y" : "ies") + ".",
          "background:#7b2d8b;color:#fff;padding:2px 8px;border-radius:3px;font-weight:bold");
        console.info(
          "[X-Fans] The 404 (Not Found) messages that follow are NORMAL and harmless. X-Fans discovers each " +
          "girl's clips by asking the server about every clip name she might ship; every clip she doesn't have " +
          "logs as a 404. Each girl is cached to your save the moment she finishes, so this runs once per girl, " +
          "not every session - even if the game closes mid-probe.");
      } catch (e) {}
    }
    /* CHUNKED SCHEDULING (1.4.0). One girl's chain advances one probe at a time through the shared
       12-wide pool, so launching every girl at once makes them all advance in lockstep and all finish
       in the same final seconds - measured: a 100-girl run wrote nothing for ~25s and then everything
       at once, which defeats the incremental cache for anyone who quits mid-run. Running girls in
       waves of CHUNK serialises the completions: each wave finishes and CACHES before the next starts,
       so an interrupted run keeps every completed wave. Every fresh girl still registers in inFlight
       up front, so a kick arriving mid-run joins girls from ANY wave instead of re-probing them. */
    var CHUNK = 8;
    var settles = new Map();
    fresh.forEach(function (id) {
      var hooks = {};
      var p = new Promise(function (res, rej) { hooks.res = res; hooks.rej = rej; });
      settles.set(id, hooks);
      inFlight.set(id, p);
    });
    var freshPs = fresh.map(function (id) { return inFlight.get(id); });
    var runGirl = function (id) {
      /* MUST NOT throw or reject the CHAIN: a broken chunk would stall every later wave, and their
         never-settled inFlight promises would wedge all future discovery joins permanently. A girl's
         failure rejects HER promise only; the wave itself always resolves and moves on. */
      try {
      return api.discoverGirl(id).then(function (f) {
        /* INCREMENTAL WRITE: cache each girl AS SHE COMPLETES, not in one batch at the end. A NEW Map
           each write, never mutation in place - Twee reads this by value and (live:) style readers
           cannot see by-reference mutation. */
        var lanes = new Map();
        lanes.set("bbc", f.bbc.map(function (c) { return c.path; }));
        lanes.set("bwc", f.bwc.map(function (c) { return c.path; }));
        lanes.set("gen", PROBE_GEN);
        try {
          var S2 = window.Harlowe && window.Harlowe.API_ACCESS && window.Harlowe.API_ACCESS.STATE;
          if (S2 && S2.variables) {
            var cur = S2.variables.xfans_girl_clips;
            var out = (cur instanceof Map) ? new Map(cur) : new Map();
            out.set(id, lanes);
            S2.variables.xfans_girl_clips = out;
          }
        } catch (e) {}
        inFlight.delete(id);
        settles.get(id).res({ id: id, found: f });
      }, function (e) {
        inFlight.delete(id);
        settles.get(id).rej(e);
      });
      } catch (e) {
        inFlight.delete(id);
        settles.get(id).rej(e);
        return Promise.resolve();
      }
    };
    var chain = Promise.resolve();
    var ci;
    for (ci = 0; ci < fresh.length; ci += CHUNK) {
      (function (slice) {
        chain = chain.then(function () { return Promise.all(slice.map(runGirl)); });
      })(fresh.slice(ci, ci + CHUNK));
    }
    var promises = freshPs.concat(joined.map(function (id) { return inFlight.get(id); }));
    return Promise.all(promises).then(function () {
      log("discovery complete for", todo.join(", "));
      if (fresh.length) {
        try {
          console.info(
            "%c[X-Fans] Media discovery complete: " + fresh.length + " librar" + (fresh.length === 1 ? "y" : "ies") + " probed and cached.",
            "background:#2d8b4f;color:#fff;padding:2px 8px;border-radius:3px;font-weight:bold");
        } catch (e) {}
      }
      var S3 = window.Harlowe && window.Harlowe.API_ACCESS && window.Harlowe.API_ACCESS.STATE;
      var fin = S3 && S3.variables && S3.variables.xfans_girl_clips;
      return (fin instanceof Map) ? fin : new Map();
    });
  };

  boot();
})();
