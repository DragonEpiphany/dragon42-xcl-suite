/* Partners - capture engine.
 *
 * Owns the log state, the open-encounter session model, and the $stats delta
 * watcher that catches acts anywhere in the game.
 *
 * Leading semicolon is deliberate: a previous mod's file ending without one
 * would otherwise swallow this file into its expression.
 */
;(function () {
  "use strict";

  var NS = (window.XCLPartners = window.XCLPartners || {});

  var LOG = "$xclpt_log";
  var SESSION = "$xclpt_session";
  var BASELINE = "$xclpt_baseline";
  var NEXT_ID = "$xclpt_next_id";

  /* Player-facing settings are plain string globals driven by
   * (_setting_button:) in the mod_options passage, matching the base game's
   * own settings shape. They are read by wording rather than exact match so a
   * relabelled button cannot silently change behaviour. */
  var LOGGING = "$xclpt_logging";
  var LOG_SOLO = "$xclpt_log_solo";
  var KEEP = "$xclpt_keep";

  var DEFAULT_KEEP = 500;

  /* $stats keys that mean an act happened, and the act each one records. */
  var ACT_STATS = {
    "sex as girl": "sex",
    "sex as guy": "sex",
    "anal sex as girl": "anal",
    "blowjobs given": "blowjob given",
    "blowjobs received": "blowjob received",
    "cunnilingus given as girl": "cunnilingus given",
    "cunnilingus received": "cunnilingus received",
  };

  /* $stats keys that mean the encounter resolved a particular way. */
  var OUTCOME_STATS = {
    "creampies received": "creampie received",
    "breeder creampies received": "creampie received",
    "creampies given": "creampie given",
    "facials received": "facial",
    "loads swallowed": "swallowed",
  };

  /* $stats keys that mean a solo act, with no partner. */
  var SOLO_STATS = {
    "masturbated to porn": "porn",
  };

  /* Plumbing tags that describe how the game classifies an NPC rather than
   * anything the player would notice about them. The base game hides exactly
   * these from its own relationship overlay (EXCLUDED_FILTER_TAGS in
   * xcl-slambook.js), so the list is the game's, not an invention here. */
  var HIDDEN_TAGS = [
    "xchange",
    "while on xchange",
    "while female",
    "generic npc",
    "stepdad likes",
    "stepdad dislikes",
    "likes stepsis",
    "hidden",
    "xchange archive",
    /* Mod plumbing of the same kind. LESBIANED tags every NPC it generates so
     * (is_lesbianed:) can route on it; it says nothing about the person. */
    "lesbianed",
  ];

  var TRACKED = []
    .concat(Object.keys(ACT_STATS))
    .concat(Object.keys(OUTCOME_STATS))
    .concat(Object.keys(SOLO_STATS));

  /* ---- runtime helpers ------------------------------------------------- */

  function runtime() {
    return window.XLowe || window.Harlowe || null;
  }

  function ready() {
    var api = runtime();
    return !!(api && typeof api.variable === "function");
  }

  /* Every variable name carries its $ prefix; a bare name throws. */
  function read(name) {
    if (!ready()) return undefined;
    try {
      return runtime().variable(name);
    } catch (error) {
      return undefined;
    }
  }

  function write(name, value) {
    if (!ready()) return value;
    try {
      runtime().variable(name, value);
    } catch (error) {
      /* A failed write must never take the render down with it. */
    }
    return value;
  }

  /* Duck-typed exactly as the base dossier does it, rather than with
   * instanceof: a datamap that crosses a realm boundary (an iframe, the
   * Android bridge) is still a datamap, and instanceof would quietly say no. */
  function isMap(value) {
    return !!value && typeof value.get === "function";
  }

  function num(value, fallback) {
    var parsed = Number(value);
    return isFinite(parsed) ? parsed : fallback || 0;
  }

  function str(value, fallback) {
    return typeof value === "string" && value ? value : fallback || "";
  }

  /* $npc arrives in two shapes: a full generated record at the bar, a bare
   * (dm:"name",…,"img",…) in the catcall and office scenes. Never read a key
   * without this guard. */
  function mget(map, key, fallback) {
    if (!isMap(map) || !map.has(key)) return fallback;
    var value = map.get(key);
    return value === undefined || value === null ? fallback : value;
  }

  function asArray(value) {
    if (Array.isArray(value)) return value;
    if (value instanceof Set) return Array.from(value);
    return [];
  }

  function pushUnique(list, value) {
    if (!value) return;
    if (list.indexOf(value) === -1) list.push(value);
  }

  /* ---- state ----------------------------------------------------------- */

  /* An unset X-Lowe global reads back as the number 0, so every one of these
   * is checked by type rather than for definedness. */
  function ensureState() {
    if (!ready()) return false;

    if (!Array.isArray(read(LOG))) write(LOG, []);
    if (!isMap(read(BASELINE))) write(BASELINE, new Map());

    /* An unset global reads back as the number 0, so a typeof check would pass
     * on a variable that was never set and leave the first entry with id 0.
     * That id is also the prose seed, so it has to be a real counter. */
    if (num(read(NEXT_ID), 0) < 1) write(NEXT_ID, 1);

    return true;
  }

  /* A (_setting_button:) global holds its label, and only restores from
   * storage while the variable is still 0, so the Twee side seeds these from
   * get_storage. Here we only ever read them. */
  function setting(name, fallback) {
    var value = read(name);
    return (typeof value === "string" && value ? value : fallback).toLowerCase();
  }

  function enabled() {
    return setting(LOGGING, "on").indexOf("off") === -1;
  }

  function logSolo() {
    return setting(LOG_SOLO, "included").indexOf("skip") === -1;
  }

  function keepLimit() {
    var text = setting(KEEP, String(DEFAULT_KEEP));
    if (text.indexOf("everything") !== -1) return 0;
    var digits = text.match(/(\d+)/);
    return digits ? Number(digits[1]) : DEFAULT_KEEP;
  }

  function log() {
    ensureState();
    var value = read(LOG);
    return Array.isArray(value) ? value : [];
  }

  function nextId() {
    ensureState();
    var id = num(read(NEXT_ID), 1);
    write(NEXT_ID, id + 1);
    return id;
  }

  /* ---- the world at this moment ---------------------------------------- */

  function today() {
    return num(read("$day"), 1);
  }

  function slot() {
    return num(read("$time"), 0);
  }

  function weekday(day) {
    try {
      var calendar = window.GE && window.GE.GameCalendar;
      if (calendar && typeof calendar.weekday === "function") {
        return str(calendar.weekday(day), "");
      }
    } catch (error) {
      /* Calendar is optional; an entry without a weekday still reads fine. */
    }
    return "";
  }

  function where() {
    return str(read("$current_location"), "Somewhere");
  }

  /* The player's body at the time of the encounter, not at the time of
   * reading. (is_fem:) reads female below 30 masculinity, so the gender field
   * is the honest source. */
  function role() {
    var character = read("$character");
    /* The dossier itself falls back this way: "current gender" is not always
     * present, and "gender" is the key the base game actually seeds. */
    var gender = str(mget(character, "current gender", ""), "");
    if (!gender) gender = str(mget(character, "gender", ""), "");
    gender = gender.toLowerCase();

    if (gender.indexOf("female") !== -1) return "female";
    if (gender.indexOf("male") !== -1) return "male";
    return "female";
  }

  /* ---- partner snapshots ----------------------------------------------- */

  /* The game discards NPC records for anyone who is not a fuck buddy or a
   * fixture, so an entry stores its own copy and never a reference. Generated
   * guys carry a real portrait path, which survives here just as well as a
   * named character's does. */
  function describe(npc) {
    var descriptors = [];
    pushUnique(descriptors, str(mget(npc, "race", ""), ""));
    pushUnique(descriptors, str(mget(npc, "agecat", ""), ""));

    var tags = asArray(mget(npc, "tags", []));
    for (var i = 0; i < tags.length && descriptors.length < 6; i += 1) {
      if (typeof tags[i] !== "string") continue;
      if (HIDDEN_TAGS.indexOf(tags[i].toLowerCase()) !== -1) continue;
      pushUnique(descriptors, tags[i]);
    }
    return descriptors;
  }

  /* Bespoke story and event NPCs are often a bare datamap with no gender field
   * at all (Callie on the shore, the mall cop). Defaulting those to male puts
   * "he" in a woman's entry, so fall back to the portrait path, which the game
   * files consistently under /girls/ or /guys/. */
  function genderOf(npc) {
    var stated = str(mget(npc, "gender", ""), "");
    if (stated) return stated;

    var img = str(mget(npc, "img", ""), "").toLowerCase();
    if (img.indexOf("/girls/") !== -1 || img.indexOf("/stepsis/") !== -1) {
      return "female";
    }
    if (img.indexOf("/guys/") !== -1) return "male";
    return "male";
  }

  function snapshotPartner() {
    var npc = read("$npc");
    if (!isMap(npc)) return null;

    var name = str(mget(npc, "name", ""), "");
    if (!name) name = str(mget(npc, "sex name", ""), "");
    if (!name) return null;

    var snapshot = new Map();
    snapshot.set("name", name);
    snapshot.set("img", str(mget(npc, "img", ""), ""));
    snapshot.set("id", str(mget(npc, "id", ""), ""));
    snapshot.set("gender", genderOf(npc));
    snapshot.set("descriptors", describe(npc));
    snapshot.set("cock", num(mget(npc, "cocklength", 0), 0));
    return snapshot;
  }

  /* Two different random guys can share a first name in one playthrough, so
   * identity prefers the generated id and only falls back to the name. */
  function partnerKey(snapshot) {
    if (!isMap(snapshot)) return "";
    var id = str(snapshot.get("id"), "");
    if (id) return "id:" + id;
    return "name:" + str(snapshot.get("name"), "");
  }

  /* Registries that mean "the player can meet this person again". $relationships
   * catches almost everything, including mod characters: BLACKED's named men all
   * register there. $npcs_men is the one that does not, and a base fixture like
   * Vince lives there with no relationship row until you meet him.
   *
   * A mod with its own store can add to this: XCLPartners.registries.push("$my_npcs"). */
  var REGISTRIES = ["$relationships", "$npcs", "$npcs_men"];

  /* Is this partner still someone the player knows, or a one-off the game has
   * already forgotten? Only affects a line in the expanded row. */
  function isPersisted(snapshot) {
    var id = isMap(snapshot) ? str(snapshot.get("id"), "") : "";
    if (!id) return false;

    for (var i = 0; i < REGISTRIES.length; i += 1) {
      var registry = read(REGISTRIES[i]);
      if (isMap(registry) && registry.has(id)) return true;
    }
    return false;
  }

  /* ---- the session ----------------------------------------------------- */

  function currentSession() {
    var session = read(SESSION);
    return isMap(session) ? session : null;
  }

  function newSession(partner) {
    var session = new Map();
    session.set("id", nextId());
    session.set("day", today());
    session.set("time", slot());
    session.set("weekday", weekday(today()));
    session.set("location", where());
    session.set("partner", partner || 0);
    session.set("acts", []);
    session.set("outcomes", []);
    session.set("orgasms", 0);
    session.set("their orgasms", 0);
    session.set("ruined", 0);
    session.set("role", role());
    session.set("persisted", partner ? isPersisted(partner) : false);
    session.set("key", partner ? partnerKey(partner) : "solo");
    return session;
  }

  function commit(session) {
    if (!isMap(session)) return false;

    /* An encounter with nothing in it is an opener that never went anywhere. */
    var acts = asArray(session.get("acts"));
    var outcomes = asArray(session.get("outcomes"));
    if (!acts.length && !outcomes.length && num(session.get("orgasms"), 0) < 1) {
      return false;
    }

    var entries = log();
    entries.push(session);

    var limit = keepLimit();
    if (limit > 0 && entries.length > limit) {
      entries.splice(0, entries.length - limit);
    }
    return true;
  }

  function closeSession() {
    var session = currentSession();
    write(SESSION, 0);
    if (!session) return false;
    return commit(session);
  }

  /* A session survives until the encounter genuinely ends: the partner
   * changes, or the clock moves on. There is no quiet timer, because a single
   * sex scene runs through many navigations with long gaps between the stat
   * bumps, and a timer would split one encounter into several rows. */
  function boundaryCrossed(session, partner) {
    if (!isMap(session)) return false;
    if (num(session.get("day"), -1) !== today()) return true;
    if (num(session.get("time"), -1) !== slot()) return true;

    var wanted = partner ? partnerKey(partner) : "";
    var held = str(session.get("key"), "");
    if (wanted && held !== "solo" && wanted !== held) return true;
    return false;
  }

  function openSession(partner) {
    var session = currentSession();
    var next = partner || snapshotPartner();

    if (session && boundaryCrossed(session, next)) {
      closeSession();
      session = null;
    }
    if (!session) {
      session = newSession(next);
      write(SESSION, session);
      return session;
    }

    /* An opener firing again inside a live encounter is the place to fill in a
     * partner we could not see the first time. */
    if (next && !isMap(session.get("partner"))) {
      session.set("partner", next);
      session.set("key", partnerKey(next));
      session.set("persisted", isPersisted(next));
      if (!str(session.get("location"), "")) session.set("location", where());
    }
    return session;
  }

  function addAct(act) {
    if (!act) return;
    var session = openSession(null);
    if (!session) return;
    pushUnique(asArray(session.get("acts")), act);
  }

  function addOutcome(outcome) {
    if (!outcome) return;
    var session = openSession(null);
    if (!session) return;
    pushUnique(asArray(session.get("outcomes")), outcome);
  }

  function addOrgasm(count) {
    var session = openSession(null);
    if (!session) return;
    session.set("orgasms", num(session.get("orgasms"), 0) + num(count, 1));
  }

  function addTheirOrgasm(count) {
    var session = currentSession();
    if (!session) return;
    session.set(
      "their orgasms",
      num(session.get("their orgasms"), 0) + num(count, 1),
    );
  }

  function addRuined(count) {
    var session = currentSession();
    if (!session) return;
    session.set("ruined", num(session.get("ruined"), 0) + num(count, 1));
  }

  /* ---- solo ------------------------------------------------------------ */

  /* Masturbating twice in one evening is one entry, not two, so a solo act
   * folds into the matching entry when the clock has not moved. */
  function recordSolo(flavor) {
    if (!logSolo()) return;

    var entries = log();
    var last = entries.length ? entries[entries.length - 1] : null;
    if (
      isMap(last) &&
      !isMap(last.get("partner")) &&
      num(last.get("day"), -1) === today() &&
      num(last.get("time"), -1) === slot()
    ) {
      last.set("orgasms", num(last.get("orgasms"), 0) + 1);
      if (flavor) pushUnique(asArray(last.get("acts")), flavor);
      return;
    }

    closeSession();
    var session = newSession(null);
    session.set("orgasms", 1);
    pushUnique(asArray(session.get("acts")), flavor || "solo");
    commit(session);
  }

  /* ---- the $stats delta watcher ---------------------------------------- */

  /* $stats comes back by reference and is treated as read-only here; the
   * baseline is our own copy, saved alongside the log so a reload cannot
   * produce a phantom delta for everything at once. */
  function collectDeltas() {
    var stats = read("$stats");
    if (!isMap(stats)) return [];

    var baseline = read(BASELINE);
    if (!isMap(baseline)) {
      baseline = new Map();
      write(BASELINE, baseline);
    }

    var deltas = [];
    for (var i = 0; i < TRACKED.length; i += 1) {
      var key = TRACKED[i];
      if (!stats.has(key)) continue;

      var now = num(stats.get(key), 0);

      /* First sighting seeds silently, which is what "start empty" means: an
       * existing save's lifetime totals never arrive as one enormous delta.
       * The seed has to be written, or every later poll re-seeds and no delta
       * is ever detected. */
      if (!baseline.has(key)) {
        baseline.set(key, now);
        continue;
      }

      var seen = num(baseline.get(key), now);
      if (now === seen) continue;

      /* A decrease means a New Game reset, and only resyncs. */
      if (now > seen) deltas.push({ key: key, count: now - seen });
      baseline.set(key, now);
    }
    return deltas;
  }

  function applyDeltas(deltas) {
    for (var i = 0; i < deltas.length; i += 1) {
      var key = deltas[i].key;

      if (SOLO_STATS[key]) {
        recordSolo(SOLO_STATS[key]);
        continue;
      }
      if (ACT_STATS[key]) {
        addAct(ACT_STATS[key]);
        continue;
      }
      if (OUTCOME_STATS[key]) addOutcome(OUTCOME_STATS[key]);
    }
  }

  var polling = false;

  function poll() {
    if (polling || !ready() || !enabled()) return;
    polling = true;
    try {
      if (!ensureState()) return;

      var deltas = collectDeltas();
      if (deltas.length) applyDeltas(deltas);

      /* Nothing happened, but the clock may still have moved past an open
       * encounter, which is how a bar night gets written out. */
      var session = currentSession();
      if (session && boundaryCrossed(session, null)) closeSession();
    } catch (error) {
      report(error);
    } finally {
      polling = false;
    }
  }

  function report(error) {
    try {
      console.error("[Partners] capture failed", error);
    } catch (ignored) {
      /* Console is not guaranteed in every host. */
    }
  }

  /* ---- events fired from the base game's passage tags ------------------ */

  var EVENTS = {
    /* event() ensures state before dispatching, so this handler needs no body
     * of its own. It exists so the init passage can say what it means. */
    ensure: function () {},
    open: function () {
      openSession(null);
    },
    insert: function () {
      addAct("sex");
    },
    orgasm: function () {
      addOrgasm(1);
    },
    "orgasm ruined": function () {
      addRuined(1);
    },
    "their orgasm": function () {
      addTheirOrgasm(1);
    },
    solo: function () {
      recordSolo("solo");
    },
    finish: function () {
      /* The transactional engine has resolved, but the cum choice lands after
       * this point, so the session is left open for the clock to close. */
      var session = currentSession();
      if (session) session.set("resolved", true);
    },
    close: function () {
      closeSession();
    },
  };

  function event(name) {
    if (!enabled()) return;
    try {
      ensureState();
      var handler = EVENTS[String(name || "").trim()];
      if (handler) handler();
    } catch (error) {
      report(error);
    }
  }

  /* ---- wiring ---------------------------------------------------------- */

  function install() {
    var api = runtime();
    if (!api) return;

    if (typeof api.onRender === "function") {
      api.onRender(poll);
    } else if (window.document && window.document.addEventListener) {
      window.document.addEventListener("xlowe:render", poll);
    }

    /* Written as a literal Harlowe.macro( call rather than through the runtime
     * handle: that is the form the base game uses, and the form the static
     * macro checker can see, so a typo in a passage is caught before playtest.
     * Harlowe and XLowe expose the same surface here. */
    if (window.Harlowe && typeof window.Harlowe.macro === "function") {
      /* Returning undefined makes this a silent side-effect macro, matching
       * the base game's own (insert_meters:) shape. */
      Harlowe.macro("xclpt_event", function (name) {
        event(name);
      });
    }
  }

  NS.ensure = ensureState;
  NS.settings = {
    enabled: enabled,
    logSolo: logSolo,
    keepLimit: keepLimit,
  };
  NS.entries = log;
  NS.event = event;
  NS.poll = poll;
  NS.closeSession = closeSession;
  NS.isPersisted = isPersisted;
  NS.hiddenTags = HIDDEN_TAGS;
  NS.registries = REGISTRIES;
  NS.helpers = {
    asArray: asArray,
    isMap: isMap,
    mget: mget,
    num: num,
    read: read,
    str: str,
    write: write,
  };

  /* A throw at load time takes every later mod's JavaScript with it. */
  try {
    install();
  } catch (error) {
    report(error);
  }
})();
