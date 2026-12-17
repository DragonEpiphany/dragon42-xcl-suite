;/* Nyx's Tarot - the collection: boosters, owned cards, the custom deck.

   Owned cards live in two Harlowe arrays of ids "<theme>-<nn>": $xnyx_cards
   (standard prints) and $xnyx_holos (holographic prints), duplicates allowed.
   The custom deck is $xnyx_slots, a datamap keyed "00".."21" whose values are
   0 (empty) or a datamap (deck, holo). A theme is complete when all 22 arcana
   are held in it in either finish; complete themes are derived here, never
   stored. Arrays and maps are mutated in place, which Harlowe sees (they are
   passed by reference), and nested values are written as real Maps.

   The "Your cards" screen is rendered by this file into a container a passage
   prints, and re-rendered in place on every click. A theme the player holds
   every missing arcana of offers a one-click fill, so finishing a deck from a
   sealed purchase is not twenty-two clicks. Loads after xnyx-cards.js
   (data) and before xnyx-viewer.js; the viewer is only needed at click time. */
(function () {
  "use strict";
  try {
    const ROOT = typeof window !== "undefined" ? window : globalThis;
    const NS = (ROOT.XNyx = ROOT.XNyx || {});

    /* ── Tiers (tuning numbers) ──────────────────────────────────────────── */
    const TIERS = {
      bronze: { key: "bronze", label: "Bronze booster", price: 50, cards: 3, holo: 0.05, guaranteeNew: false, guaranteeHolo: false,
        blurb: "Three cards from the whole tray. Mostly what you'd expect; occasionally not." },
      silver: { key: "silver", label: "Silver booster", price: 120, cards: 5, holo: 0.15, guaranteeNew: true, guaranteeHolo: false,
        blurb: "Five cards, and one of them an arcana you don't hold yet, while any are left." },
      gold: { key: "gold", label: "Gold booster", price: 250, cards: 7, holo: 0.40, guaranteeNew: false, guaranteeHolo: true,
        blurb: "Seven cards, and at least one of them catches the light. The rest often do too, darling." },
    };
    const SELL = { standard: 10, holo: 40 };
    const DECK_PRICE = 2200;

    /* ── Helpers ─────────────────────────────────────────────────────────── */
    function api() { return ROOT.XLowe || ROOT.Harlowe || null; }
    function hv(name) {
      try { const a = api(); return a && typeof a.variable === "function" ? a.variable(name) : undefined; } catch (e) { return undefined; }
    }
    function setv(name, value) {
      try { const a = api(); if (a && typeof a.variable === "function") a.variable(name, value); } catch (e) {}
    }
    function arrVar(name) {
      let v = hv(name);
      if (!Array.isArray(v)) { v = []; setv(name, v); v = hv(name); }
      return Array.isArray(v) ? v : [];
    }
    function cards() { return arrVar("$xnyx_cards"); }
    function holos() { return arrVar("$xnyx_holos"); }
    function slotsMap() {
      let m = hv("$xnyx_slots");
      if (!(m instanceof Map)) { m = new Map(); setv("$xnyx_slots", m); m = hv("$xnyx_slots"); }
      return m instanceof Map ? m : new Map();
    }
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function rnd(n) { return Math.floor(Math.random() * n); }
    function esc(v) {
      return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    }
    function countIn(arr, id) { let c = 0; for (let i = 0; i < arr.length; i++) if (arr[i] === id) c++; return c; }
    function id(theme, n) { return String(theme) + "-" + pad(Number(n)); }
    function parts(cardId) { return NS.holoParts ? NS.holoParts(cardId) : null; }

    /* ── Ownership ───────────────────────────────────────────────────────── */
    function owned(theme, n, finish) {
      const cid = id(theme, n);
      if (finish === "holo") return countIn(holos(), cid);
      if (finish === "standard") return countIn(cards(), cid);
      return countIn(cards(), cid) + countIn(holos(), cid);
    }
    function ownsArcana(n) {
      const decks = NS.availableDecks ? NS.availableDecks() : [];
      return decks.some((d) => owned(d.slug, n) > 0);
    }
    function themeComplete(theme) {
      for (let n = 0; n < 22; n++) if (owned(theme, n) === 0) return false;
      return true;
    }
    function themeCount(theme) {
      let c = 0;
      for (let n = 0; n < 22; n++) if (owned(theme, n) > 0) c++;
      return c;
    }
    function completeThemes() {
      return (NS.availableDecks ? NS.availableDecks() : []).filter((d) => themeComplete(d.slug)).map((d) => d.slug);
    }
    function themesWithCards() {
      return (NS.availableDecks ? NS.availableDecks() : []).filter((d) => themeCount(d.slug) > 0).map((d) => d.slug);
    }
    function totalOwned() {
      const seen = new Set();
      cards().forEach((c) => seen.add(c));
      holos().forEach((c) => seen.add(c));
      return seen.size;
    }
    function addCard(theme, n, holo) {
      (holo ? holos() : cards()).push(id(theme, n));
    }
    function addTheme(theme) {
      for (let n = 0; n < 22; n++) addCard(theme, n, false);
    }
    // Old full-deck purchases become 22 standard cards each, once.
    function convertOldDecks() {
      const old = hv("$xnyx_decks");
      if (!Array.isArray(old) || old.length === 0) return 0;
      const n = old.length;
      old.forEach((slug) => { if (NS.deckBySlug && NS.deckBySlug(slug)) addTheme(slug); });
      old.length = 0;
      return n;
    }

    /* ── Boosters ────────────────────────────────────────────────────────── */
    function pool() {
      return NS.availableDecks ? NS.availableDecks().map((d) => d.slug) : [];
    }
    function randomPull(holo) {
      const decks = pool();
      if (!decks.length) return null;
      return { deck: decks[rnd(decks.length)], n: rnd(22), holo: !!holo };
    }
    function randomNewArcanaPull(holo) {
      const missing = [];
      for (let n = 0; n < 22; n++) if (!ownsArcana(n)) missing.push(n);
      if (!missing.length) return randomPull(holo);
      const decks = pool();
      if (!decks.length) return null;
      return { deck: decks[rnd(decks.length)], n: missing[rnd(missing.length)], holo: !!holo };
    }
    // Opens a booster: writes the cards to the collection and returns the pulls
    // as strings "deck|nn|holo|new" for the passage to keep in $xnyx_pulls.
    function openBooster(tierKey) {
      const tier = TIERS[String(tierKey)];
      if (!tier || !pool().length) return [];
      const pulls = [];
      for (let i = 0; i < tier.cards; i++) {
        const holo = Math.random() < tier.holo;
        const p = i === 0 && tier.guaranteeNew ? randomNewArcanaPull(holo) : randomPull(holo);
        if (p) pulls.push(p);
      }
      if (tier.guaranteeHolo && pulls.length && !pulls.some((p) => p.holo)) pulls[rnd(pulls.length)].holo = true;
      const out = [];
      pulls.forEach((p) => {
        const isNew = owned(p.deck, p.n) === 0;
        const newFinish = owned(p.deck, p.n, p.holo ? "holo" : "standard") === 0;
        addCard(p.deck, p.n, p.holo);
        out.push([p.deck, pad(p.n), p.holo ? "1" : "0", isNew ? "1" : newFinish ? "2" : "0"].join("|"));
      });
      return out;
    }

    /* ── Duplicates ──────────────────────────────────────────────────────── */
    // Every card held more than once, as "deck|nn|holo|count", holos first.
    function duplicates() {
      const out = [];
      [["1", holos()], ["0", cards()]].forEach(([h, arr]) => {
        const seen = new Map();
        arr.forEach((c) => seen.set(c, (seen.get(c) || 0) + 1));
        Array.from(seen.entries()).filter(([, c]) => c > 1).sort().forEach(([c, count]) => {
          const p = parts(c);
          if (p) out.push([p.deck.slug, pad(p.card.n), h, String(count)].join("|"));
        });
      });
      return out;
    }
    // Removes one copy (never the last) and returns the price paid, 0 if nothing sold.
    function sellOne(theme, n, holo) {
      const arr = holo ? holos() : cards();
      const cid = id(theme, n);
      if (countIn(arr, cid) < 2) return 0;
      const i = arr.lastIndexOf(cid);
      if (i < 0) return 0;
      arr.splice(i, 1);
      return holo ? SELL.holo : SELL.standard;
    }
    function sellAllDuplicates() {
      let total = 0;
      let sold = 0;
      duplicates().forEach((d) => {
        const [theme, nn, h, count] = d.split("|");
        for (let k = 1; k < Number(count); k++) { const paid = sellOne(theme, Number(nn), h === "1"); if (paid) { total += paid; sold++; } }
      });
      return [total, sold];
    }

    /* ── The custom deck ─────────────────────────────────────────────────── */
    function slot(n) {
      const v = slotsMap().get(pad(n));
      if (v instanceof Map && v.get("deck")) return { deck: String(v.get("deck")), holo: !!v.get("holo") };
      return null;
    }
    function setSlot(n, theme, holo) {
      const m = slotsMap();
      if (!theme) { m.set(pad(n), 0); return; }
      if (owned(theme, n, holo ? "holo" : "standard") === 0) return;
      m.set(pad(n), new Map([["deck", String(theme)], ["holo", !!holo]]));
    }
    // Drop any slot whose card is no longer owned (sold, or its pack uninstalled).
    function pruneSlots() {
      for (let n = 0; n < 22; n++) {
        const s = slot(n);
        if (s && (owned(s.deck, n, s.holo ? "holo" : "standard") === 0 || !(NS.deckAvailable && NS.deckAvailable(NS.deckBySlug(s.deck))))) setSlot(n, null);
      }
    }
    function filledSlots() { let c = 0; for (let n = 0; n < 22; n++) if (slot(n)) c++; return c; }
    // Fill every empty slot from one theme, preferring a holographic print when
    // the player holds one. Returns how many slots it filled.
    function fillFrom(theme) {
      theme = String(theme || "");
      if (!NS.deckBySlug || !NS.deckBySlug(theme)) return 0;
      let filled = 0;
      for (let n = 0; n < 22; n++) {
        if (slot(n)) continue;
        if (owned(theme, n, "holo") > 0) { setSlot(n, theme, true); filled++; }
        else if (owned(theme, n, "standard") > 0) { setSlot(n, theme, false); filled++; }
      }
      return filled;
    }
    function clearSlots() { const m = slotsMap(); for (let n = 0; n < 22; n++) m.set(pad(n), 0); }
    function deckComplete() { return filledSlots() === 22; }
    function deckAllHolo() { for (let n = 0; n < 22; n++) { const s = slot(n); if (!s || !s.holo) return false; } return true; }

    // The decks the player can draw from tonight: "custom" and every complete theme.
    function deckOptions() {
      const out = [];
      if (deckComplete()) out.push("custom");
      completeThemes().forEach((t) => out.push("theme:" + t));
      return out;
    }
    function deckLabel(key) {
      key = String(key || "");
      if (key === "custom") return "Your deck";
      if (key.indexOf("theme:") === 0) { const d = NS.deckBySlug && NS.deckBySlug(key.slice(6)); return d ? d.label + " deck" : ""; }
      return "";
    }
    function deckBack(key) {
      key = String(key || "");
      if (key === "custom") { const s = slot(0); return s ? s.deck : (completeThemes()[0] || (pool()[0] || "")); }
      return key.indexOf("theme:") === 0 ? key.slice(6) : "";
    }
    // Which physical card comes up for arcana n in this deck: "theme|holo".
    function drawCard(key, n) {
      key = String(key || "");
      n = Number(n);
      if (key === "custom") { const s = slot(n); return s ? s.deck + "|" + (s.holo ? "1" : "0") : ""; }
      if (key.indexOf("theme:") === 0) { const t = key.slice(6); return t + "|" + (owned(t, n, "holo") > 0 ? "1" : "0"); }
      return "";
    }
    function deckHoloCount(key) {
      key = String(key || "");
      let c = 0;
      if (key === "custom") { for (let n = 0; n < 22; n++) { const s = slot(n); if (s && s.holo) c++; } return c; }
      if (key.indexOf("theme:") === 0) { const t = key.slice(6); for (let n = 0; n < 22; n++) if (owned(t, n, "holo") > 0) c++; }
      return c;
    }

    /* ── HTML: booster pulls, deck thumbs, the builder ───────────────────── */
    function thumbSrc(theme, n) { return "img/xnyx/" + theme + "/" + (NS.card ? NS.card(n).file : pad(n) + ".png").replace(/\.png$/, "-thumb.jpg"); }
    function cardThumb(theme, n, holo, badges, extraClass) {
      const c = NS.card ? NS.card(n) : null;
      return "<div class=\"xnyx-thumb" + (holo ? " is-holo" : "") + (extraClass ? " " + extraClass : "") + "\" data-xnyx-deck=\"" + esc(theme) + "\" data-xnyx-card=\"" + esc(pad(n)) + "\"" + (holo ? " data-xnyx-holo=\"1\"" : "") + ">" +
        "<img src=\"" + esc(thumbSrc(theme, n)) + "\" alt=\"" + esc(c ? c.name : "") + "\" loading=\"lazy\">" +
        (holo ? "<div class=\"xnyx-holo\"></div>" : "") + (badges || "") + "</div>" +
        "<span class=\"xnyx-thumb-label\">" + esc(c ? c.numeral + " " + c.name : "") + "</span>";
    }
    function pullsHtml(pulls) {
      if (!Array.isArray(pulls) || !pulls.length) return "";
      return "<div class=\"xnyx-grid xnyx-pulls\">" + pulls.map((p) => {
        const [theme, nn, h, isNew] = String(p).split("|");
        const d = NS.deckBySlug ? NS.deckBySlug(theme) : null;
        const badge = isNew === "1" ? "<span class=\"xnyx-badge is-new\">NEW</span>" : isNew === "2" ? "<span class=\"xnyx-badge is-newfinish\">NEW FINISH</span>" : "";
        return "<div>" + cardThumb(theme, Number(nn), h === "1", badge) + "<span class=\"xnyx-thumb-label\">" + esc(d ? d.label : theme) + "</span></div>";
      }).join("") + "</div>";
    }
    // 22 thumbs for a deck option: the custom deck's slots, or a theme with unowned cards dimmed.
    function deckThumbsHtml(key) {
      key = String(key || "");
      const out = [];
      for (let n = 0; n < 22; n++) {
        if (key === "custom") {
          const s = slot(n);
          out.push("<div>" + (s ? cardThumb(s.deck, n, s.holo) : emptySlot(n)) + "</div>");
        } else {
          const t = key.indexOf("theme:") === 0 ? key.slice(6) : key;
          const have = owned(t, n);
          out.push("<div>" + cardThumb(t, n, owned(t, n, "holo") > 0, have > 1 ? "<span class=\"xnyx-badge\">x" + have + "</span>" : "", have ? "" : "is-missing") + "</div>");
        }
      }
      return "<div class=\"xnyx-grid\">" + out.join("") + "</div>";
    }
    function emptySlot(n) {
      const c = NS.card ? NS.card(n) : null;
      return "<div class=\"xnyx-thumb is-empty\" data-xnyx-slot=\"" + pad(n) + "\"><span class=\"xnyx-empty-text\">" + esc(c ? c.numeral : "") + "<br>" + esc(c ? c.name : "") + "</span></div>" +
        "<span class=\"xnyx-thumb-label\">empty</span>";
    }

    // The builder: printed as an empty container by "xnyx cards", filled here.
    const view = { picking: null, theme: null };
    function builderHtml() {
      pruneSlots();
      const filled = filledSlots();
      const parts = [];
      parts.push("<div class=\"xnyx-section-head\">Your deck <span class=\"xnyx-count\">" + filled + " of 22</span></div>");
      parts.push("<div class=\"xnyx-hint\">" + (filled === 22 ? "Complete. It can be drawn from tonight." : "Click a slot and choose a card you own of that arcana. It draws once every slot is filled.") + "</div>");
      const slotsHtml = [];
      for (let n = 0; n < 22; n++) {
        const s = slot(n);
        const sel = view.picking === n ? " is-picking" : "";
        slotsHtml.push("<div class=\"xnyx-slot" + sel + "\" data-xnyx-slot=\"" + pad(n) + "\">" + (s ? cardThumb(s.deck, n, s.holo, "", "is-slot") : emptySlot(n)) + "</div>");
      }
      parts.push("<div class=\"xnyx-grid xnyx-slots\">" + slotsHtml.join("") + "</div>");
      // Quick fills: any theme the player holds enough of to finish the deck in one go.
      const fillable = (NS.availableDecks ? NS.availableDecks() : []).filter((d) => {
        for (let n = 0; n < 22; n++) if (!slot(n) && owned(d.slug, n) === 0) return false;
        return filled < 22;
      });
      if (fillable.length || filled > 0) {
        parts.push("<div class=\"xnyx-booster-actions\">" +
          fillable.map((d) => "<button type=\"button\" class=\"buttonlink\" data-xnyx-fill=\"" + esc(d.slug) + "\">Fill the rest from " + esc(d.label) + "</button>").join("") +
          (filled > 0 ? "<button type=\"button\" class=\"buttonlink\" data-xnyx-empty=\"1\">Empty the deck</button>" : "") +
          "</div>");
      }
      if (view.picking !== null) {
        const n = view.picking;
        const c = NS.card ? NS.card(n) : null;
        const choices = [];
        (NS.availableDecks ? NS.availableDecks() : []).forEach((d) => {
          if (owned(d.slug, n, "standard") > 0) choices.push({ deck: d.slug, holo: false });
          if (owned(d.slug, n, "holo") > 0) choices.push({ deck: d.slug, holo: true });
        });
        parts.push("<div class=\"xnyx-section-head\">Choose your " + esc(c ? c.name : "card") + " <span class=\"xnyx-count\">" + choices.length + " owned</span> <button type=\"button\" class=\"buttonlink xnyx-pick-clear\" data-xnyx-clear=\"" + pad(n) + "\">Clear slot</button> <button type=\"button\" class=\"buttonlink\" data-xnyx-close=\"1\">Close</button></div>");
        if (!choices.length) parts.push("<div class=\"xnyx-hint\">You hold no " + esc(c ? c.name : "") + " in any theme yet. Boosters, or a sealed deck, at Nyx's counter.</div>");
        parts.push("<div class=\"xnyx-grid xnyx-choices\">" + choices.map((ch) => {
          const d = NS.deckBySlug(ch.deck);
          const cur = slot(n);
          const isCur = cur && cur.deck === ch.deck && cur.holo === ch.holo;
          return "<div class=\"xnyx-choice" + (isCur ? " is-current" : "") + "\" data-xnyx-choose=\"" + esc(ch.deck) + "|" + (ch.holo ? "1" : "0") + "\">" + cardThumb(ch.deck, n, ch.holo, "", "is-choice") + "<span class=\"xnyx-thumb-label\">" + esc(d ? d.label : ch.deck) + (ch.holo ? " (holo)" : "") + "</span></div>";
        }).join("") + "</div>");
      }
      // Collection, one theme at a time.
      const themes = themesWithCards();
      if (themes.length) {
        if (!view.theme || themes.indexOf(view.theme) < 0) view.theme = themes[0];
        parts.push("<div class=\"xnyx-section-head\">Your cards <span class=\"xnyx-count\">" + totalOwned() + " of " + (pool().length * 22) + "</span></div>");
        parts.push("<div class=\"xnyx-theme-tabs\">" + themes.map((t) => {
          const d = NS.deckBySlug(t);
          return "<button type=\"button\" class=\"buttonlink xnyx-tab" + (t === view.theme ? " is-active" : "") + "\" data-xnyx-theme=\"" + esc(t) + "\">" + esc(d ? d.label : t) + " " + themeCount(t) + "/22" + (themeComplete(t) ? " ✓" : "") + "</button>";
        }).join("") + "</div>");
        parts.push(deckThumbsHtml("theme:" + view.theme));
        parts.push("<div class=\"xnyx-hint\">Click a card to hold it. Complete a theme and it becomes a deck of its own.</div>");
      } else {
        parts.push("<div class=\"xnyx-hint\">No cards yet. Nyx sells boosters and sealed decks at her counter in Mutatio.</div>");
      }
      return parts.join("");
    }
    function renderBuilder(root) {
      root.innerHTML = builderHtml();
    }
    function mountBuilders(scope) {
      (scope && scope.querySelectorAll ? scope : document).querySelectorAll(".xnyx-builder:not([data-xnyx-mounted])").forEach((el) => {
        el.setAttribute("data-xnyx-mounted", "1");
        view.picking = null;
        renderBuilder(el);
      });
    }
    document.addEventListener("click", function (e) {
      const t = e.target;
      if (!t || !t.closest) return;
      const root = t.closest(".xnyx-builder");
      if (!root) return;
      const slotEl = t.closest("[data-xnyx-slot]");
      const chooseEl = t.closest("[data-xnyx-choose]");
      const clearEl = t.closest("[data-xnyx-clear]");
      const closeEl = t.closest("[data-xnyx-close]");
      const themeEl = t.closest("[data-xnyx-theme]");
      const fillEl = t.closest("[data-xnyx-fill]");
      const emptyEl = t.closest("[data-xnyx-empty]");
      if (chooseEl && view.picking !== null) {
        const [deck, h] = chooseEl.getAttribute("data-xnyx-choose").split("|");
        setSlot(view.picking, deck, h === "1");
        view.picking = null;
      } else if (clearEl) {
        setSlot(Number(clearEl.getAttribute("data-xnyx-clear")), null);
        view.picking = null;
      } else if (closeEl) {
        view.picking = null;
      } else if (slotEl && slotEl.closest(".xnyx-slots")) {
        const n = Number(slotEl.getAttribute("data-xnyx-slot"));
        view.picking = view.picking === n ? null : n;
      } else if (fillEl) {
        fillFrom(fillEl.getAttribute("data-xnyx-fill"));
        view.picking = null;
      } else if (emptyEl) {
        clearSlots();
        view.picking = null;
      } else if (themeEl) {
        view.theme = themeEl.getAttribute("data-xnyx-theme");
      } else {
        return; // a collection thumb: the viewer's own handler opens the modal
      }
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
      renderBuilder(root);
      try { setv("$xnyx_deck_filled", filledSlots()); } catch (_) {}
    }, true);
    try {
      const a = api();
      if (a && typeof a.onRender === "function") a.onRender(function (d) { try { mountBuilders(d && d.nodes && d.nodes[0] && d.nodes[0].querySelectorAll ? document : document); } catch (_) {} });
      else document.addEventListener("xlowe:render", function () { mountBuilders(document); });
    } catch (e) {}
    document.addEventListener("click", function () { setTimeout(function () { mountBuilders(document); }, 0); }, true);

    /* ── Exports and macros ──────────────────────────────────────────────── */
    NS.TIERS = TIERS;
    NS.owned = owned;
    NS.ownsArcana = ownsArcana;
    NS.themeComplete = themeComplete;
    NS.themeCount = themeCount;
    NS.completeThemes = completeThemes;
    NS.openBooster = openBooster;
    NS.duplicates = duplicates;
    NS.sellOne = sellOne;
    NS.slot = slot;
    NS.setSlot = setSlot;
    NS.deckComplete = deckComplete;
    NS.fillFrom = fillFrom;
    NS.clearSlots = clearSlots;
    NS.deckOptions = deckOptions;
    NS.drawCard = drawCard;
    NS.convertOldDecks = convertOldDecks;
    NS.addTheme = addTheme;
    NS.builderHtml = builderHtml;

    /* Registered below through GE.registerMacroOnce. Listed here literally so the
       xcl-mod-verification macro checker can harvest the names:
         Harlowe.macro("xnyx_tier")
         Harlowe.macro("xnyx_tiers")
         Harlowe.macro("xnyx_open_booster")
         Harlowe.macro("xnyx_pulls_html")
         Harlowe.macro("xnyx_owned")
         Harlowe.macro("xnyx_theme_count")
         Harlowe.macro("xnyx_theme_complete")
         Harlowe.macro("xnyx_complete_themes")
         Harlowe.macro("xnyx_total_owned")
         Harlowe.macro("xnyx_add_theme")
         Harlowe.macro("xnyx_convert_decks")
         Harlowe.macro("xnyx_duplicates")
         Harlowe.macro("xnyx_sell_one")
         Harlowe.macro("xnyx_sell_all")
         Harlowe.macro("xnyx_sell_price")
         Harlowe.macro("xnyx_deck_price")
         Harlowe.macro("xnyx_deck_options")
         Harlowe.macro("xnyx_deck_label")
         Harlowe.macro("xnyx_deck_back")
         Harlowe.macro("xnyx_deck_holos")
         Harlowe.macro("xnyx_draw_card")
         Harlowe.macro("xnyx_deck_thumbs")
         Harlowe.macro("xnyx_builder")
         Harlowe.macro("xnyx_deck_filled")
         Harlowe.macro("xnyx_fill_from")
         Harlowe.macro("xnyx_clear_slots")
         Harlowe.macro("xnyx_deck_all_holo")
    */
    const MACROS = {
      // (xnyx_tiers:) tier keys; (xnyx_tier: key, "label"|"price"|"cards"|"blurb"|"holo")
      xnyx_tiers: function () { return Object.keys(TIERS); },
      xnyx_tier: function (key, field) {
        const t = TIERS[String(key)];
        if (!t) return field === "price" || field === "cards" || field === "holo" ? 0 : "";
        return field === "price" ? t.price : field === "cards" ? t.cards : field === "holo" ? Math.round(t.holo * 100) : field === "blurb" ? t.blurb : t.label;
      },
      // (xnyx_open_booster: key) writes the cards and returns the pulls as strings
      xnyx_open_booster: function (key) { return openBooster(key); },
      // (xnyx_pulls_html: pulls) the pulled cards as thumbs with badges
      xnyx_pulls_html: function (pulls) { return pullsHtml(pulls); },
      // (xnyx_owned: theme, n) copies in either finish; (xnyx_owned: theme, n, "holo"|"standard")
      xnyx_owned: function (theme, n, finish) { return owned(theme, n, finish); },
      xnyx_theme_count: function (theme) { return themeCount(theme); },
      xnyx_theme_complete: function (theme) { return themeComplete(theme); },
      xnyx_complete_themes: function () { return completeThemes(); },
      xnyx_total_owned: function () { return totalOwned(); },
      // (xnyx_add_theme: slug) a sealed deck: all 22 standard cards
      xnyx_add_theme: function (slug) { addTheme(slug); return ""; },
      // (xnyx_convert_decks:) old $xnyx_decks purchases into cards; returns how many decks converted
      xnyx_convert_decks: function () { return convertOldDecks(); },
      // (xnyx_duplicates:) "deck|nn|holo|count" for every card held more than once
      xnyx_duplicates: function () { return duplicates(); },
      // (xnyx_sell_one: theme, n, holo) removes one copy, never the last; returns the price or 0
      xnyx_sell_one: function (theme, n, holo) { return sellOne(theme, n, !!holo); },
      // (xnyx_sell_all:) sells every duplicate; returns (a: total, count)
      xnyx_sell_all: function () { return sellAllDuplicates(); },
      xnyx_sell_price: function (holo) { return holo ? SELL.holo : SELL.standard; },
      xnyx_deck_price: function () { return DECK_PRICE; },
      // (xnyx_deck_options:) "custom" and "theme:<slug>" for every deck that can be drawn tonight
      xnyx_deck_options: function () { return deckOptions(); },
      xnyx_deck_label: function (key) { return deckLabel(key); },
      xnyx_deck_back: function (key) { return deckBack(key); },
      xnyx_deck_holos: function (key) { return deckHoloCount(key); },
      // (xnyx_draw_card: key, n) "theme|holo" for the card that comes up for arcana n
      xnyx_draw_card: function (key, n) { return drawCard(key, n); },
      // (xnyx_deck_thumbs: key) 22 thumbs for the deck (custom slots, or a theme with gaps dimmed)
      xnyx_deck_thumbs: function (key) { return deckThumbsHtml(key); },
      // (xnyx_builder:) the container the JS fills with the deck builder and collection
      xnyx_builder: function () { pruneSlots(); return "<div class=\"xnyx-builder\"></div>"; },
      xnyx_deck_filled: function () { pruneSlots(); return filledSlots(); },
      // (xnyx_fill_from: theme) fills every empty slot from that theme, holo first;
      // returns how many it filled. (xnyx_clear_slots:) empties the deck.
      xnyx_fill_from: function (theme) { return fillFrom(theme); },
      xnyx_clear_slots: function () { clearSlots(); return ""; },
      xnyx_deck_all_holo: function () { return deckComplete() && deckAllHolo(); },
    };
    Object.keys(MACROS).forEach((name) => {
      if (ROOT.GE && typeof ROOT.GE.registerMacroOnce === "function") ROOT.GE.registerMacroOnce(name, MACROS[name]);
      else if (ROOT.Harlowe && typeof ROOT.Harlowe.macro === "function") { try { ROOT.Harlowe.macro(name, MACROS[name]); } catch (e) {} }
    });
  } catch (e) {
    try { console.error("[Nyx's Tarot] xnyx-collection.js failed to load", e); } catch (_) {}
  }
})();
