/* Partners - debug harness.
 *
 * Backs the hidden "xclpt debug" passage so the log, the session model and the
 * tab can be exercised without having to play a scene to reach them. Nothing
 * here runs unless that passage is opened deliberately.
 */
;(function () {
  "use strict";

  var NS = (window.XCLPartners = window.XCLPartners || {});

  var SAMPLE_PARTNERS = [
    { name: "Gary", gender: "male", race: "white", agecat: "thirties" },
    { name: "Bob", gender: "male", race: "black", agecat: "forties" },
    { name: "Lana", gender: "female", race: "latin", agecat: "twenties" },
  ];

  var SAMPLE_ACTS = [
    { acts: ["blowjob given"], outcomes: ["swallowed"], orgasms: 0 },
    { acts: ["sex"], outcomes: ["creampie received"], orgasms: 2 },
    { acts: ["sex", "blowjob given"], outcomes: ["facial"], orgasms: 1 },
    { acts: ["cunnilingus received", "sex"], outcomes: [], orgasms: 3 },
  ];

  function helpers() {
    return NS.helpers || {};
  }

  function runtime() {
    return window.XLowe || window.Harlowe || null;
  }

  function entries() {
    return typeof NS.entries === "function" ? NS.entries() : [];
  }

  /* A seeded entry is shaped exactly like a captured one, so anything that
   * renders correctly here renders correctly in play. */
  function seed() {
    var h = helpers();
    if (!h.read || typeof NS.ensure !== "function") return 0;
    NS.ensure();

    var all = entries();
    var index = all.length;
    var source = SAMPLE_PARTNERS[index % SAMPLE_PARTNERS.length];
    var shape = SAMPLE_ACTS[index % SAMPLE_ACTS.length];

    var partner = new Map();
    partner.set("name", source.name);
    partner.set("img", "");
    partner.set("id", "");
    partner.set("gender", source.gender);
    partner.set("descriptors", [source.race, source.agecat]);
    partner.set("cock", 6);

    var nextId = h.num(h.read("$xclpt_next_id"), 1);
    h.write("$xclpt_next_id", nextId + 1);

    var entry = new Map();
    entry.set("id", nextId);
    entry.set("day", h.num(h.read("$day"), 1));
    entry.set("time", 1 + (index % 4));
    entry.set("weekday", "");
    entry.set("location", index % 2 ? "The Broken Drum" : "Your Bedroom");
    entry.set("partner", partner);
    entry.set("acts", shape.acts.slice());
    entry.set("outcomes", shape.outcomes.slice());
    entry.set("orgasms", shape.orgasms);
    entry.set("their orgasms", 1);
    entry.set("ruined", 0);
    entry.set("role", "female");
    entry.set("persisted", false);
    entry.set("key", "name:" + source.name);

    all.push(entry);
    return all.length;
  }

  function wipe() {
    var h = helpers();
    if (!h.write) return 0;
    h.write("$xclpt_log", []);
    h.write("$xclpt_session", 0);
    h.write("$xclpt_next_id", 1);
    return 0;
  }

  /* Describes the open session, which is the part that is otherwise invisible
   * and the usual reason an entry does not look the way it should. */
  function state() {
    var h = helpers();
    if (!h.read) return "runtime unavailable";

    var session = h.read("$xclpt_session");
    if (!session || typeof session.get !== "function") return "no open encounter";

    var partner = session.get("partner");
    var who =
      partner && typeof partner.get === "function"
        ? String(partner.get("name") || "?")
        : "alone";

    return (
      "open with " +
      who +
      " (day " +
      h.num(session.get("day"), 0) +
      ", slot " +
      h.num(session.get("time"), 0) +
      ", acts " +
      (Array.isArray(session.get("acts")) ? session.get("acts").length : 0) +
      ")"
    );
  }

  /* Where the tab actually ended up. The dossier concatenates mod tabs after
   * the built-ins, so this reports whether the reposition took effect. The
   * dossier has to be open for the tab bar to exist. */
  function tabPosition() {
    var dossier = window.XCLCharacterDossier;
    if (!dossier || typeof dossier.listTabs !== "function") return "no dossier";

    var bar = document.querySelector(".xcl-cd-modal .xcl-cd-tabbar");
    if (!bar) return "not open";

    var ids = Array.prototype.map.call(
      bar.querySelectorAll("[data-tab]"),
      function (button) {
        return button.getAttribute("data-tab");
      },
    );
    var sex = ids.indexOf("sex");
    if (sex === -1) return "no sex tab";
    return ids[sex + 1] === (NS.tab ? NS.tab.id : "xclpt_partners")
      ? "after sex"
      : "elsewhere: " + ids.join(",");
  }

  /* The newest entry, as the player would read it. */
  function newestProse() {
    var all = entries();
    if (!all.length) return "no entries";
    if (!NS.prose || typeof NS.prose.sentence !== "function") return "no prose";
    return NS.prose.sentence(all[all.length - 1]);
  }

  function newestDescriptors() {
    var all = entries();
    if (!all.length) return "no entries";
    var partner = all[all.length - 1].get("partner");
    if (!partner || typeof partner.get !== "function") return "solo";
    var list = partner.get("descriptors");
    return Array.isArray(list) && list.length ? list.join(", ") : "none";
  }

  /* Run the watcher by hand. A suite can bump a $stats key the way any scene
   * does and then poll, without depending on a render happening to fire. */
  function poll() {
    if (typeof NS.poll === "function") NS.poll();
    return entries().length;
  }

  function openTab() {
    var dossier = window.XCLCharacterDossier;
    if (dossier && typeof dossier.open === "function") {
      dossier.open(NS.tab ? NS.tab.id : "xclpt_partners");
    }
  }

  var OPS = {
    count: function () {
      return entries().length;
    },
    seed: seed,
    wipe: wipe,
    state: state,
    poll: poll,
    prose: newestProse,
    descriptors: newestDescriptors,
    "tab position": tabPosition,
    "open tab": openTab,
  };

  function install() {
    if (!window.Harlowe || typeof window.Harlowe.macro !== "function") return;

    Harlowe.macro("xclpt_debug", function (operation) {
      try {
        var op = OPS[String(operation || "").trim()];
        return op ? op() : "unknown debug operation";
      } catch (error) {
        return "debug failed: " + (error && error.message ? error.message : error);
      }
    });
  }

  try {
    install();
  } catch (error) {
    try {
      console.error("[Partners] debug harness failed", error);
    } catch (ignored) {
      /* No console in this host. */
    }
  }
})();
