/* Partners - the Character Dossier tab.
 *
 * Registers through the documented XCLCharacterDossier mod-tab API, then nudges
 * the tab button along the tab bar so it sits next to Sex. The dossier always
 * concatenates mod tabs after the eight built-ins, so `order` cannot reach that
 * slot on its own. The nudge is cosmetic and self-healing: if a future base
 * version restyles the tab bar, the tab simply stays where the API put it.
 */
;(function () {
  "use strict";

  var NS = (window.XCLPartners = window.XCLPartners || {});

  var TAB_ID = "xclpt_partners";
  var ANCHOR_TAB = "sex";
  var STYLE_ID = "xclpt-styles";

  var TIME_NAMES = ["Pre-day", "Morning", "Daytime", "Evening", "Night"];

  /* Filter state is deliberately not saved: it is a way of reading the log,
   * not part of it. */
  var filters = { partner: "", outcome: "", solo: "all" };
  var expanded = {};

  function helpers() {
    return (NS.helpers || {});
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

  function mget(map, key, fallback) {
    if (!isMap(map) || !map.has(key)) return fallback;
    var value = map.get(key);
    return value === undefined || value === null ? fallback : value;
  }

  function list(value) {
    return Array.isArray(value) ? value : [];
  }

  function entries() {
    if (typeof NS.entries !== "function") return [];
    var all = NS.entries();
    return Array.isArray(all) ? all : [];
  }

  function sentence(entry) {
    if (NS.prose && typeof NS.prose.sentence === "function") {
      return NS.prose.sentence(entry);
    }
    return "";
  }

  function labels(entry) {
    if (NS.prose && typeof NS.prose.labels === "function") {
      return NS.prose.labels(entry);
    }
    return [];
  }

  function timeName(entry) {
    return TIME_NAMES[num(mget(entry, "time", 0), 0)] || "Sometime";
  }

  function partnerName(entry) {
    var partner = mget(entry, "partner", null);
    if (!isMap(partner)) return "Alone";
    return str(partner.get("name"), "Someone");
  }

  /* The dev server serves the game from /, which hides a bad relative path, so
   * every media reference is canonicalised against the document's own base. */
  function mediaUrl(path) {
    var raw = str(path, "");
    if (!raw) return "";
    try {
      return new URL(raw, document.baseURI).href;
    } catch (error) {
      return raw;
    }
  }

  /* ---- filtering ------------------------------------------------------- */

  function matches(entry) {
    var partner = mget(entry, "partner", null);
    var solo = !isMap(partner);

    if (filters.solo === "partnered" && solo) return false;
    if (filters.solo === "solo" && !solo) return false;

    if (filters.partner && partnerName(entry) !== filters.partner) return false;

    if (filters.outcome) {
      if (list(mget(entry, "outcomes", [])).indexOf(filters.outcome) === -1) {
        return false;
      }
    }
    return true;
  }

  function partnerOptions(all) {
    var seen = {};
    var names = [];
    for (var i = 0; i < all.length; i += 1) {
      var partner = mget(all[i], "partner", null);
      if (!isMap(partner)) continue;
      var name = str(partner.get("name"), "");
      if (!name || seen[name]) continue;
      seen[name] = true;
      names.push(name);
    }
    return names.sort();
  }

  function outcomeOptions(all) {
    var seen = {};
    var out = [];
    for (var i = 0; i < all.length; i += 1) {
      var outcomes = list(mget(all[i], "outcomes", []));
      for (var j = 0; j < outcomes.length; j += 1) {
        if (seen[outcomes[j]]) continue;
        seen[outcomes[j]] = true;
        out.push(outcomes[j]);
      }
    }
    return out.sort();
  }

  /* ---- rendering ------------------------------------------------------- */

  function filterChip(kind, value, label, active, esc) {
    return (
      '<button type="button" class="xclpt-filter' +
      (active ? " is-active" : "") +
      '" data-xclpt-filter="' +
      esc(kind) +
      '" data-xclpt-value="' +
      esc(value) +
      '">' +
      esc(label) +
      "</button>"
    );
  }

  function filterBar(all, h) {
    var esc = h.escapeHtml;
    var rows = [];

    var scope = [
      filterChip("solo", "all", "Everything", filters.solo === "all", esc),
      filterChip(
        "solo",
        "partnered",
        "With someone",
        filters.solo === "partnered",
        esc,
      ),
      filterChip("solo", "solo", "Alone", filters.solo === "solo", esc),
    ];
    rows.push('<div class="xclpt-filter-line">' + scope.join("") + "</div>");

    var people = partnerOptions(all);
    if (people.length > 1) {
      var chips = [
        filterChip("partner", "", "Anyone", !filters.partner, esc),
      ];
      for (var i = 0; i < people.length && i < 24; i += 1) {
        chips.push(
          filterChip(
            "partner",
            people[i],
            people[i],
            filters.partner === people[i],
            esc,
          ),
        );
      }
      rows.push('<div class="xclpt-filter-line">' + chips.join("") + "</div>");
    }

    var outcomes = outcomeOptions(all);
    if (outcomes.length > 1) {
      var oc = [filterChip("outcome", "", "Any ending", !filters.outcome, esc)];
      for (var j = 0; j < outcomes.length; j += 1) {
        oc.push(
          filterChip(
            "outcome",
            outcomes[j],
            h.titleCase(outcomes[j]),
            filters.outcome === outcomes[j],
            esc,
          ),
        );
      }
      rows.push('<div class="xclpt-filter-line">' + oc.join("") + "</div>");
    }

    return '<div class="xclpt-filters">' + rows.join("") + "</div>";
  }

  function portrait(entry, h) {
    var partner = mget(entry, "partner", null);
    var esc = h.escapeHtml;

    if (!isMap(partner)) {
      return '<div class="xclpt-portrait xclpt-portrait-solo">✦</div>';
    }

    var src = mediaUrl(str(partner.get("img"), ""));
    var name = str(partner.get("name"), "?");
    var initial = name.charAt(0).toUpperCase();

    if (!src) {
      return (
        '<div class="xclpt-portrait xclpt-portrait-blank">' +
        esc(initial) +
        "</div>"
      );
    }
    /* A broken path swaps itself for the initial rather than leaving a torn
     * image icon in the row. */
    return (
      '<div class="xclpt-portrait"><img src="' +
      esc(src) +
      '" alt="" loading="lazy" data-xclpt-initial="' +
      esc(initial) +
      '"></div>'
    );
  }

  function detail(entry, h) {
    var partner = mget(entry, "partner", null);
    var rows = [];

    var mine = num(mget(entry, "orgasms", 0), 0);
    if (mine) rows.push({ label: "I came", value: h.titleCase(NS.prose.count(mine)) });

    var theirs = num(mget(entry, "their orgasms", 0), 0);
    if (theirs) {
      rows.push({ label: "They came", value: h.titleCase(NS.prose.count(theirs)) });
    }

    var ruined = num(mget(entry, "ruined", 0), 0);
    if (ruined) rows.push({ label: "Denied", value: NS.prose.count(ruined) });

    var acts = list(mget(entry, "acts", []));
    if (acts.length) {
      rows.push({ label: "What happened", value: acts.map(h.titleCase).join(", ") });
    }

    var outcomes = list(mget(entry, "outcomes", []));
    if (outcomes.length) {
      rows.push({
        label: "How it ended",
        value: outcomes.map(h.titleCase).join(", "),
      });
    }

    rows.push({ label: "I was", value: h.titleCase(str(mget(entry, "role", ""), "")) });

    if (isMap(partner)) {
      /* Filtered again here, not just at capture: entries recorded before the
       * plumbing tags were excluded still carry them in their snapshot. */
      var hidden = Array.isArray(NS.hiddenTags) ? NS.hiddenTags : [];
      var descriptors = list(partner.get("descriptors")).filter(function (tag) {
        return hidden.indexOf(String(tag).toLowerCase()) === -1;
      });
      if (descriptors.length) {
        rows.push({ label: "Them", value: descriptors.map(h.titleCase).join(", ") });
      }
      rows.push({
        label: "Still know them",
        value: mget(entry, "persisted", false) ? "Yes" : "No",
      });
    }

    var weekday = str(mget(entry, "weekday", ""), "");
    if (weekday) rows.push({ label: "Day", value: weekday });

    return h.kvRows(rows);
  }

  function row(entry, h) {
    var esc = h.escapeHtml;
    var id = num(mget(entry, "id", 0), 0);
    var open = !!expanded[id];

    var head =
      "<strong>" +
      esc(timeName(entry)) +
      "</strong>" +
      '<span class="xclpt-sep">·</span>' +
      esc(partnerName(entry)) +
      '<span class="xclpt-sep">·</span>' +
      '<span class="xclpt-place">' +
      esc(str(mget(entry, "location", ""), "Somewhere")) +
      "</span>";

    var chips = labels(entry)
      .map(function (label) {
        return h.chip(h.titleCase(label), "xclpt-chip");
      })
      .join("");

    return (
      '<article class="xclpt-row' +
      (open ? " is-open" : "") +
      '" data-xclpt-entry="' +
      id +
      '">' +
      '<div class="xclpt-row-main">' +
      portrait(entry, h) +
      '<div class="xclpt-row-text">' +
      '<div class="xclpt-row-head">' +
      head +
      "</div>" +
      '<p class="xclpt-row-prose">' +
      esc(sentence(entry)) +
      "</p>" +
      (chips ? '<div class="xclpt-row-chips">' + chips + "</div>" : "") +
      "</div>" +
      '<button type="button" class="xclpt-expand" data-xclpt-toggle="' +
      id +
      '" aria-expanded="' +
      (open ? "true" : "false") +
      '" title="Details">' +
      (open ? "▴" : "▾") +
      "</button>" +
      "</div>" +
      '<div class="xclpt-row-detail"' +
      (open ? "" : " hidden") +
      ">" +
      detail(entry, h) +
      "</div>" +
      "</article>"
    );
  }

  function emptyState(h, filtered, total) {
    if (total) {
      return h.card(
        "Nothing matches",
        '<div class="xcl-cd-empty-small">No encounters match those filters. ' +
          "Clear them to see the rest.</div>",
        "xcl-cd-card-soft",
      );
    }
    return h.card(
      "Nothing yet",
      '<div class="xcl-cd-empty-small">This starts empty and fills in as you ' +
        "go. Every encounter from here on gets written down: who, where, when, " +
        "and how it ended.</div>",
      "xcl-cd-card-soft",
    );
  }

  function render(data, context) {
    var h = context.helpers;
    if (typeof NS.ensure === "function") NS.ensure();

    var all = entries();
    var shown = all.filter(matches).slice().reverse();

    var out = [
      h.sectionTitle(
        "📓",
        "Partners",
        all.length === 1 ? "1 encounter" : all.length + " encounters",
      ),
    ];

    if (all.length) out.push(filterBar(all, h));

    if (!shown.length) {
      out.push(emptyState(h, shown.length, all.length));
      return out.join("");
    }

    /* Newest first, gathered under a heading per in-game day. */
    var currentDay = null;
    var body = [];
    for (var i = 0; i < shown.length; i += 1) {
      var entry = shown[i];
      var day = num(mget(entry, "day", 0), 0);
      if (day !== currentDay) {
        currentDay = day;
        var weekday = str(mget(entry, "weekday", ""), "");
        body.push(
          '<h3 class="xclpt-day">Day ' +
            day +
            (weekday ? ' <span class="xclpt-weekday">' + h.escapeHtml(weekday) + "</span>" : "") +
            "</h3>",
        );
      }
      body.push(row(entry, h));
    }

    out.push('<div class="xclpt-log">' + body.join("") + "</div>");
    return out.join("");
  }

  /* ---- interaction ----------------------------------------------------- */

  function mount(root, data, context) {
    function onClick(event) {
      var toggle = event.target.closest("[data-xclpt-toggle]");
      if (toggle) {
        var id = toggle.getAttribute("data-xclpt-toggle");
        expanded[id] = !expanded[id];
        context.refresh();
        return;
      }

      var filter = event.target.closest("[data-xclpt-filter]");
      if (filter) {
        var kind = filter.getAttribute("data-xclpt-filter");
        var value = filter.getAttribute("data-xclpt-value") || "";
        filters[kind] = filters[kind] === value && kind !== "solo" ? "" : value;
        context.refresh();
      }
    }

    /* Portrait paths can point at media a given install does not ship, so a
     * failed load falls back to the partner's initial. Capture phase, because
     * an image error event does not bubble. */
    function onError(event) {
      var img = event.target;
      if (!img || img.tagName !== "IMG" || !img.hasAttribute("data-xclpt-initial")) {
        return;
      }
      var holder = img.parentNode;
      if (!holder) return;
      holder.classList.add("xclpt-portrait-blank");
      holder.textContent = img.getAttribute("data-xclpt-initial") || "?";
    }

    root.addEventListener("click", onClick);
    root.addEventListener("error", onError, true);

    return function cleanup() {
      root.removeEventListener("click", onClick);
      root.removeEventListener("error", onError, true);
    };
  }

  /* ---- placement ------------------------------------------------------- */

  var observer = null;

  function reposition(bar) {
    if (!bar) return;
    var mine = bar.querySelector('[data-tab="' + TAB_ID + '"]');
    var anchor = bar.querySelector('[data-tab="' + ANCHOR_TAB + '"]');
    if (!mine || !anchor) return;
    if (anchor.nextElementSibling === mine) return;
    anchor.parentNode.insertBefore(mine, anchor.nextSibling);
  }

  function watchTabBar() {
    if (observer || !window.MutationObserver || !document.body) return;

    observer = new MutationObserver(function () {
      var bar = document.querySelector(".xcl-cd-modal .xcl-cd-tabbar");
      if (bar) reposition(bar);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  /* ---- registration ---------------------------------------------------- */

  function definition() {
    return {
      id: TAB_ID,
      label: "Partners",
      icon: "📓",
      order: 10,
      count: function () {
        return entries().length || "";
      },
      render: render,
      mount: mount,
    };
  }

  function register(tries) {
    var dossier = window.XCLCharacterDossier;
    if (dossier && typeof dossier.registerTab === "function") {
      dossier.registerTab(definition());
      watchTabBar();
      return;
    }
    /* The dossier script may not have run yet, and on an older base it may
     * never appear. Either way the rest of the mod keeps working. */
    if (tries > 0) {
      window.setTimeout(function () {
        register(tries - 1);
      }, 100);
    }
  }

  NS.tab = { id: TAB_ID, register: register, reposition: reposition };

  try {
    register(40);
  } catch (error) {
    try {
      console.error("[Partners] tab registration failed", error);
    } catch (ignored) {
      /* No console in this host. */
    }
  }

  /* ---- styles ---------------------------------------------------------- */

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    var css = [
      ".xcl-cd-modal .xclpt-filters { display:flex; flex-direction:column; gap:.4rem; margin:.2rem 0 .9rem; }",
      ".xcl-cd-modal .xclpt-filter-line { display:flex; flex-wrap:wrap; gap:.35rem; }",
      ".xcl-cd-modal .xclpt-filter { flex:0 0 auto; padding:.28rem .6rem; font-size:.76rem; border-radius:999px; cursor:pointer; border:max(.15vmin,1px) solid rgba(255,255,255,.14); background:rgba(255,255,255,.05); color:var(--theme-text-color,#f0f8e6); }",
      ".xcl-cd-modal .xclpt-filter:hover { background:var(--theme-highlight-color,#d8bfd8); color:var(--theme-background-color,#74569b); }",
      ".xcl-cd-modal .xclpt-filter.is-active { background:linear-gradient(180deg, rgba(255,228,196,.22), rgba(255,255,255,.08)); border-color:bisque; color:bisque; }",
      ".xcl-cd-modal .xclpt-day { margin:1rem 0 .45rem; font-size:.82rem; letter-spacing:.04em; text-transform:uppercase; opacity:.75; }",
      ".xcl-cd-modal .xclpt-day:first-child { margin-top:.2rem; }",
      ".xcl-cd-modal .xclpt-weekday { opacity:.6; text-transform:none; letter-spacing:0; }",
      ".xcl-cd-modal .xclpt-row { margin:0 0 .5rem; padding:.6rem .7rem; border-radius:var(--border-radius-xcl-lg); border:max(.15vmin,1px) solid rgba(255,255,255,.1); background:rgba(255,255,255,.045); }",
      ".xcl-cd-modal .xclpt-row.is-open { background:rgba(255,255,255,.07); border-color:rgba(255,228,196,.35); }",
      ".xcl-cd-modal .xclpt-row-main { display:flex; align-items:flex-start; gap:.65rem; }",
      ".xcl-cd-modal .xclpt-portrait { flex:0 0 auto; width:3rem; height:3rem; border-radius:var(--border-radius-xcl-lg); overflow:hidden; background:rgba(0,0,0,.25); display:flex; align-items:center; justify-content:center; font-size:1.1rem; color:var(--theme-highlight-color,#d8bfd8); }",
      ".xcl-cd-modal .xclpt-portrait img { width:100%; height:100%; object-fit:cover; display:block; }",
      ".xcl-cd-modal .xclpt-portrait-solo { font-size:1.2rem; opacity:.6; }",
      ".xcl-cd-modal .xclpt-row-text { flex:1 1 auto; min-width:0; }",
      ".xcl-cd-modal .xclpt-row-head { font-size:.82rem; opacity:.85; margin-bottom:.2rem; }",
      ".xcl-cd-modal .xclpt-sep { opacity:.4; margin:0 .35rem; }",
      ".xcl-cd-modal .xclpt-place { opacity:.75; }",
      ".xcl-cd-modal .xclpt-row-prose { margin:0; font-size:.9rem; line-height:1.45; }",
      ".xcl-cd-modal .xclpt-row-chips { display:flex; flex-wrap:wrap; gap:.25rem; margin-top:.35rem; }",
      ".xcl-cd-modal .xclpt-expand { flex:0 0 auto; align-self:center; min-width:1.9rem; min-height:1.9rem; border-radius:999px; cursor:pointer; border:max(.15vmin,1px) solid rgba(255,255,255,.14); background:rgba(255,255,255,.05); color:var(--theme-text-color,#f0f8e6); }",
      ".xcl-cd-modal .xclpt-expand:hover { background:var(--theme-highlight-color,#d8bfd8); color:var(--theme-background-color,#74569b); }",
      ".xcl-cd-modal .xclpt-row-detail { margin-top:.6rem; padding-top:.55rem; border-top:max(.12vmin,1px) solid rgba(255,255,255,.1); }",
    ].join("\n");

    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  try {
    injectStyles();
  } catch (error) {
    /* Styling is a nicety; the tab still renders without it. */
  }
})();
