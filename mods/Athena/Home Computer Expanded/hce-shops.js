;/* Home Computer Expanded: Bonwit Teller, Serendipity Comics, Neon Desires, Scentsibility, Mind Games and Summer City Stereo online (DESIGN.md 4.8).

   Two jobs. Macros the twee reads its catalogues through, so nothing is copied into save state:
     (hce_bonwit_catalog:)        every outfit on Bonwit's floor, the rack GE.BonwitTeller sells from
     (hce_bonwit_price: id)       the counter price today (Pink Privilege included)
     (hce_bonwit_can:)            "" when the shop will serve you, else the reason (Bonwit fits women only)
     (hce_cards: ids)             the day's second-hand cards from GE.trading_card_database
   And the stages: a jewel case for a porn disk (`.hce-sd-disk`), a card in a toploader (`.hce-sd-card`)
   every Neon Desires item on Candy's counter (`.hce-nd-stage`), a Scentsibility bottle (`.hce-sc-stage`)
   a Mind Games case or the joystick (`.hce-mg-stage`), and a Summer City Stereo cassette or the SC-30
   (`.hce-ss-stage`), drawn with three.js through the pharmacy's loader. Bonwit has no stage on purpose
   (Athena: the outfit image with the Summer City ID line, nothing rendered).
   Everything is guarded: a missing base API renders an empty rack, never an error. */
(function () {
  "use strict";
  try {
    const ROOT = window;
    function H() { return ROOT.XLowe || ROOT.Harlowe; }
    function hv(name, fallback) { try { const v = H().variable(name.charAt(0) === "$" ? name : "$" + name); return v == null ? fallback : v; } catch (e) { return fallback; } }
    function m(obj) { return new Map(Object.entries(obj)); }
    function get(c, k) { return typeof c.get === "function" ? c.get(k) : c[k]; }

    /* ---------------- Bonwit Teller ---------------- */
    function bt() { return ROOT.GE && ROOT.GE.BonwitTeller; }
    function outfitParts(id) {
      if (ROOT.GE && typeof ROOT.GE.parseOutfitId === "function") {
        try { return ROOT.GE.parseOutfitId(id, { characterId: characterId() }); } catch (e) {}
      }
      const parts = String(id || "").split(" ");
      return { character: parts[0] || "", category: parts[1] || "", name: parts.slice(2).join(" ") };
    }
    function characterId() { const c = hv("character", null); return c && typeof c.get === "function" ? String(c.get("id") || "") : ""; }
    function outfitImage(id) { const p = outfitParts(id); return "img/characters/outfits/" + p.character + "/" + p.category + "/" + p.name + ".jpg"; }
    function bonwitCan() {
      const api = bt();
      if (!api) { return "Bonwit's site is down for the day."; }
      try {
        /* the counter's own rule, asked about any garment: the reason is the same for all of them */
        const ids = api.catalogIds();
        if (!ids.length) { return "Nothing on the floor today."; }
        const can = api.canBuy(ids[0]);
        if (!can.ok && /fitting|women/i.test(can.reason)) { return can.reason; }
      } catch (e) {}
      return "";
    }
    function bonwitCatalog() {
      const api = bt();
      if (!api) { return []; }
      let ids = [];
      try { ids = api.catalogIds() || []; } catch (e) { return []; }
      const owned = new Set(hv("outfit_inventory", []) || []);
      const out = [];
      ids.forEach(function (id) {
        let name = "", cat = "", price = 0, slut = 0, comfort = 0, tags = [], base = 0;
        try {
          name = String(api.outfitValue(id, "name", outfitParts(id).name) || outfitParts(id).name);
          cat = String(api.outfitValue(id, "category", outfitParts(id).category) || outfitParts(id).category);
          price = Number(api.price(id)) || 0;
          base = Number(api.outfitValue(id, "price", price)) || price;
          slut = Number(api.outfitValue(id, "sluttiness", 0)) || 0;
          comfort = Number(api.outfitValue(id, "comfort", 0)) || 0;
          tags = (api.outfitTags ? api.outfitTags(id) : api.outfitValue(id, "tags", [])) || [];
        } catch (e) { return; }
        out.push(m({ id: id, name: name, category: cat, price: price, base: base, sluttiness: slut, comfort: comfort, pink: !!(api.isPinkOutfit && api.isPinkOutfit(id)), owned: owned.has(id), img: outfitImage(id), tags: Array.isArray(tags) ? tags.slice() : [] }));
      });
      return out;
    }
    function bonwitPrice(id) { try { return Number(bt().price(String(id))) || 0; } catch (e) { return 0; } }

    /* ---------------- Serendipity ---------------- */
    function cardDb() {
      const db = ROOT.GE && ROOT.GE.trading_card_database;
      if (!db) { return []; }
      return Array.isArray(db) ? db : Array.from(db);
    }
    function cards(ids) {
      const want = Array.isArray(ids) ? ids.map(String) : [];
      const db = cardDb();
      const byId = {};
      db.forEach(function (c) { byId[String(get(c, "id"))] = c; });
      return want.map(function (id) {
        const c = byId[id];
        if (!c) { return m({ id: id, name: id, set: "", rarity: "", value: 0, price: 0, type: "normal", front: "img/tc/reverse.png", back: "img/tc/reverse.png", missing: true }); }
        const value = Number(get(c, "value")) || 0;
        return m({ id: id, base: String(get(c, "id_base") || ""), name: String(get(c, "name") || id), set: String(get(c, "set") || ""), rarity: String(get(c, "rarity") || ""),
          value: value, price: Math.ceil(1.5 * value), type: String(get(c, "type") || "normal"),
          front: String(get(c, "front src") || ("img/tc/" + get(c, "id_base") + (String(get(c, "type")) === "foil" ? ".mp4" : ".png"))), back: String(get(c, "back src") || "img/tc/reverse.png"), missing: false });
      });
    }

    function reg(name, fn) {
      if (ROOT.GE && typeof ROOT.GE.registerMacroOnce === "function") { ROOT.GE.registerMacroOnce(name, fn); }
      else if (ROOT.Harlowe && typeof ROOT.Harlowe.macro === "function") { try { ROOT.Harlowe.macro(name, fn); } catch (e) {} }
    }
    reg("hce_bonwit_catalog", bonwitCatalog);
    reg("hce_bonwit_price", bonwitPrice);
    reg("hce_bonwit_can", bonwitCan);
    reg("hce_cards", cards);

    /* ---------------- Blockbuster ---------------- */
    function movies() {
      const db = ROOT.GE && ROOT.GE.movie_database;
      if (!db) { return []; }
      const H = ROOT.XLowe || ROOT.Harlowe;
      function arr(name) { try { const v = H.variable(name); return Array.isArray(v) ? v.map(String) : []; } catch (e) { return []; } }
      const rented = arr("$movies_rented"), known = arr("$movies_known"), seen = arr("$movies_seen");
      const out = [];
      (Array.isArray(db) ? db : Array.from(db)).forEach(function (c) {
        const id = String(get(c, "id") || ""); if (!id) { return; }
        const pop = Number(get(c, "popularity")) || 0;
        const genre = get(c, "genre"); const genres = Array.isArray(genre) ? genre.map(String) : [];
        out.push(m({ id: id, title: String(get(c, "title") || id), year: String(get(c, "year") || ""), tagline: String(get(c, "tagline") || ""), genre: genres,
          popularity: pop, rating: Number(get(c, "rating")) || 0, hotness: Number(get(c, "hotness")) || 0, chills: Number(get(c, "chills")) || 0, thrills: Number(get(c, "thrills")) || 0,
          laughs: Number(get(c, "laughs")) || 0, cheese: Number(get(c, "cheese")) || 0, romance: Number(get(c, "romance")) || 0, manly: Number(get(c, "manly")) || 0, girly: Number(get(c, "girly")) || 0,
          price: pop > 8 ? 15 : pop > 6 ? 12 : pop > 3 ? 8 : 5, known: known.indexOf(id) >= 0, seen: seen.indexOf(id) >= 0, rented: rented.indexOf(id) >= 0,
          cover: "img/ui/items/vhs/" + id + "_a.jpg", back: "img/ui/items/vhs/" + id + "_b.jpg" }));
      });
      return out;
    }
    reg("hce_movies", movies);

    /* ---------------- Serendipity stages ---------------- */
    const CSS = `
/* Bonwit Teller: navy and gold over the pharmacy's page bones */
.hce-rx.hce-bt{background:#f7f4ee;color:#1d1a2b}
.hce-rx.hce-bt .hce-rx-logo i{background:#1d2a4a;color:#e9c46a;font-family:Georgia,"Times New Roman",serif;font-style:italic;box-shadow:0 6px 16px rgba(29,42,74,.3)}
.hce-rx.hce-bt .hce-rx-logo{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-weight:600}
.hce-rx.hce-bt tw-link:hover{background:#1d2a4a;color:#e9c46a}
.hce-rx.hce-bt .hce-rx-added{color:#1d2a4a}
.hce-rx-tabs{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:12px 0 16px}
.hce-rx-tabs tw-hook,.hce-rx-tabs tw-expression{display:contents}
.hce-rx .hce-rx-tabs tw-link,.hce-rx .hce-rx-tabs .hce-rx-tab-on{display:inline-block;padding:6px 12px;border-radius:999px;font:inherit;font-size:12.5px;font-weight:600;line-height:1.3;box-sizing:border-box;vertical-align:middle;text-shadow:none;box-shadow:none}
.hce-rx .hce-rx-tabs tw-link{background:#fff;color:#5d6078;border:1px solid #dfe2ee}
.hce-rx .hce-rx-tabs .hce-rx-tab-on{background:#ff4fa3;color:#fff;border:1px solid #ff4fa3}
.hce-rx.hce-bt .hce-rx-tabs .hce-rx-tab-on{background:#1d2a4a;color:#e9c46a;border-color:#1d2a4a}
.hce-rx.hce-sd .hce-rx-tabs .hce-rx-tab-on{background:#6a3fb5;color:#fff;border-color:#6a3fb5}
.hce-rx-banner{margin:10px 0 0;padding:10px 14px;border-radius:10px;background:#fff3cd;border:1px solid #f1d27a;color:#6b5210;font-size:13px}
.hce-bt-grid{grid-template-columns:repeat(auto-fill,minmax(170px,1fr))}
.hce-bt-photo{display:block;aspect-ratio:9/16;border-radius:8px;background:#e9e4d8 center top/cover no-repeat;box-shadow:0 8px 18px rgba(26,27,46,.08)}
.hce-bt-fitting{position:relative;border-radius:16px;overflow:hidden;background:#e9e4d8;box-shadow:0 18px 40px rgba(26,27,46,.12);aspect-ratio:9/16;max-height:calc(var(--hce-vh) - 220px)}
.hce-bt-fitting img{width:100%;height:100%;object-fit:cover;display:block;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important}
.hce-bt-fit-tag{position:absolute;left:14px;top:14px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#e9c46a;background:rgba(29,42,74,.9);padding:5px 9px;border-radius:6px}
.hce-bt-fit-note{position:absolute;left:0;right:0;bottom:0;padding:12px 14px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.7));color:#fff;font-size:12px}
/* Serendipity: Serra's purple */
/* Blockbuster Direct: the blue and yellow, a ticket-stub yellow for prices */
.hce-rx.hce-bb{background:#0b1f5c;color:#eef2ff}
.hce-rx.hce-bb .hce-rx-appbar{background:#08174a;border-bottom:3px solid #f6c300}
.hce-rx.hce-bb .hce-rx-logo{font-family:Impact,"Arial Black",sans-serif;font-weight:400;letter-spacing:.02em;font-style:italic;color:#f6c300}
.hce-rx.hce-bb .hce-rx-logo i{background:#f6c300;color:#0b1f5c;font-family:Impact,"Arial Black",sans-serif;font-style:normal;box-shadow:0 6px 16px rgba(246,195,0,.35);border-radius:6px;transform:skewX(-8deg)}
.hce-rx.hce-bb .hce-rx-logo small{color:#b7c3ee;font-family:system-ui,"Segoe UI",sans-serif;text-transform:none;letter-spacing:.02em;font-weight:600;font-style:normal}
.hce-rx.hce-bb tw-link{background:#f6c300;color:#0b1f5c}
.hce-rx.hce-bb tw-link:hover{background:#fff;color:#0b1f5c}
.hce-rx.hce-bb .hce-rx-nav tw-link{background:transparent;color:#b7c3ee}
.hce-rx.hce-bb .hce-rx-nav tw-link:hover{background:transparent;color:#fff;border-color:#2a4090}
.hce-rx.hce-bb .hce-rx-foot{border-top-color:#2a4090;color:#b7c3ee}
.hce-rx.hce-bb .hce-rx-h{color:#fff}
.hce-rx.hce-bb .hce-rx-h small,.hce-rx.hce-bb .hce-rx-muted,.hce-rx.hce-bb .hce-rx-eyebrow,.hce-rx.hce-bb .hce-rx-meta em,.hce-rx.hce-bb .hce-rx-fact span{color:#b7c3ee}
.hce-rx.hce-bb .hce-rx-card,.hce-rx.hce-bb .hce-rx-leaflet,.hce-rx.hce-bb .hce-rx-table,.hce-rx.hce-bb .hce-rx-order,.hce-rx.hce-bb .hce-rx-fact{background:#132a78;border-color:#2a4090}
.hce-rx.hce-bb .hce-rx-leaflet h1{color:#fff}
.hce-rx.hce-bb .hce-rx-table td{border-bottom-color:#2a4090}
.hce-rx.hce-bb .hce-rx-table tr.sum td{color:#b7c3ee}
.hce-rx.hce-bb .hce-rx-table tw-link,.hce-rx.hce-bb .hce-rx-actions tw-link{background:transparent;color:#fff;border:1px solid #2a4090}
.hce-rx.hce-bb .hce-rx-actions tw-link:first-child{background:#f6c300;color:#0b1f5c;border-color:#f6c300}
.hce-rx.hce-bb .hce-rx-added,.hce-rx.hce-bb .hce-rx-price span{color:#f6c300}
.hce-rx.hce-bb .hce-rx-price b{color:#fff}
.hce-rx.hce-bb .hce-rx-tabs tw-link{background:#132a78;color:#b7c3ee;border-color:#2a4090}
.hce-rx.hce-bb .hce-rx-tabs .hce-rx-tab-on{background:#f6c300;color:#0b1f5c;border-color:#f6c300}
.hce-rx.hce-bb .hce-rx-order .status{background:#3d3416;color:#f6c300}
.hce-rx.hce-bb .hce-rx-order .status.delivered{background:#16402a;color:#7cff5a}
.hce-bb-hero{position:relative;border-radius:16px;overflow:hidden;min-height:140px;margin:4px 0 16px;background:#08174a;border:1px solid #2a4090}
.hce-bb-hero::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(246,195,0,.08) 0 18px,transparent 18px 36px)}
.hce-bb-hero>div{position:relative;padding:22px 26px}
.hce-bb-hero .hce-rx-eyebrow{color:#f6c300}
.hce-bb-hero h2{margin:6px 0 8px;font-size:26px;line-height:1.1;color:#fff;font-family:Impact,"Arial Black",sans-serif;font-weight:400;font-style:italic;letter-spacing:.02em;text-shadow:0 2px 0 #f6c300;text-align:left}
.hce-bb-hero p{margin:0;color:#dbe2ff;max-width:60ch;font-size:13px}
.hce-bb-tabs{margin-bottom:8px}
.hce-bb-grid{grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}
.hce-bb-cover{display:block;aspect-ratio:2/3;border-radius:6px;overflow:hidden;background:#08174a;box-shadow:0 8px 18px rgba(0,0,0,.4);border:1px solid #2a4090}
.hce-bb-cover img{width:100%;height:100%;object-fit:cover;display:block;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important}
.hce-bb-stage{position:relative;aspect-ratio:5/4;border-radius:16px;overflow:hidden;background:radial-gradient(120% 90% at 50% 20%,#1a2f7a 0%,#08174a 100%);border:1px solid #2a4090;box-shadow:0 18px 40px rgba(0,0,0,.35)}
.hce-bb-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.hce-bb-stage .hint{position:absolute;left:14px;bottom:14px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#b7c3ee;pointer-events:none;max-width:55%;line-height:1.3}
.hce-bb-stage .open{position:absolute;right:12px;bottom:12px;font:inherit;font-weight:700;font-size:13px;padding:9px 16px;border-radius:999px;border:0;background:#f6c300;color:#0b1f5c;cursor:pointer;box-shadow:0 8px 20px rgba(246,195,0,.35)}
.hce-rx.hce-sd{background:#f5f2fb;color:#1a1b2e}
.hce-rx.hce-sd .hce-rx-logo i{background:#6a3fb5;color:#fff;box-shadow:0 6px 16px rgba(106,63,181,.35)}
.hce-rx.hce-sd tw-link:hover{background:#6a3fb5;color:#fff}
.hce-rx.hce-sd .hce-rx-added{color:#6a3fb5}
.hce-sd-grid{grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}
.hce-sd-case{display:flex;flex-direction:column;justify-content:flex-end;gap:4px;aspect-ratio:5/4;border-radius:8px;padding:12px;background:linear-gradient(160deg,#2a2637,#0b0b10);color:#fff;border:1px solid #dfe2ee;box-shadow:0 8px 18px rgba(26,27,46,.12);position:relative;overflow:hidden}
.hce-sd-case::before{content:"";position:absolute;left:0;right:0;top:0;height:22%;background:#ff4fa3}
.hce-sd-case::after{content:"";position:absolute;right:-30px;bottom:-30px;width:110px;height:110px;border-radius:50%;background:conic-gradient(#e8ecf5,#ffd6f0,#d6f0ff,#e8ffe0,#fff2c8,#e8ecf5);opacity:.8;border:10px solid #14121c}
.hce-sd-case b{font-size:16px;font-weight:800;position:relative;z-index:1;font-family:Impact,"Segoe UI",sans-serif;letter-spacing:.02em;overflow-wrap:anywhere}
.hce-sd-case small{font-size:11px;color:#c9c3dd;position:relative;z-index:1;text-transform:uppercase;letter-spacing:.1em}
.hce-sd-thumb{display:block;aspect-ratio:732/1024;border-radius:8px;overflow:hidden;background:#1a1a22;box-shadow:0 8px 18px rgba(26,27,46,.12)}
.hce-sd-thumb img,.hce-sd-thumb video{width:100%;height:100%;object-fit:cover;display:block;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important}
.hce-sd-stage{position:relative;aspect-ratio:5/4;border-radius:16px;overflow:hidden;background:radial-gradient(120% 90% at 50% 20%,#2a2637 0%,#14121c 100%);border:1px solid #2a2836;box-shadow:0 18px 40px rgba(0,0,0,.35)}
.hce-sd-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.hce-sd-stage .hint{position:absolute;left:14px;bottom:14px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#9a93ad;pointer-events:none;max-width:55%;line-height:1.3}
.hce-sd-stage .open{position:absolute;right:12px;bottom:12px;font:inherit;font-weight:700;font-size:13px;padding:9px 16px;border-radius:999px;border:0;background:#ff4fa3;color:#fff;cursor:pointer;box-shadow:0 8px 20px rgba(255,79,163,.35)}
.hce-sd-flat{position:absolute;inset:0;display:grid;place-items:center;padding:20px}
.hce-sd-flat img,.hce-sd-flat video{max-width:100%;max-height:100%;border-radius:8px;box-shadow:0 18px 40px rgba(0,0,0,.4)}
/* Neon Desires: Candy's counter after dark, pink and teal neon on a black room */
.hce-rx.hce-nd{background:#120c1c;color:#f6eefc}
.hce-rx.hce-nd .hce-rx-appbar{background:#0d0814;border-bottom-color:#2d2140}
.hce-rx.hce-nd .hce-rx-logo{color:#f6eefc}
.hce-rx.hce-nd .hce-rx-logo img{height:64px;margin:-8px 0!important;width:auto;border:0!important;box-shadow:none!important;margin:0!important;border-radius:0!important;filter:drop-shadow(0 0 8px rgba(255,79,216,.55))}
.hce-rx.hce-nd .hce-rx-logo small{color:#a897bd}
.hce-rx.hce-nd .hce-rx-nav tw-link{background:transparent;color:#a897bd}
.hce-rx.hce-nd .hce-rx-nav tw-link:hover{background:transparent;color:#f6eefc;border-color:#2d2140}
.hce-rx.hce-nd tw-link{background:#ff4fd8;color:#12030f}
.hce-rx.hce-nd tw-link:hover{background:#4fe3e8;color:#03191a}
.hce-rx.hce-nd .hce-rx-foot{border-top-color:#2d2140;color:#a897bd}
.hce-rx.hce-nd .hce-rx-h{color:#f6eefc}
.hce-rx.hce-nd .hce-rx-h small,.hce-rx.hce-nd .hce-rx-muted,.hce-rx.hce-nd .hce-rx-eyebrow,.hce-rx.hce-nd .hce-rx-meta em,.hce-rx.hce-nd .hce-rx-fact span{color:#a897bd}
.hce-rx.hce-nd .hce-rx-card,.hce-rx.hce-nd .hce-rx-leaflet,.hce-rx.hce-nd .hce-rx-table,.hce-rx.hce-nd .hce-rx-order,.hce-rx.hce-nd .hce-rx-fact{background:#1a1226;border-color:#2d2140}
.hce-rx.hce-nd .hce-rx-leaflet h1{color:#f6eefc}
.hce-rx.hce-nd .hce-rx-table td{border-bottom-color:#2d2140}
.hce-rx.hce-nd .hce-rx-table tr.sum td{color:#a897bd}
.hce-rx.hce-nd .hce-rx-table tw-link,.hce-rx.hce-nd .hce-rx-actions tw-link{background:transparent;color:#f6eefc;border:1px solid #2d2140}
.hce-rx.hce-nd .hce-rx-actions tw-link:first-child{background:#ff4fd8;color:#12030f;border-color:#ff4fd8}
.hce-rx.hce-nd .hce-rx-added{color:#4fe3e8}
.hce-rx.hce-nd .hce-rx-price span{color:#4fe3e8}
.hce-rx.hce-nd .hce-rx-tabs tw-link{background:#1a1226;color:#a897bd;border-color:#2d2140}
.hce-rx.hce-nd .hce-rx-tabs .hce-rx-tab-on{background:#ff4fd8;color:#12030f;border-color:#ff4fd8}
.hce-rx.hce-nd .hce-rx-order .status{background:#3a1f4d;color:#ffb3ec}
.hce-rx.hce-nd .hce-rx-order .status.delivered{background:#0f3a3c;color:#4fe3e8}
.hce-rx.hce-nd .hce-rx-banner{background:#2a1a3a;border-color:#4a2a66;color:#ffd6f5}
.hce-nd-grid{grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}
.hce-nd-photo{display:block;aspect-ratio:1024/860;border-radius:8px;background:#0d0814 center/cover no-repeat;box-shadow:0 8px 18px rgba(0,0,0,.35)}
.hce-nd-say{margin:0;padding:12px 14px;border-left:3px solid #ff4fd8;background:#211632;border-radius:0 10px 10px 0;color:#ffd6f5;font-style:italic}
.hce-nd-say b{display:block;font-style:normal;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#ff4fd8;margin-bottom:4px}
.hce-nd-stage{position:relative;aspect-ratio:5/4;border-radius:16px;overflow:hidden;background:radial-gradient(120% 90% at 50% 10%,#3a1f4d 0%,#160d21 100%);border:1px solid #2d2140;box-shadow:0 18px 40px rgba(0,0,0,.45)}
.hce-nd-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.hce-nd-stage .hint{position:absolute;left:14px;bottom:14px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#a897bd;pointer-events:none;max-width:55%;line-height:1.3}
.hce-nd-stage .hce-sd-flat img{border-radius:12px}
.hce-nd-hero{position:relative;border-radius:16px;overflow:hidden;min-height:150px;margin:4px 0 16px;background:#0d0814 url("img/places/mall/neon desires/interior.png") center 35%/cover no-repeat;border:1px solid #2d2140}
.hce-nd-hero>div{position:relative;padding:24px 26px;background:linear-gradient(90deg,rgba(13,8,20,.92) 0%,rgba(13,8,20,.75) 55%,rgba(13,8,20,.2) 100%);max-width:100%;height:100%;box-sizing:border-box}
.hce-nd-hero .hce-rx-eyebrow{color:#4fe3e8}
.hce-nd-hero h2{margin:6px 0 8px;font-size:22px;font-weight:800;line-height:1.15;color:#f6eefc;font-family:inherit;text-shadow:0 0 12px rgba(255,79,216,.45);text-align:left;max-width:26ch}
.hce-nd-hero p{margin:0;color:#d9cbe8;max-width:52ch;font-size:13px}
/* Scentsibility: the perfumer, ivory and plum with a gold letter */
.hce-rx.hce-sc{background:#faf6f1;color:#2a1f2b}
.hce-rx.hce-sc .hce-rx-appbar{background:#fffdf9;border-bottom-color:#e8dfd6}
.hce-rx.hce-sc .hce-rx-logo{font-family:Georgia,"Times New Roman",serif;font-weight:600;letter-spacing:.02em}
.hce-rx.hce-sc .hce-rx-logo i{background:#7a2a5a;color:#e9c46a;font-family:Georgia,"Times New Roman",serif;font-style:italic;box-shadow:0 6px 16px rgba(122,42,90,.3)}
.hce-rx.hce-sc .hce-rx-logo small{color:#7d6b74}
.hce-rx.hce-sc tw-link{background:#2a1f2b;color:#faf6f1}
.hce-rx.hce-sc tw-link:hover{background:#7a2a5a;color:#fff}
.hce-rx.hce-sc .hce-rx-nav tw-link{background:transparent;color:#7d6b74}
.hce-rx.hce-sc .hce-rx-nav tw-link:hover{background:transparent;color:#2a1f2b;border-color:#e8dfd6}
.hce-rx.hce-sc .hce-rx-foot{border-top-color:#e8dfd6;color:#7d6b74}
.hce-rx.hce-sc .hce-rx-h{color:#2a1f2b;font-family:Georgia,"Times New Roman",serif;font-weight:600}
.hce-rx.hce-sc .hce-rx-h small,.hce-rx.hce-sc .hce-rx-muted,.hce-rx.hce-sc .hce-rx-eyebrow,.hce-rx.hce-sc .hce-rx-meta em,.hce-rx.hce-sc .hce-rx-fact span{color:#7d6b74}
.hce-rx.hce-sc .hce-rx-card,.hce-rx.hce-sc .hce-rx-leaflet,.hce-rx.hce-sc .hce-rx-table,.hce-rx.hce-sc .hce-rx-order,.hce-rx.hce-sc .hce-rx-fact{background:#fffdf9;border-color:#e8dfd6}
.hce-rx.hce-sc .hce-rx-leaflet h1{font-family:Georgia,"Times New Roman",serif;font-weight:600;letter-spacing:-.01em}
.hce-rx.hce-sc .hce-rx-price span{color:#7a2a5a}
.hce-rx.hce-sc .hce-rx-added{color:#7a2a5a}
.hce-rx.hce-sc .hce-rx-tabs tw-link{background:#fffdf9;color:#7d6b74;border-color:#e8dfd6}
.hce-rx.hce-sc .hce-rx-tabs .hce-rx-tab-on{background:#7a2a5a;color:#fff;border-color:#7a2a5a}
.hce-rx.hce-sc .hce-rx-actions tw-link:first-child{background:#2a1f2b;color:#faf6f1;border-color:#2a1f2b}
.hce-sc-hero{position:relative;border-radius:16px;overflow:hidden;min-height:140px;margin:4px 0 16px;background:linear-gradient(100deg,#f3e6ea 0%,#faf6f1 55%,#efe2cf 100%);border:1px solid #e8dfd6}
.hce-sc-hero>div{padding:24px 26px}
.hce-sc-hero .hce-rx-eyebrow{color:#7a2a5a}
.hce-sc-hero h2{margin:6px 0 8px;font-size:24px;font-weight:600;line-height:1.15;color:#2a1f2b;font-family:Georgia,"Times New Roman",serif;text-shadow:none;text-align:left;max-width:24ch}
.hce-sc-hero p{margin:0;color:#5d4e56;max-width:56ch;font-size:13px}
.hce-sc-grid{grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}
.hce-sc-bottle{display:flex;align-items:flex-end;justify-content:center;aspect-ratio:5/4;border-radius:8px;background:linear-gradient(180deg,#fbf3ee,#efe4dc);border:1px solid #e8dfd6;position:relative;overflow:hidden;--liq:#f4a2c8}
.hce-sc-bottle[data-family=amber]{--liq:#e0a23a}.hce-sc-bottle[data-family=citrus]{--liq:#d5dd52}.hce-sc-bottle[data-family=woody]{--liq:#8a5a2b}.hce-sc-bottle[data-family=gourmand]{--liq:#c98a4a}.hce-sc-bottle[data-family=mystery]{--liq:#b9b3c9}
.hce-sc-bottle::before{content:"";position:absolute;left:50%;bottom:14%;transform:translateX(-50%);width:34%;height:56%;border-radius:8px 8px 6px 6px;background:linear-gradient(180deg,rgba(255,255,255,.55) 0 22%,var(--liq) 22% 100%);border:1px solid rgba(42,31,43,.25);box-shadow:inset 6px 0 10px rgba(255,255,255,.5),0 8px 14px rgba(42,31,43,.15)}
.hce-sc-bottle[data-conc=spray]::before{width:22%;height:70%;border-radius:10px 10px 4px 4px;background:linear-gradient(180deg,#2a1f2b 0 12%,var(--liq) 12% 100%)}
.hce-sc-bottle[data-conc=cologne]::before{width:46%;height:40%;border-radius:6px}
.hce-sc-bottle[data-conc=edp]::before{width:42%;height:48%}
.hce-sc-bottle[data-conc=extrait]::before{width:28%;height:38%;border-radius:40% 40% 30% 30%}
.hce-sc-bottle[data-conc=mystery]::before{width:14%;height:50%;border-radius:4px;background:linear-gradient(180deg,#2a1f2b 0 14%,rgba(185,179,201,.7) 14% 100%)}
.hce-sc-bottle::after{content:"";position:absolute;left:50%;bottom:8%;transform:translateX(-50%);width:44%;height:5%;border-radius:50%;background:rgba(42,31,43,.12);filter:blur(3px)}
.hce-sc-bottle b{display:none}
.hce-sc-stage{position:relative;aspect-ratio:5/4;border-radius:16px;overflow:hidden;background:radial-gradient(120% 90% at 50% 15%,#fdf8f4 0%,#eadfd5 100%);border:1px solid #e8dfd6;box-shadow:0 18px 40px rgba(42,31,43,.12)}
.hce-sc-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.hce-sc-stage .hint{position:absolute;left:14px;bottom:14px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#7d6b74;pointer-events:none;max-width:55%;line-height:1.3}
/* Mind Games: a dark shop with arcade green and a sticker yellow */
.hce-rx.hce-mg{background:#0f1730;color:#eef2ff}
.hce-rx.hce-mg .hce-rx-appbar{background:#0a1024;border-bottom-color:#26314f}
.hce-rx.hce-mg .hce-rx-logo{font-family:Impact,"Arial Black",sans-serif;font-weight:400;letter-spacing:.04em;text-transform:uppercase}
.hce-rx.hce-mg .hce-rx-logo i{background:#7cff5a;color:#0a1024;font-family:Impact,"Arial Black",sans-serif;box-shadow:0 6px 16px rgba(124,255,90,.3)}
.hce-rx.hce-mg .hce-rx-logo small{color:#9aa6c9;font-family:system-ui,"Segoe UI",sans-serif;text-transform:none;letter-spacing:.02em;font-weight:600}
.hce-rx.hce-mg tw-link{background:#7cff5a;color:#0a1024}
.hce-rx.hce-mg tw-link:hover{background:#ffd23f;color:#0a1024}
.hce-rx.hce-mg .hce-rx-nav tw-link{background:transparent;color:#9aa6c9}
.hce-rx.hce-mg .hce-rx-nav tw-link:hover{background:transparent;color:#eef2ff;border-color:#26314f}
.hce-rx.hce-mg .hce-rx-foot{border-top-color:#26314f;color:#9aa6c9}
.hce-rx.hce-mg .hce-rx-h{color:#eef2ff}
.hce-rx.hce-mg .hce-rx-h small,.hce-rx.hce-mg .hce-rx-muted,.hce-rx.hce-mg .hce-rx-eyebrow,.hce-rx.hce-mg .hce-rx-meta em,.hce-rx.hce-mg .hce-rx-fact span{color:#9aa6c9}
.hce-rx.hce-mg .hce-rx-card,.hce-rx.hce-mg .hce-rx-leaflet,.hce-rx.hce-mg .hce-rx-table,.hce-rx.hce-mg .hce-rx-order,.hce-rx.hce-mg .hce-rx-fact{background:#161f3d;border-color:#26314f}
.hce-rx.hce-mg .hce-rx-leaflet h1{color:#eef2ff}
.hce-rx.hce-mg .hce-rx-table td{border-bottom-color:#26314f}
.hce-rx.hce-mg .hce-rx-table tr.sum td{color:#9aa6c9}
.hce-rx.hce-mg .hce-rx-table tw-link,.hce-rx.hce-mg .hce-rx-actions tw-link{background:transparent;color:#eef2ff;border:1px solid #26314f}
.hce-rx.hce-mg .hce-rx-actions tw-link:first-child{background:#7cff5a;color:#0a1024;border-color:#7cff5a}
.hce-rx.hce-mg .hce-rx-added,.hce-rx.hce-mg .hce-rx-price span{color:#7cff5a}
.hce-rx.hce-mg .hce-rx-tabs tw-link{background:#161f3d;color:#9aa6c9;border-color:#26314f}
.hce-rx.hce-mg .hce-rx-tabs .hce-rx-tab-on{background:#7cff5a;color:#0a1024;border-color:#7cff5a}
.hce-rx.hce-mg .hce-rx-order .status{background:#3d3416;color:#ffd23f}
.hce-rx.hce-mg .hce-rx-order .status.delivered{background:#16402a;color:#7cff5a}
.hce-rx.hce-mg .hce-rx-banner{background:#3a1722;border-color:#7a2a3a;color:#ffc9d6}
.hce-mg-hero{position:relative;border-radius:16px;overflow:hidden;min-height:150px;margin:4px 0 16px;background:#0a1024 url("img/mindgames/shop.jpg") center 40%/cover no-repeat;border:1px solid #26314f}
.hce-mg-hero>div{padding:24px 26px;background:linear-gradient(90deg,rgba(10,16,36,.94) 0%,rgba(10,16,36,.8) 55%,rgba(10,16,36,.25) 100%);height:100%;box-sizing:border-box}
.hce-mg-hero .hce-rx-eyebrow{color:#ffd23f}
.hce-mg-hero h2{margin:6px 0 8px;font-size:22px;font-weight:800;line-height:1.15;color:#eef2ff;font-family:Impact,"Arial Black",sans-serif;font-weight:400;letter-spacing:.03em;text-shadow:0 0 12px rgba(124,255,90,.35);text-align:left;max-width:28ch}
.hce-mg-hero p{margin:0;color:#c5cde8;max-width:56ch;font-size:13px}
.hce-mg-grid{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.hce-mg-cover{display:block;aspect-ratio:16/9;border-radius:8px;overflow:hidden;background:#0a1024;box-shadow:0 8px 18px rgba(0,0,0,.35)}
.hce-mg-cover img,.hce-mg-cover video{width:100%;height:100%;object-fit:cover;display:block;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important}
/* X-Battles: black felt, crimson, gold for the rare stuff */
.hce-rx.hce-xb{background:#0d0b12;color:#f3eef5}
.hce-rx.hce-xb .hce-rx-appbar{background:#120d17;border-bottom-color:#2c2235}
.hce-rx.hce-xb .hce-rx-logo{font-family:Impact,"Arial Black",sans-serif;font-weight:400;letter-spacing:.06em;text-transform:uppercase;font-style:italic}
.hce-rx.hce-xb .hce-rx-logo i{background:linear-gradient(160deg,#ff3d5a,#c8102e);color:#fff;font-family:Impact,"Arial Black",sans-serif;font-style:normal;box-shadow:0 6px 16px rgba(200,16,46,.4);transform:skewX(-8deg)}
.hce-rx.hce-xb .hce-rx-logo small{color:#a795b3;font-family:system-ui,"Segoe UI",sans-serif;text-transform:none;letter-spacing:.02em;font-weight:600;font-style:normal}
.hce-rx.hce-xb tw-link{background:#c8102e;color:#fff}
.hce-rx.hce-xb tw-link:hover{background:#e9c46a;color:#1a0f12}
.hce-rx.hce-xb .hce-rx-nav tw-link{background:transparent;color:#a795b3}
.hce-rx.hce-xb .hce-rx-nav tw-link:hover{background:transparent;color:#f3eef5;border-color:#2c2235}
.hce-rx.hce-xb .hce-rx-foot{border-top-color:#2c2235;color:#a795b3}
.hce-rx.hce-xb .hce-rx-h{color:#f3eef5}
.hce-rx.hce-xb .hce-rx-h small,.hce-rx.hce-xb .hce-rx-muted,.hce-rx.hce-xb .hce-rx-eyebrow,.hce-rx.hce-xb .hce-rx-meta em,.hce-rx.hce-xb .hce-rx-fact span{color:#a795b3}
.hce-rx.hce-xb .hce-rx-card,.hce-rx.hce-xb .hce-rx-leaflet,.hce-rx.hce-xb .hce-rx-table,.hce-rx.hce-xb .hce-rx-order,.hce-rx.hce-xb .hce-rx-fact{background:#17121d;border-color:#2c2235}
.hce-rx.hce-xb .hce-rx-leaflet h1{color:#f3eef5}
.hce-rx.hce-xb .hce-rx-table td{border-bottom-color:#2c2235}
.hce-rx.hce-xb .hce-rx-table tr.sum td{color:#a795b3}
.hce-rx.hce-xb .hce-rx-table tw-link,.hce-rx.hce-xb .hce-rx-actions tw-link{background:transparent;color:#f3eef5;border:1px solid #2c2235}
.hce-rx.hce-xb .hce-rx-actions tw-link:first-child{background:#c8102e;color:#fff;border-color:#c8102e}
.hce-rx.hce-xb .hce-rx-added,.hce-rx.hce-xb .hce-rx-price span{color:#e9c46a}
.hce-rx.hce-xb .hce-rx-buy select{background:#17121d;color:#f3eef5;border-color:#2c2235}
.hce-rx.hce-xb .hce-rx-tabs tw-link{background:#17121d;color:#a795b3;border-color:#2c2235}
.hce-rx.hce-xb .hce-rx-tabs .hce-rx-tab-on{background:#c8102e;color:#fff;border-color:#c8102e}
.hce-rx.hce-xb .hce-rx-order .status{background:#3d3416;color:#e9c46a}
.hce-rx.hce-xb .hce-rx-order .status.delivered{background:#16402a;color:#7cff5a}
.hce-rx.hce-xb .hce-rx-banner{background:#2a1220;border-color:#6a2438;color:#f0c9d6}
.hce-rx.hce-xb .hce-sd-stage{background:radial-gradient(120% 90% at 50% 20%,#2a1a24 0%,#0d0b12 100%);border-color:#2c2235}
.hce-xb-hero{position:relative;border-radius:16px;overflow:hidden;min-height:150px;margin:4px 0 16px;background:#120d17 url("img/XChangeBattles/pics/card_back.jpg") right center/contain no-repeat;border:1px solid #2c2235}
.hce-xb-hero>div{padding:24px 26px;background:linear-gradient(90deg,rgba(18,13,23,.98) 0%,rgba(18,13,23,.92) 60%,rgba(18,13,23,.2) 100%);height:100%;box-sizing:border-box}
.hce-xb-hero .hce-rx-eyebrow{color:#e9c46a}
.hce-xb-hero h2{margin:6px 0 8px;font-size:24px;line-height:1.1;color:#f3eef5;font-family:Impact,"Arial Black",sans-serif;font-weight:400;letter-spacing:.03em;text-shadow:0 0 14px rgba(200,16,46,.45);text-align:left;max-width:26ch}
.hce-xb-hero p{margin:0;color:#cdbfd6;max-width:56ch;font-size:13px}
.hce-xb-grid{grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}
.hce-xb-thumb{display:block;aspect-ratio:732/1024;border-radius:8px;overflow:hidden;background:#0d0b12 url("img/tc/reverse.png") center/cover no-repeat;box-shadow:0 8px 18px rgba(0,0,0,.4)}
.hce-xb-thumb img,.hce-xb-thumb video{width:100%;height:100%;object-fit:cover;display:block;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important}
.hce-xb-pack{position:relative;display:flex;flex-direction:column;justify-content:flex-end;gap:2px;aspect-ratio:3/4;border-radius:10px;padding:14px;overflow:hidden;color:#fff;box-shadow:0 10px 22px rgba(0,0,0,.45);background:#3a1030 url("img/XChangeBattles/pics/card_back.jpg") center 30%/cover no-repeat}
.hce-xb-pack::before,.hce-xb-pack::after{content:"";position:absolute;left:0;right:0;height:14px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 3px,rgba(0,0,0,.25) 3px 6px)}
.hce-xb-pack::before{top:0}.hce-xb-pack::after{bottom:0}
.hce-xb-pack i{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(0,0,0,.8) 100%)}
.hce-xb-pack b,.hce-xb-pack small{position:relative;z-index:1}
.hce-xb-pack b{font-family:Impact,"Arial Black",sans-serif;font-weight:400;font-size:18px;letter-spacing:.04em;text-transform:uppercase;line-height:1.05}
.hce-xb-pack small{font-size:11px;letter-spacing:.14em;text-transform:uppercase;opacity:.85}
.hce-xb-pack-gold{box-shadow:0 0 0 2px #e9c46a inset,0 10px 22px rgba(0,0,0,.45)}
.hce-xb-pack-gold b{color:#ffe8a3}
.hce-xb-pack-silver{filter:saturate(.35);box-shadow:0 0 0 2px #d9dde6 inset,0 10px 22px rgba(0,0,0,.45)}
.hce-xb-decks{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}
.hce-xb-deckbox{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;aspect-ratio:4/3;border-radius:10px;color:#1a0f12;box-shadow:0 10px 22px rgba(0,0,0,.45);text-align:center;border:1px solid rgba(255,255,255,.35)}
.hce-xb-deckbox b{font-family:Impact,"Arial Black",sans-serif;font-weight:400;font-size:26px;letter-spacing:.08em;text-transform:uppercase}
.hce-xb-deckbox small{font-size:11px;letter-spacing:.16em;text-transform:uppercase;opacity:.8}
.hce-xb-deckbox.big{aspect-ratio:5/4;width:100%;max-width:340px}
.hce-xb-deckbox.big b{font-size:44px}
.hce-xb-bronze{background:linear-gradient(150deg,#e2a06a,#8a4b22 60%,#c67d45)}
.hce-xb-silver{background:linear-gradient(150deg,#f2f4f8,#9aa3b2 60%,#d8dde6)}
.hce-xb-gold{background:linear-gradient(150deg,#ffe8a3,#c9962b 60%,#f1cf6b)}
.hce-xb-platinum{background:linear-gradient(150deg,#f7fbff,#7f93a8 55%,#dfe9f5);color:#0d1b2a}
.hce-xb-deckstage{display:flex;align-items:center;justify-content:center;padding:26px;border-radius:16px;background:radial-gradient(120% 90% at 50% 20%,#2a1a24 0%,#0d0b12 100%);border:1px solid #2c2235;box-shadow:0 18px 40px rgba(0,0,0,.35)}
.hce-xb-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin-bottom:14px}
.hce-xb-stat{background:#17121d;border:1px solid #2c2235;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:3px}
.hce-xb-stat span{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#a795b3;font-weight:700}
.hce-xb-stat b{font-family:ui-monospace,Consolas,monospace;font-size:22px;font-weight:600;color:#f3eef5}
.hce-xb-stat small{font-size:11.5px;color:#a795b3}
.hce-xb-when .hce-xb-stat b{color:#e9c46a}
.hce-xb-update{align-items:center;margin:0 0 12px}
.hce-xb-table{display:flex;flex-direction:column;background:#17121d;border:1px solid #2c2235;border-radius:12px;overflow:hidden;margin-bottom:14px}
.hce-xb-row{display:grid;grid-template-columns:52px minmax(0,1fr) 90px 90px 90px;gap:8px;padding:8px 14px;border-bottom:1px solid #2c2235;font-size:13.5px;align-items:baseline}
.hce-xb-row:last-child{border-bottom:0}
.hce-xb-row span:nth-child(n+3){font-family:ui-monospace,Consolas,monospace;text-align:right}
.hce-xb-row span:first-child{font-family:ui-monospace,Consolas,monospace;color:#a795b3}
.hce-xb-row.head{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#a795b3;font-weight:700;background:#120d17}
.hce-xb-row.me{background:#2a1220;color:#ffe8a3}
.hce-xb-row.me span:first-child{color:#e9c46a}
.hce-xb-pull{background:#17121d;border:1px solid #2c2235;border-radius:12px;padding:12px 14px;margin-bottom:10px;display:flex;flex-direction:column;gap:10px}
.hce-xb-pullhead{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.hce-xb-pullhead small{color:#a795b3;font-size:12px}
.hce-xb-pullcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px}
.hce-xb-pullcard{display:flex;flex-direction:column;gap:3px;font-size:11.5px}
.hce-xb-pullcard .hce-xb-thumb{box-shadow:0 4px 10px rgba(0,0,0,.4)}
.hce-xb-pullcard b{font-weight:700;line-height:1.2}
.hce-xb-pullcard em{font-style:normal;color:#a795b3;font-family:ui-monospace,Consolas,monospace;font-size:11px}
.hce-mg-blank{display:grid;place-items:center;color:#7cff5a;font-family:Impact,"Arial Black",sans-serif;font-size:18px;letter-spacing:.04em;text-transform:uppercase;padding:10px;text-align:center}
.hce-mg-stage{position:relative;aspect-ratio:5/4;border-radius:16px;overflow:hidden;background:radial-gradient(120% 90% at 50% 15%,#1e2b52 0%,#0a1024 100%);border:1px solid #26314f;box-shadow:0 18px 40px rgba(0,0,0,.45)}
.hce-mg-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.hce-mg-stage .hint{position:absolute;left:14px;bottom:14px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#9aa6c9;pointer-events:none;max-width:55%;line-height:1.3}
/* Summer City Stereo: a record-shop black with a cassette-label orange and cream */
.hce-rx.hce-ss{background:#15130f;color:#f3ecdc}
.hce-rx.hce-ss .hce-rx-appbar{background:#0e0d0a;border-bottom-color:#2e2a22}
.hce-rx.hce-ss .hce-rx-logo{color:#f3ecdc;font-family:"Trebuchet MS","Segoe UI",sans-serif;font-weight:800;letter-spacing:.01em}
.hce-rx.hce-ss .hce-rx-logo i{background:#f28c28;color:#0e0d0a;box-shadow:0 6px 16px rgba(242,140,40,.35);font-size:16px}
.hce-rx.hce-ss .hce-rx-logo small{color:#a89f8c}
.hce-rx.hce-ss tw-link{background:#f28c28;color:#0e0d0a}
.hce-rx.hce-ss tw-link:hover{background:#f3ecdc;color:#0e0d0a}
.hce-rx.hce-ss .hce-rx-nav tw-link{background:transparent;color:#a89f8c}
.hce-rx.hce-ss .hce-rx-nav tw-link:hover{background:transparent;color:#f3ecdc;border-color:#2e2a22}
.hce-rx.hce-ss .hce-rx-foot{border-top-color:#2e2a22;color:#a89f8c}
.hce-rx.hce-ss .hce-rx-h{color:#f3ecdc}
.hce-rx.hce-ss .hce-rx-h small,.hce-rx.hce-ss .hce-rx-muted,.hce-rx.hce-ss .hce-rx-eyebrow,.hce-rx.hce-ss .hce-rx-meta em,.hce-rx.hce-ss .hce-rx-fact span{color:#a89f8c}
.hce-rx.hce-ss .hce-rx-card,.hce-rx.hce-ss .hce-rx-leaflet,.hce-rx.hce-ss .hce-rx-table,.hce-rx.hce-ss .hce-rx-order,.hce-rx.hce-ss .hce-rx-fact{background:#1f1c16;border-color:#2e2a22}
.hce-rx.hce-ss .hce-rx-leaflet h1{color:#f3ecdc}
.hce-rx.hce-ss .hce-rx-leaflet h1 sup{display:block;font-size:14px;color:#f28c28;font-weight:700;margin-top:4px}
.hce-rx.hce-ss .hce-rx-leaflet h2{color:#a89f8c}
.hce-rx.hce-ss .hce-rx-table td{border-bottom-color:#2e2a22}
.hce-rx.hce-ss .hce-rx-table tr.sum td{color:#a89f8c}
.hce-rx.hce-ss .hce-rx-table tw-link,.hce-rx.hce-ss .hce-rx-actions tw-link{background:transparent;color:#f3ecdc;border:1px solid #2e2a22}
.hce-rx.hce-ss .hce-rx-actions tw-link:first-child{background:#f28c28;color:#0e0d0a;border-color:#f28c28}
.hce-rx.hce-ss .hce-rx-added,.hce-rx.hce-ss .hce-rx-price span{color:#f28c28}
.hce-rx.hce-ss .hce-rx-tabs tw-link{background:#1f1c16;color:#a89f8c;border-color:#2e2a22}
.hce-rx.hce-ss .hce-rx-tabs .hce-rx-tab-on{background:#f28c28;color:#0e0d0a;border-color:#f28c28}
.hce-rx.hce-ss .hce-rx-order .status{background:#3d2f16;color:#f5c27a}
.hce-rx.hce-ss .hce-rx-order .status.delivered{background:#1f3a24;color:#8fe39a}
.hce-ss-hero{position:relative;border-radius:16px;overflow:hidden;min-height:140px;margin:4px 0 16px;background:#0e0d0a;border:1px solid #2e2a22}
.hce-ss-hero::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 46px,#1f1c16 46px 48px)}
.hce-ss-hero::after{content:"";position:absolute;right:26px;top:22px;width:150px;height:96px;border-radius:8px;background:#f28c28;box-shadow:inset 0 0 0 6px #0e0d0a,inset 0 0 0 8px #f3ecdc;opacity:.9}
.hce-ss-hero>div{position:relative;z-index:1;padding:24px 26px;max-width:66%}
.hce-ss-hero .hce-rx-eyebrow{color:#f28c28}
.hce-ss-hero h2{margin:6px 0 8px;font-size:22px;font-weight:800;line-height:1.15;color:#f3ecdc;font-family:"Trebuchet MS","Segoe UI",sans-serif;text-shadow:none;text-align:left;max-width:30ch}
.hce-ss-hero p{margin:0;color:#c9c0ad;font-size:13px;max-width:56ch}
.hce-ss-grid{grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}
.hce-ss-cover{display:block;aspect-ratio:1/1;border-radius:8px;background:#0e0d0a center/cover no-repeat;box-shadow:0 8px 18px rgba(0,0,0,.4)}
.hce-ss-wide{aspect-ratio:16/9}
.hce-ss-blank{display:grid;place-items:center;padding:12px;text-align:center;color:#f28c28;font-family:"Trebuchet MS","Segoe UI",sans-serif;font-weight:800;font-size:16px;background:repeating-linear-gradient(135deg,#1f1c16 0 10px,#15130f 10px 20px)}
.hce-ss-device{display:grid;place-items:center;text-align:center;background:linear-gradient(160deg,#2b2823,#0e0d0a);color:#f3ecdc;font-family:"Trebuchet MS","Segoe UI",sans-serif}
.hce-ss-device b{font-size:26px;letter-spacing:.06em}.hce-ss-device small{display:block;color:#a89f8c;font-size:11px;letter-spacing:.14em;text-transform:uppercase}
.hce-rx.hce-ss .hce-rx-meta>b sup{display:block;font-size:11.5px;color:#f28c28;font-weight:700;margin-top:2px}
.hce-ss-labels{color:#f5c27a!important}
.hce-ss-blurb{margin:0;padding:12px 14px;border-left:3px solid #f28c28;background:#26221b;border-radius:0 10px 10px 0;color:#f3ecdc;font-style:italic;font-size:13px}
.hce-ss-blurb b{display:block;font-style:normal;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#f28c28;margin-bottom:4px}
.hce-ss-station .hce-ss-blurb{font-style:normal;border-left-color:#2e2a22;background:transparent;padding:6px 0 0;color:#c9c0ad}
.hce-ss-tracks{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;counter-reset:tr}
.hce-ss-tracks li{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:10px;background:#26221b;counter-increment:tr}
.hce-ss-tracks li::before{content:counter(tr,decimal-leading-zero);font-family:ui-monospace,Consolas,monospace;color:#a89f8c;font-size:12px}
.hce-ss-tracks li span{flex:1}
.hce-ss-preview{font:inherit;font-size:12px;font-weight:700;padding:5px 11px;border-radius:999px;border:1px solid #f28c28;background:transparent;color:#f28c28;cursor:pointer}
.hce-ss-preview:hover,.hce-ss-preview.is-playing{background:#f28c28;color:#0e0d0a}
.hce-ss-stage{position:relative;aspect-ratio:5/4;border-radius:16px;overflow:hidden;background:radial-gradient(120% 90% at 50% 15%,#2b2823 0%,#0e0d0a 100%);border:1px solid #2e2a22;box-shadow:0 18px 40px rgba(0,0,0,.45)}
.hce-ss-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.hce-ss-stage .hint{position:absolute;left:14px;bottom:14px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#a89f8c;pointer-events:none;max-width:55%;line-height:1.3}
.hce-ss-stage .hce-sd-flat img{border-radius:8px}`;
    function injectStyle() {
      if (document.getElementById("hce-shops-style")) { return; }
      const s = document.createElement("style"); s.id = "hce-shops-style"; s.textContent = CSS; document.head.appendChild(s);
    }
    function assetUrl(p) { try { return new URL(p, document.baseURI).href; } catch (e) { return p; } }
    function loadThree(cb) {
      if (ROOT.THREE) { cb(ROOT.THREE); return; }
      if (ROOT.HCE_RX && typeof ROOT.HCE_RX.loadThree === "function") { ROOT.HCE_RX.loadThree().then(function (T) { cb(T); }, function () { cb(null); }); return; }
      cb(null);
    }
    const ease = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    const stages = new Map();

    function flat(el, src, isVideo) {
      const box = document.createElement("div"); box.className = "hce-sd-flat";
      const media = document.createElement(isVideo ? "video" : "img");
      media.src = src; if (isVideo) { media.muted = true; media.loop = true; media.autoplay = true; media.playsInline = true; }
      box.appendChild(media); el.appendChild(box);
    }

    function mountStage(el) {
      const d = el.dataset;
      if (el.classList.contains("hce-ss-stage")) {
        loadThree(function (THREE) {
          if (!THREE) { if (d.cover) { flat(el, d.cover, false); } return; }
          try { buildStereo(THREE, el, d); } catch (e) { try { console.error("[hce-shops] stereo stage", e); } catch (err) {} if (d.cover) { flat(el, d.cover, false); } }
        });
        return;
      }
      if (el.classList.contains("hce-sc-stage")) {
        loadThree(function (THREE) { if (!THREE) { return; } try { buildScent(THREE, el, d); } catch (e) { try { console.error("[hce-shops] scent stage", e); } catch (err) {} } });
        return;
      }
      if (el.classList.contains("hce-mg-stage")) {
        loadThree(function (THREE) {
          if (!THREE) { if (d.clip) { flat(el, d.clip, true); } return; }
          try { buildMindGames(THREE, el, d); } catch (e) { try { console.error("[hce-shops] mind games stage", e); } catch (err) {} if (d.clip) { flat(el, d.clip, true); } }
        });
        return;
      }
      if (el.classList.contains("hce-bb-stage")) {
        loadThree(function (THREE) {
          if (!THREE) { flat(el, d.front, false); return; }
          try { buildVhs(THREE, el, d); } catch (e) { try { console.error("[hce-shops] vhs stage", e); } catch (err) {} flat(el, d.front, false); }
        });
        return;
      }
      if (el.classList.contains("hce-nd-stage")) {
        loadThree(function (THREE) {
          if (!THREE) { flat(el, d.img, false); return; }
          try { buildNeon(THREE, el, d); } catch (e) { try { console.error("[hce-shops] neon stage", e); } catch (err) {} flat(el, d.img, false); }
        });
        return;
      }
      const kind = el.classList.contains("hce-sd-card") ? "card" : el.classList.contains("hce-sd-pack") ? "pack" : "disk";
      loadThree(function (THREE) {
        if (!THREE) { flat(el, d.front || d.cover, /\.mp4$/i.test(d.front || "")); return; }
        try { build3d(THREE, el, kind, d); } catch (e) { flat(el, d.front || d.cover, /\.mp4$/i.test(d.front || "")); }
      });
    }

    /* ---------------- Blockbuster: the VHS clamshell ----------------
       A rental case: the sleeve art wrapped over the front, spine and back, a hinge on the left,
       and the cassette inside when the case is opened. Drag to turn, a button to open. */
    function buildVhs(THREE, el, d) {
      const reduced = ROOT.matchMedia && ROOT.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const canvas = document.createElement("canvas"); el.appendChild(canvas);
      const hint = document.createElement("span"); hint.className = "hint"; hint.textContent = "Drag to turn · open the case for the tape"; el.appendChild(hint);
      const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(2, ROOT.devicePixelRatio || 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if ("outputColorSpace" in renderer) { renderer.outputColorSpace = THREE.SRGBColorSpace; }
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1.25, 0.1, 50); camera.position.set(0, 1.1, 5.2); camera.lookAt(0, 0.05, 0);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x1a2f7a, 0.9));
      const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(2.5, 4, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key);
      const fill = new THREE.DirectionalLight(0xf6c300, 0.35); fill.position.set(-3, 2, -2); scene.add(fill);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.35 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.95; floor.receiveShadow = true; scene.add(floor);
      const rig = new THREE.Group(); scene.add(rig);
      const loader = new THREE.TextureLoader();
      function tex(src) { const t = loader.load(assetUrl(src)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
      function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
      /* the case: 4:7 face, 1.1 units wide */
      const W = 1.1, Hh = W * 7 / 4, D = 0.32, T = 0.03;
      const shell = new THREE.MeshStandardMaterial({ color: 0x111116, roughness: 0.55 });
      const front = new THREE.MeshStandardMaterial({ map: tex(d.front), roughness: 0.5 });
      const back = new THREE.MeshStandardMaterial({ map: tex(d.back || d.front), roughness: 0.5 });
      const title = String(d.title || "");
      const spineTex = canvasTex(128, 896, function (c, w, h) {
        c.fillStyle = "#0b1f5c"; c.fillRect(0, 0, w, h); c.fillStyle = "#f6c300"; c.fillRect(0, 0, w, 90); c.fillRect(0, h - 90, w, 90);
        c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.fillStyle = "#fff"; c.font = "bold 44px Impact, Segoe UI, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(title.toUpperCase().slice(0, 30), 0, 0); c.restore();
        c.fillStyle = "#0b1f5c"; c.font = "bold 40px Impact, Segoe UI, sans-serif"; c.textAlign = "center"; c.fillText("VHS", w / 2, 62); c.fillText("BB", w / 2, h - 32);
      });
      const spine = new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.55 });
      /* back half (fixed) carries the back art on its outer face and the spine on its left */
      const backHalf = new THREE.Group(); rig.add(backHalf);
      const backPlate = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, T), [shell, shell, shell, shell, shell, back]); backPlate.position.z = -D / 2 + T / 2; backPlate.castShadow = true; backHalf.add(backPlate);
      const spinePlate = new THREE.Mesh(new THREE.BoxGeometry(T, Hh, D), [shell, spine, shell, shell, shell, shell]); spinePlate.position.x = -W / 2 + T / 2; spinePlate.castShadow = true; backHalf.add(spinePlate);
      const lipB = new THREE.Mesh(new THREE.BoxGeometry(W, T, D * 0.5), shell); lipB.position.set(0, -Hh / 2 + T / 2, -D / 4); backHalf.add(lipB);
      const lipT = lipB.clone(); lipT.position.y = Hh / 2 - T / 2; backHalf.add(lipT);
      /* The cassette inside. A VHS is 188 x 104 x 25 mm and stands in a clamshell on its long
         edge, spine label to the case spine, door to the opening edge, window side to the front
         cover: so here the long side runs up Y, the window faces +Z, the label sticker runs down
         the spine side of the face and the two reels sit one above the other behind the window,
         one fat and one thin because nobody rewinds. */
      const CW = 0.96, CH = 1.74, CD = 0.23, LIP = 0.05;
      const tapeMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.62 });
      const tapeMat2 = new THREE.MeshStandardMaterial({ color: 0x1c1c20, roughness: 0.5 });
      const tape = new THREE.Group(); tape.position.set(0, 0.06, -D / 2 + T + 0.14); backHalf.add(tape);
      /* the shell: a body set back by the window's depth, and a face frame around the window */
      const tapeBody = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, CD - LIP), tapeMat); tapeBody.position.z = -LIP / 2; tapeBody.castShadow = true; tape.add(tapeBody);
      const WX0 = -0.13, WX1 = 0.36, WY = 0.66; /* the window opening, biased to the door side */
      const zf = CD / 2 - LIP / 2;
      [[-CW / 2, WX0, -CH / 2, CH / 2], [WX1, CW / 2, -CH / 2, CH / 2], [WX0, WX1, WY, CH / 2], [WX0, WX1, -CH / 2, -WY]].forEach(function (r) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(r[1] - r[0], r[3] - r[2], LIP), tapeMat); m.position.set((r[0] + r[1]) / 2, (r[2] + r[3]) / 2, zf); tape.add(m);
      });
      /* what the window shows: a dark floor, then the reels */
      const cavity = new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0, WY * 2), new THREE.MeshStandardMaterial({ color: 0x1e1e22, roughness: 0.9 })); cavity.position.set((WX0 + WX1) / 2, 0, CD / 2 - LIP + 0.002); tape.add(cavity);
      const hubTex = canvasTex(256, 256, function (c, w, h) {
        c.clearRect(0, 0, w, h); c.fillStyle = "#d9d9dc"; c.beginPath(); c.arc(w / 2, h / 2, 118, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#8f8f94"; c.beginPath(); c.arc(w / 2, h / 2, 40, 0, Math.PI * 2); c.fill();
        c.strokeStyle = "#a9a9ae"; c.lineWidth = 12; for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3 + 0.3; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 44, h / 2 + Math.sin(a) * 44); c.lineTo(w / 2 + Math.cos(a) * 110, h / 2 + Math.sin(a) * 110); c.stroke(); }
      });
      const packMat = new THREE.MeshStandardMaterial({ color: 0x4a3324, roughness: 0.28, metalness: 0.35 });
      [[0.55, 0.34], [-0.55, 0.15]].forEach(function (r) {
        const g = new THREE.Group(); g.position.set(0.1, r[0], CD / 2 - LIP + 0.01); tape.add(g);
        const pack = new THREE.Mesh(new THREE.CylinderGeometry(r[1], r[1], 0.05, 48), packMat); pack.rotation.x = Math.PI / 2; g.add(pack);
        const hub = new THREE.Mesh(new THREE.CircleGeometry(0.105, 32), new THREE.MeshStandardMaterial({ map: hubTex, transparent: true, roughness: 0.5 })); hub.position.z = 0.028; g.add(hub);
      });
      /* the clear pane over the window, and a smoked tint so it reads as plastic, not a hole */
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0, WY * 2), new THREE.MeshPhysicalMaterial({ color: 0xbfc6d6, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false }));
      pane.position.set((WX0 + WX1) / 2, 0, CD / 2 + 0.001); tape.add(pane);
      /* the face label, down the spine side, reading along the long edge */
      const labelTex = canvasTex(256, 900, function (c, w, h) {
        c.fillStyle = "#f3efe2"; c.fillRect(0, 0, w, h); c.fillStyle = "#0b1f5c"; c.fillRect(0, 0, w, 70); c.fillStyle = "#f6c300"; c.fillRect(0, h - 40, w, 40);
        c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2);
        c.fillStyle = "#1a1b2e"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "bold 46px Segoe UI, sans-serif"; c.fillText(title.slice(0, 26), 0, -40);
        c.font = "26px Segoe UI, sans-serif"; c.fillStyle = "#5d6078"; c.fillText("Please be kind, rewind.", 0, 18);
        c.fillStyle = "#c00"; c.font = "bold 20px Segoe UI, sans-serif"; c.fillText("PROPERTY OF BLOCKBUSTER · SUMMER CITY", 0, 62); c.restore();
        c.save(); c.translate(w / 2, 35); c.fillStyle = "#f6c300"; c.font = "bold 30px Impact, Segoe UI, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("BLOCKBUSTER", 0, 0); c.restore();
      });
      const tapeLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.26, CH - 0.2), new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.85 })); tapeLabel.position.set(-CW / 2 + 0.17, 0, CD / 2 + 0.001); tape.add(tapeLabel);
      /* the VHS mark by the door, the door itself on the opening edge, the spine label on the spine edge */
      const vhsTex = canvasTex(256, 128, function (c, w, h) { c.clearRect(0, 0, w, h); c.fillStyle = "#8a8a90"; c.font = "italic bold 84px Impact, Segoe UI, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("VHS", w / 2, h / 2); });
      const vhs = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), new THREE.MeshStandardMaterial({ map: vhsTex, transparent: true, roughness: 0.6 })); vhs.position.set(CW / 2 - 0.2, -CH / 2 + 0.11, CD / 2 + 0.001); vhs.rotation.z = Math.PI / 2; tape.add(vhs);
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.02, CH - 0.16, CD - 0.02), tapeMat2); door.position.set(CW / 2 + 0.01, 0, 0); tape.add(door);
      const doorLine = new THREE.Mesh(new THREE.BoxGeometry(0.022, CH - 0.16, 0.012), new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.8 })); doorLine.position.set(CW / 2 + 0.011, 0, -CD / 2 + 0.07); tape.add(doorLine);
      const tapeSpineTex = canvasTex(128, 900, function (c, w, h) {
        c.fillStyle = "#f3efe2"; c.fillRect(0, 0, w, h); c.fillStyle = "#0b1f5c"; c.fillRect(0, 0, w, 60); c.fillStyle = "#f6c300"; c.fillRect(0, h - 60, w, 60);
        c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.fillStyle = "#1a1b2e"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "bold 50px Segoe UI, sans-serif"; c.fillText(title.toUpperCase().slice(0, 28), 0, 0); c.restore();
      });
      const tapeSpine = new THREE.Mesh(new THREE.PlaneGeometry(CD - 0.04, CH - 0.2), new THREE.MeshStandardMaterial({ map: tapeSpineTex, roughness: 0.85 })); tapeSpine.position.set(-CW / 2 - 0.001, 0, 0); tapeSpine.rotation.y = -Math.PI / 2; tape.add(tapeSpine);
      /* front half (hinged on the left) carries the sleeve art on its outer face */
      const hinge = new THREE.Group(); hinge.position.set(-W / 2, 0, D / 2 - T / 2); rig.add(hinge);
      const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, T), [shell, shell, shell, shell, front, shell]); frontPlate.position.x = W / 2; frontPlate.castShadow = true; hinge.add(frontPlate);
      const lipF = new THREE.Mesh(new THREE.BoxGeometry(W, T, D * 0.45), shell); lipF.position.set(W / 2, -Hh / 2 + T / 2, -D * 0.22); hinge.add(lipF);
      const lipF2 = lipF.clone(); lipF2.position.y = Hh / 2 - T / 2; hinge.add(lipF2);
      const lipR = new THREE.Mesh(new THREE.BoxGeometry(T, Hh, D * 0.45), shell); lipR.position.set(W - T / 2, 0, -D * 0.22); hinge.add(lipR);
      rig.position.y = 0.05;
      let open = false, openAt = performance.now() - 5000, drag = null, spinV = 0, idleY = -0.4, raf = 0;
      rig.rotation.y = idleY;
      const btn = document.createElement("button"); btn.className = "open"; btn.type = "button"; btn.textContent = "Open the case"; el.appendChild(btn);
      btn.addEventListener("click", function () { open = !open; openAt = performance.now(); btn.textContent = open ? "Close the case" : "Open the case"; });
      canvas.addEventListener("pointerdown", function (e) { drag = { x: e.clientX }; try { canvas.setPointerCapture(e.pointerId); } catch (err) {} });
      canvas.addEventListener("pointermove", function (e) { if (!drag) { return; } const dx = e.clientX - drag.x; spinV = dx * 0.01; rig.rotation.y += dx * 0.01; drag.x = e.clientX; idleY = rig.rotation.y; });
      canvas.addEventListener("pointerup", function () { drag = null; });
      function resize() { const w = el.clientWidth || 500, h = el.clientHeight || 400; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
      const ro = new ResizeObserver(resize); ro.observe(el); resize();
      function frame(now) {
        if (!document.contains(el)) { teardown(); return; }
        const raw = Math.min(1, (now - openAt) / 1500); const a = open ? raw : 1 - raw; const k = ease(a);
        hinge.rotation.y = -k * 2.6; rig.position.x = 0.5 * k; tape.position.z = -D / 2 + T + 0.14 + k * 0.5;
        if (!drag && Math.abs(spinV) > 0.0005) { rig.rotation.y += spinV; spinV *= 0.94; idleY = rig.rotation.y; }
        else if (!drag && !open && !reduced && raw >= 1) { rig.rotation.y = idleY = -0.4 + Math.sin(now * 0.0005) * 0.25; }
        renderer.render(scene, camera); raf = requestAnimationFrame(frame);
      }
      function teardown() { try { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); } catch (e) {} stages.delete(el); }
      stages.set(el, teardown);
      raf = requestAnimationFrame(frame);
    }

    function build3d(THREE, el, kind, d) {
      const reduced = ROOT.matchMedia && ROOT.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const canvas = document.createElement("canvas"); el.appendChild(canvas);
      const hint = document.createElement("span"); hint.className = "hint"; hint.textContent = kind === "disk" ? "Drag to turn · click to open the case" : kind === "pack" ? "Drag to turn · sealed until X-Press hands it over" : "Drag to turn to see the back"; el.appendChild(hint);
      const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(2, ROOT.devicePixelRatio || 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if ("outputColorSpace" in renderer) { renderer.outputColorSpace = THREE.SRGBColorSpace; }
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1.25, 0.1, 50); camera.position.set(0, 1.25, 5.0); camera.lookAt(0, 0.05, 0);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2637, 0.9));
      const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2.5, 4, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key);
      const rim = new THREE.DirectionalLight(0xff4fa3, 0.5); rim.position.set(-3, 2, -2); scene.add(rim);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.35 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.5; floor.receiveShadow = true; scene.add(floor);
      const rig = new THREE.Group(); scene.add(rig);
      const loader = new THREE.TextureLoader();
      function tex(src) { const t = loader.load(assetUrl(src)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
      function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
      let update = function () {};
      let openable = false;

      if (kind === "disk") {
        /* the cover insert: the clip's own frame under the title band; a video element grabs it */
        const W = 1.42, Hh = 1.25, D = 0.1;
        const clear = new THREE.MeshPhysicalMaterial({ color: 0xdfe6f5, roughness: 0.1, metalness: 0.05, transparent: true, opacity: 0.28, clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false });
        const black = new THREE.MeshStandardMaterial({ color: 0x111116, roughness: 0.5 });
        const tray = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, 0.02), black); tray.position.z = -0.04; tray.castShadow = true; rig.add(tray);
        const rimL = new THREE.Mesh(new THREE.BoxGeometry(0.04, Hh, D), black); rimL.position.set(-W / 2 + 0.02, 0, 0); rig.add(rimL);
        const rimR = rimL.clone(); rimR.position.x = W / 2 - 0.02; rig.add(rimR);
        const back = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, 0.012), clear); back.position.z = -D * 0.5; rig.add(back);
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.012, 64), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, function (c, w, h) {
          const gr = c.createConicGradient ? c.createConicGradient(0, w / 2, h / 2) : c.createLinearGradient(0, 0, w, h);
          ["#e8ecf5", "#ffd6f0", "#d6f0ff", "#e8ffe0", "#fff2c8", "#e8ecf5", "#f0d6ff", "#d6fff5", "#e8ecf5"].forEach(function (col, i, a) { gr.addColorStop(i / (a.length - 1), col); });
          c.fillStyle = gr; c.fillRect(0, 0, w, h);
        }), metalness: 0.55, roughness: 0.25 }));
        disc.rotation.x = Math.PI / 2; disc.position.set(0, -0.02, -0.024); rig.add(disc);
        const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 32), black); hole.rotation.x = Math.PI / 2; hole.position.copy(disc.position); hole.position.z += 0.004; rig.add(hole);
        /* $porn_list titles carry Harlowe verbatim escapes (BIG`_`TITS.EXE); the clip path is relative to img/ */
        const title = (d.title || "DISK.EXE").replace(/`/g, ""), type = d.type || "", blurb = d.blurb || "", price = d.price || "";
        const coverSrc = d.cover ? (/^(img\/|https?:|data:|\/)/.test(d.cover) ? d.cover : "img/" + d.cover) : "";
        const label = new THREE.Mesh(new THREE.RingGeometry(0.09, 0.3, 64), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, function (c, w, h) {
          c.fillStyle = "#ff4fa3"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.textAlign = "center";
          c.font = "bold 52px Segoe UI, sans-serif"; c.fillText(title.slice(0, 18), w / 2, 120);
          c.font = "30px Segoe UI, sans-serif"; c.fillText("SERENDIPITY COMICS", w / 2, h - 110);
        }), roughness: 0.35 }));
        label.position.set(0, -0.02, -0.017); rig.add(label);
        const coverCanvas = document.createElement("canvas"); coverCanvas.width = 1024; coverCanvas.height = 900;
        const cg = coverCanvas.getContext("2d");
        function paintCover(frame) {
          cg.fillStyle = "#0b0b10"; cg.fillRect(0, 0, 1024, 900);
          if (frame) { const ih = 1024 * frame.h / frame.w; cg.drawImage(frame.el, 0, 130, 1024, ih); }
          cg.fillStyle = "#ff4fa3"; cg.fillRect(0, 0, 1024, 130); cg.fillStyle = "#fff"; cg.font = "bold 84px Impact, Segoe UI, sans-serif"; cg.textAlign = "left"; cg.fillText(title, 34, 96);
          cg.fillStyle = "rgba(0,0,0,.65)"; cg.fillRect(0, 750, 1024, 150); cg.fillStyle = "#fff"; cg.font = "600 36px Segoe UI, sans-serif";
          const words = blurb.split(" "); let line = "", y = 812; words.forEach(function (wd) { const t = line ? line + " " + wd : wd; if (cg.measureText(t).width > 950) { cg.fillText(line, 34, y); line = wd; y += 42; } else { line = t; } }); if (line && y < 860) { cg.fillText(line, 34, y); }
          cg.fillStyle = "#e9c46a"; cg.font = "28px Segoe UI, sans-serif"; cg.fillText((type + " · SERENDIPITY COMICS · " + price).toUpperCase(), 34, 884);
        }
        paintCover(null);
        const coverTex = new THREE.CanvasTexture(coverCanvas); coverTex.colorSpace = THREE.SRGBColorSpace;
        if (coverSrc) {
          const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = assetUrl(coverSrc);
          v.addEventListener("loadeddata", function () { try { v.currentTime = Math.min(3, (v.duration || 6) / 3); } catch (e) {} });
          v.addEventListener("seeked", function () { paintCover({ el: v, w: v.videoWidth, h: v.videoHeight }); coverTex.needsUpdate = true; });
          v.load();
        }
        const coverMat = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.55 });
        const paper = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
        const hinge = new THREE.Group(); hinge.position.set(-W / 2, 0, D * 0.5); rig.add(hinge);
        const lid = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, 0.014), clear); lid.position.set(W / 2, 0, 0); hinge.add(lid);
        const cover = new THREE.Mesh(new THREE.BoxGeometry(W - 0.06, Hh - 0.06, 0.006), [paper, paper, paper, paper, coverMat, coverMat]); cover.position.set(W / 2, 0, -0.02); hinge.add(cover);
        openable = true;
        update = function (a, now) { const k = ease(a); hinge.rotation.y = -k * 2.4; rig.position.x = 0.55 * k; disc.rotation.y = now * 0.0004; label.rotation.z = -now * 0.0004; };
      } else if (kind === "pack") {
        /* a booster pack: a foil pouch, crimped top and bottom, puffed a little by the cards inside;
           the card-back art printed on the front under the pack's name, the tint by product */
        const tint = d.tint || "pink", name = (d.name || "Booster Pack").toUpperCase(), price = d.price || "";
        const W = 1.05, Hh = 1.5, D = 0.12, crimp = 0.13;
        /* no environment map on this stage, so high metalness only goes dark: the foil reads through clearcoat and a bright key instead */
        const col = tint === "gold" ? { foil: 0xf3d27a, band: "#e9c46a", ink: "#1a0f12", metal: 0.35 } : tint === "silver" ? { foil: 0xe6e9ef, band: "#d9dde6", ink: "#1a0f12", metal: 0.3 } : { foil: 0xff5c9e, band: "#ff3d8a", ink: "#ffffff", metal: 0.2 };
        const art = new Image(); art.crossOrigin = "anonymous";
        const faceCanvas = document.createElement("canvas"); faceCanvas.width = 700; faceCanvas.height = 1000;
        const fg = faceCanvas.getContext("2d");
        function paintFace(img) {
          fg.fillStyle = "#3a1030"; fg.fillRect(0, 0, 700, 1000);
          if (img) { const s = Math.max(700 / img.width, 1000 / img.height); const w = img.width * s, h = img.height * s; fg.drawImage(img, (700 - w) / 2, (1000 - h) / 2 - 40, w, h); }
          if (tint === "silver") { fg.fillStyle = "rgba(120,120,130,.55)"; fg.fillRect(0, 0, 700, 1000); }
          const gr = fg.createLinearGradient(0, 560, 0, 1000); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.85)"); fg.fillStyle = gr; fg.fillRect(0, 560, 700, 440);
          fg.fillStyle = col.band; fg.fillRect(0, 60, 700, 74); fg.fillStyle = col.ink; fg.font = "bold 44px Impact, Segoe UI, sans-serif"; fg.textAlign = "center"; fg.fillText("X-CHANGE BATTLES", 350, 113);
          fg.fillStyle = "#fff"; fg.font = "bold 66px Impact, Segoe UI, sans-serif"; fg.textAlign = "left";
          const words = name.split(" "); let line = "", y = 860; const lines = []; words.forEach(function (wd) { const t = line ? line + " " + wd : wd; if (fg.measureText(t).width > 620) { lines.push(line); line = wd; } else { line = t; } }); if (line) { lines.push(line); }
          y = 900 - (lines.length - 1) * 70; lines.forEach(function (l) { fg.fillText(l, 40, y); y += 70; });
          fg.fillStyle = col.band; fg.font = "bold 28px Segoe UI, sans-serif"; fg.fillText("5 CARDS  ·  " + price, 40, 950);
          fg.strokeStyle = "rgba(255,255,255,.35)"; fg.lineWidth = 3; fg.strokeRect(14, 14, 672, 972);
        }
        paintFace(null);
        const faceTex = new THREE.CanvasTexture(faceCanvas); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 4;
        art.onload = function () { paintFace(art); faceTex.needsUpdate = true; }; art.src = assetUrl(d.back || "img/XChangeBattles/pics/card_back.jpg");
        const foilMat = new THREE.MeshPhysicalMaterial({ color: col.foil, metalness: col.metal, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.2, envMapIntensity: 1.4 });
        const faceMat = new THREE.MeshPhysicalMaterial({ map: faceTex, metalness: 0.12, roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.12 });
        const fill = new THREE.DirectionalLight(0xffffff, 0.9); fill.position.set(-2, 1.5, 4); scene.add(fill);
        const backTex = canvasTex(512, 720, function (c, w, h) {
          c.fillStyle = "#1a0f12"; c.fillRect(0, 0, w, h); c.fillStyle = col.band; c.fillRect(0, 40, w, 50); c.fillStyle = col.ink; c.font = "bold 30px Impact, Segoe UI, sans-serif"; c.textAlign = "center"; c.fillText("X-CHANGE BATTLES", w / 2, 76);
          c.fillStyle = "#cdbfd6"; c.font = "22px Segoe UI, sans-serif"; ["5 TRADING CARDS", "Contents vary. Do not eat.", "Not a play deck. Not a toy.", "Made in Summer City."].forEach(function (t, i) { c.fillText(t, w / 2, 200 + i * 44); });
          c.fillStyle = "#fff"; for (let i = 0; i < 40; i++) { c.fillRect(120 + i * 7, 560, i % 3 === 0 ? 3 : 1.5, 70); }
          c.font = "18px Consolas, monospace"; c.fillStyle = "#cdbfd6"; c.fillText("7 41000 " + (tint === "gold" ? "60600" : tint === "silver" ? "10000" : "15000") + " 5", w / 2, 660);
        });
        const backMat = new THREE.MeshPhysicalMaterial({ map: backTex, metalness: 0.2, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 });
        /* the pouch: a rounded box puffed in the middle, the crimps as flat tabs top and bottom */
        const pouch = new THREE.Mesh(new THREE.BoxGeometry(W, Hh - crimp * 2, D, 12, 16, 1), [foilMat, foilMat, foilMat, foilMat, faceMat, backMat]);
        const pos = pouch.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const k = (1 - Math.pow(Math.abs(x) / (W / 2), 2)) * (1 - Math.pow(Math.abs(y) / ((Hh - crimp * 2) / 2), 2)); pos.setZ(i, z + Math.sign(z) * k * 0.06); }
        pos.needsUpdate = true; pouch.geometry.computeVertexNormals(); pouch.castShadow = true; rig.add(pouch);
        const top = new THREE.Mesh(new THREE.BoxGeometry(W, crimp, 0.012), foilMat); top.position.y = (Hh - crimp) / 2; top.castShadow = true; rig.add(top);
        const bot = top.clone(); bot.position.y = -(Hh - crimp) / 2; rig.add(bot);
        /* the crimp ridges: thin bars across each tab */
        const ridge = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.9, transparent: true, opacity: 0.25 });
        [top, bot].forEach(function (tab) { for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, 0.008, 0.016), ridge); r.position.set(0, tab.position.y - crimp / 2 + 0.02 + i * 0.03, 0); rig.add(r); } });
        rig.position.y = 0.3;
        update = function (a, now) { const b = Math.sin(now * 0.0015) * 0.01; rig.position.y = 0.3 + b; };
      } else {
        const cw = 0.95, ch = cw * 1024 / 732;
        const isVideo = /\.mp4$/i.test(d.front || "");
        let frontMat;
        if (isVideo) {
          const v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.crossOrigin = "anonymous"; v.src = assetUrl(d.front); v.play().catch(function () {});
          const vt = new THREE.VideoTexture(v); vt.colorSpace = THREE.SRGBColorSpace; frontMat = new THREE.MeshStandardMaterial({ map: vt, roughness: 0.35 });
        } else { frontMat = new THREE.MeshStandardMaterial({ map: tex(d.front), roughness: 0.4 }); }
        const backMat = new THREE.MeshStandardMaterial({ map: tex(d.back || "img/tc/reverse.png"), roughness: 0.45 });
        const edge = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.8 });
        const card = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.008), [edge, edge, edge, edge, frontMat, backMat]); card.castShadow = true; rig.add(card);
        /* a toploader: open at the top, flush with the card's top edge, running past its bottom */
        const sleeve = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.1, ch + 0.12, 0.05), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.3, clearcoat: 1, depthWrite: false }));
        sleeve.position.y = -0.06; rig.add(sleeve);
        rig.position.y = 0.24;   /* keep the whole card above the shadow floor, which clips transparent faces below it */
        update = function (a, now) { const b = Math.sin(now * 0.0015) * 0.01; card.position.y = b; sleeve.position.y = -0.06 + b; };
      }

      let open = false, openAt = performance.now() - 5000, drag = null, spinV = 0, idleY = -0.35, raf = 0;
      rig.rotation.y = idleY;
      if (openable) {
        const btn = document.createElement("button"); btn.className = "open"; btn.type = "button"; btn.textContent = "Open the case"; el.appendChild(btn);
        btn.addEventListener("click", function () { open = !open; openAt = performance.now(); btn.textContent = open ? "Close the case" : "Open the case"; });
      }
      canvas.addEventListener("pointerdown", function (e) { drag = { x: e.clientX }; try { canvas.setPointerCapture(e.pointerId); } catch (err) {} });
      canvas.addEventListener("pointermove", function (e) { if (!drag) { return; } const dx = e.clientX - drag.x; spinV = dx * 0.01; rig.rotation.y += dx * 0.01; drag.x = e.clientX; idleY = rig.rotation.y; });
      canvas.addEventListener("pointerup", function () { drag = null; });
      function resize() { const w = el.clientWidth || 500, h = el.clientHeight || 400; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
      const ro = new ResizeObserver(resize); ro.observe(el); resize();
      function frame(now) {
        if (!document.contains(el)) { teardown(); return; }
        const raw = Math.min(1, (now - openAt) / 1800); const a = open ? raw : 1 - raw;
        if (!drag && Math.abs(spinV) > 0.0005) { rig.rotation.y += spinV; spinV *= 0.94; idleY = rig.rotation.y; }
        else if (!drag && !open && !reduced && raw >= 1) { rig.rotation.y = idleY = -0.35 + Math.sin(now * 0.0005) * 0.25; }
        update(a, now);
        renderer.render(scene, camera); raf = requestAnimationFrame(frame);
      }
      function teardown() { try { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); } catch (e) {} stages.delete(el); }
      stages.set(el, teardown);
      raf = requestAnimationFrame(frame);
    }


    /* ---------------- Neon Desires: the counter after dark ----------------
       One stage per catalogue item (`.hce-nd-stage[data-item]`), drawn from the models Athena approved
       one by one in the mockup: lathe profiles for the toys, one band builder fed a spec per choker.
       An item this file has no model for (a third-party registration) falls back to its own photo. */
    function neonBuilders(THREE) {
      function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
      function lathe(points, segs) { return new THREE.LatheGeometry(points.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), segs || 96); }
      /* ---------- Galaxy Swirl Dildo ---------- */
      function buildDildo() {
        const g = new THREE.Group();
        /* profile, base to tip: a short neck, a flared rim, a full shaft that tapers smoothly to a rounded tip; no ridge, as in the shop art */
        const pts = [[0, 0], [0.14, 0], [0.15, 0.1], [0.33, 0.16], [0.35, 0.22], [0.31, 0.3], [0.3, 0.55], [0.3, 0.9], [0.28, 1.25], [0.25, 1.55], [0.2, 1.78], [0.12, 1.92], [0, 1.97]];
        /* soft marbled swirl: wide blurred ribbons of pink, violet and teal */
        const swirl = canvasTex(1024, 1024, function (c, w, h) {
          c.fillStyle = '#ff3fc4'; c.fillRect(0, 0, w, h);
          const cols = ['#8a3dff', '#35d0e8', '#ff2fb0', '#c04cff', '#ff8be0', '#40c8f0', '#ff3fc4'];
          c.filter = 'blur(10px)';
          for (let i = 0; i < 18; i++) { c.strokeStyle = cols[i % cols.length]; c.lineWidth = 60 + (i % 3) * 40; c.globalAlpha = 0.9; c.beginPath(); for (let y = -80; y <= h + 80; y += 8) { const x = (i * 62 + y * 0.55 + Math.sin(y * 0.009 + i * 1.7) * 120) % (w + 300) - 150; if (y === -80) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); }
          c.filter = 'none'; c.globalAlpha = 1;
        });
        const sil = new THREE.MeshPhysicalMaterial({ map: swirl, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.15, sheen: 0.4, sheenColor: new THREE.Color(0xffc8f0), envMapIntensity: 0.9 });
        const shaft = new THREE.Mesh(lathe(pts, 128), sil); shaft.castShadow = true; g.add(shaft);
        /* the round brilliant gem: a low-poly sphere with flat shading reads as a cut stone */
        const gemMat = new THREE.MeshPhysicalMaterial({ color: 0xf4f7ff, metalness: 0.2, roughness: 0.02, clearcoat: 1, iridescence: 0.8, iridescenceIOR: 1.7, transparent: true, opacity: 0.88, envMapIntensity: 2.8, flatShading: true });
        const gem = new THREE.Mesh(new THREE.SphereGeometry(0.31, 8, 5), gemMat); gem.position.y = -0.3; gem.castShadow = true; g.add(gem);
        /* lying flat on the counter, gem to the right */
        g.rotation.z = Math.PI / 2; g.rotation.y = 0.15; g.position.set(0.25, -0.16, 0);
        g.userData.update = function (now) {};
        return g;
      }

      /* ---------- Glass Butt Plug ---------- */
      function buildPlug() {
        const g = new THREE.Group();
        /* profile: a flat round base, a slim neck, a tapered bulb; radii in x, height in y */
        const pts = [[0, 0], [0.40, 0], [0.42, 0.03], [0.40, 0.07], [0.16, 0.11], [0.12, 0.22], [0.13, 0.34], [0.22, 0.44], [0.33, 0.62], [0.37, 0.84], [0.34, 1.04], [0.24, 1.22], [0.11, 1.32], [0, 1.34]];
        /* glass without the transmission pass: a clear, highly reflective shell drawn from both sides */
        const glass = new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, metalness: 0.05, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.32, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false, specularIntensity: 1.2 });
        const body = new THREE.Mesh(lathe(pts, 128), glass); body.castShadow = true; g.add(body);
        /* a faint inner core so the bulb reads as solid glass rather than a bubble */
        const core = new THREE.Mesh(lathe(pts.map(function (p) { return [p[0] * 0.55, p[1] * 0.96 + 0.02]; }), 64), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.18, envMapIntensity: 1.5, depthWrite: false }));
        g.add(core);
        g.rotation.z = Math.PI / 2 - 0.25; g.rotation.y = 0.3; g.position.set(0.15, -0.08, 0);
        g.userData.update = function (now) {};
        return g;
      }

      /* ---------- Remote Vibrating Egg ---------- */
      function buildEgg() {
        const g = new THREE.Group();
        const pink = new THREE.MeshPhysicalMaterial({ color: 0xf0208a, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.45, sheen: 0.6, sheenColor: new THREE.Color(0xff9ccf), envMapIntensity: 0.55 });
        const cap = new THREE.MeshPhysicalMaterial({ color: 0xd8157a, roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.45, envMapIntensity: 0.5 });
        /* true egg profile: wide base, narrow crown; seam and cap at 30% height */
        const pts = []; const H = 1.0, Rb = 0.36;
        for (let i = 0; i <= 48; i++) { const t = i / 48; const r = Rb * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.32) / (t < 0.32 ? 0.33 : 0.68), 2))); pts.push([r * (t < 0.02 ? t / 0.02 : 1), t * H]); }
        const body = new THREE.Mesh(lathe(pts, 96), pink); body.castShadow = true; g.add(body);
        const seam = new THREE.Mesh(new THREE.TorusGeometry(Rb * 0.985, 0.006, 8, 96), new THREE.MeshStandardMaterial({ color: 0x9a0d55, roughness: 0.7 })); seam.rotation.x = Math.PI / 2; seam.position.y = 0.3; g.add(seam);
        const base = new THREE.Mesh(lathe(pts.filter(function (p) { return p[1] <= 0.3; }).concat([[0.355, 0.3], [0, 0.3]]), 96), cap); base.scale.set(1.002, 1, 1.002); g.add(base);
        const steel = new THREE.MeshStandardMaterial({ color: 0xd8dce4, metalness: 1, roughness: 0.2, envMapIntensity: 1.4 });
        /* two steel grommets seated on the shell, either side of the front; the retrieval loop runs out of one and back into the other */
        const ry = 0.12, rr = 0.36 * Math.sqrt(1 - Math.pow((ry - 0.32) / 0.33, 2));
        const gA = new THREE.Vector3(rr * Math.cos(0.55), ry, rr * Math.sin(0.55)), gB = new THREE.Vector3(rr * Math.cos(-0.55), ry, rr * Math.sin(-0.55));
        [gA, gB].forEach(function (p) { const gr = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.011, 10, 24), steel); gr.position.copy(p); gr.lookAt(0, ry, 0); g.add(gr); });
        const loop = new THREE.CatmullRomCurve3([gA.clone(), new THREE.Vector3(0.62, 0.05, 0.36), new THREE.Vector3(0.95, 0.012, 0.3), new THREE.Vector3(1.05, 0.012, 0), new THREE.Vector3(0.95, 0.012, -0.3), new THREE.Vector3(0.62, 0.05, -0.36), gB.clone()], false, 'centripetal');
        const cord = new THREE.Mesh(new THREE.TubeGeometry(loop, 120, 0.014, 10, false), new THREE.MeshPhysicalMaterial({ color: 0xff2f96, roughness: 0.35, clearcoat: 0.5 })); cord.castShadow = true; g.add(cord);
        g.position.set(-0.15, -0.5, 0); g.rotation.y = -0.35;
        g.userData.update = function (now) { const k = 1 + Math.sin(now * 0.02) * 0.003; body.scale.set(k, 1, k); };
        return g;
      }

      /* ---------- Silicone Cock Ring ---------- */
      function buildRing() {
        const g = new THREE.Group();
        const black = new THREE.MeshPhysicalMaterial({ color: 0x17171b, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5, sheen: 0.5, sheenColor: new THREE.Color(0x55505c), envMapIntensity: 0.5 });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.075, 24, 120), black); ring.rotation.x = Math.PI / 2; ring.castShadow = true; g.add(ring);
        /* the bullet pocket on one side: a thicker sleeve that holds the mini vibe, sitting tangent to the ring */
        const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.28, 8, 24), black); sleeve.rotation.x = Math.PI / 2; sleeve.position.set(-0.62, 0, 0); sleeve.castShadow = true; g.add(sleeve);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 24), new THREE.MeshStandardMaterial({ color: 0x2a2a30, roughness: 0.6 })); cap.rotation.x = Math.PI / 2; cap.position.set(-0.62, 0, 0.275); g.add(cap);
        g.position.set(0.1, -0.37, 0); g.rotation.y = 0.6; g.rotation.z = -0.045;
        g.userData.update = function (now) {};
        return g;
      }

      /* ---------- Pink Fluffy Tail Plug ---------- */
      function buildTail() {
        const g = new THREE.Group();
        const steel = new THREE.MeshStandardMaterial({ color: 0xe8ecf2, metalness: 1, roughness: 0.08, envMapIntensity: 1.8 });
        /* chrome teardrop: flared base, neck ring, bulb, rounded tip */
        const pts = [[0, 0], [0.3, 0], [0.32, 0.03], [0.3, 0.06], [0.14, 0.08], [0.12, 0.14], [0.13, 0.2], [0.22, 0.26], [0.3, 0.4], [0.33, 0.6], [0.3, 0.8], [0.2, 0.95], [0.09, 1.04], [0, 1.07]];
        const plug = new THREE.Mesh(lathe(pts, 96), steel); plug.castShadow = true; g.add(plug);
        /* the tail: a thick pink core with thousands of short fine hairs; it trails away from the base and curls back */
        const spine = new THREE.CatmullRomCurve3([new THREE.Vector3(0.02, -0.02, 0), new THREE.Vector3(0.12, -0.5, 0.1), new THREE.Vector3(0.16, -0.95, 0.45), new THREE.Vector3(0.16, -1.2, 0.95), new THREE.Vector3(0.14, -1.15, 1.45)]);
        const coreMat = new THREE.MeshStandardMaterial({ color: 0xe8348f, roughness: 1 });
        const core = new THREE.Mesh(new THREE.TubeGeometry(spine, 60, 0.2, 16, false), coreMat); g.add(core);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 16), coreMat); tip.position.copy(spine.getPointAt(1)); g.add(tip);
        const N = 26000;
        const hair = new THREE.InstancedMesh(new THREE.ConeGeometry(0.0045, 0.24, 4, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, sheen: 0.5, sheenColor: new THREE.Color(0xff9ad4) }), N);
        const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
        for (let i = 0; i < N; i++) {
          const onCap = i > N - 2600; const t = onCap ? 1 : 0.02 + Math.random() * 0.98; const p = spine.getPointAt(t); const tan = spine.getTangentAt(t);
          const ang = Math.random() * Math.PI * 2; const nrm = new THREE.Vector3().crossVectors(tan, up).normalize(); const bin = new THREE.Vector3().crossVectors(tan, nrm);
          let radial = nrm.clone().multiplyScalar(Math.cos(ang)).add(bin.clone().multiplyScalar(Math.sin(ang)));
          if (onCap) { const ph = Math.random() * Math.PI / 2; radial = radial.multiplyScalar(Math.cos(ph)).add(tan.clone().multiplyScalar(Math.sin(ph))).normalize(); }
          const dir = radial.clone().add(tan.clone().multiplyScalar((Math.random() - 0.5) * 0.9)).add(new THREE.Vector3((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5)).normalize();
          const len = 0.55 + Math.random() * 0.75;
          q.setFromUnitVectors(up, dir); const pos = p.clone().add(radial.clone().multiplyScalar(0.17 + Math.random() * 0.04)).add(dir.clone().multiplyScalar(len * 0.13));
          m4.compose(pos, q, new THREE.Vector3(1, len, 1)); hair.setMatrixAt(i, m4);
          col.setHSL(0.9 + Math.random() * 0.035, 0.9, 0.42 + Math.random() * 0.2); hair.setColorAt(i, col);
        }
        hair.castShadow = true; g.add(hair);
        /* lying on its side: plug pointing left, tail trailing right and curling toward the counter's edge */
        g.rotation.z = Math.PI / 2; g.rotation.y = 0.35; g.position.set(-0.35, -0.17, -0.55);
        g.userData.update = function (now) { hair.rotation.y = Math.sin(now * 0.0012) * 0.012; };
        return g;
      }

      /* ---------- the chokers: one builder, a spec per pill ----------
         band: leather | velvet | satin | reinforced  · studs: none | rivets | spikes  · gemShape: round | oval | heart · crosses, filigree */
      function buildChoker(spec) {
        const g = new THREE.Group();
        const mats = {
          leather: new THREE.MeshPhysicalMaterial({ color: spec.colour, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.3, sheenColor: new THREE.Color(0x3a3344), envMapIntensity: 0.6 }),
          velvet: new THREE.MeshPhysicalMaterial({ color: spec.colour, roughness: 1, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color(spec.colour).lerp(new THREE.Color(0xffffff), 0.35), envMapIntensity: 0.15 }),
          satin: new THREE.MeshPhysicalMaterial({ color: spec.colour, roughness: 0.25, clearcoat: 0.9, clearcoatRoughness: 0.15, sheen: 0.8, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 1.1 }),
          reinforced: new THREE.MeshPhysicalMaterial({ color: spec.colour, roughness: 0.7, clearcoat: 0.15, envMapIntensity: 0.4 }),
        };
        const bandMat = mats[spec.band] || mats.leather;
        const R = 1.05, H = spec.height || 6.5;
        const band = new THREE.Mesh(new THREE.TorusGeometry(R, 0.022, 16, 200), bandMat); band.scale.z = H; band.rotation.x = Math.PI / 2; band.castShadow = true; g.add(band);
        const steel = new THREE.MeshStandardMaterial({ color: spec.metal || 0xcfd3dc, metalness: 1, roughness: 0.25, envMapIntensity: 1.4 });
        if (spec.band === 'leather' || spec.band === 'reinforced') {
          const stitchMat = new THREE.MeshStandardMaterial({ color: spec.stitch || 0x8a7f96, roughness: 0.8 });
          [0.1, -0.1].forEach(function (y) { const st = new THREE.Mesh(new THREE.TorusGeometry(R + 0.024, 0.004, 6, 200), stitchMat); st.rotation.x = Math.PI / 2; st.position.y = y; g.add(st); });
        }
        const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 12, 32), steel); buckle.position.set(0, 0, -R - 0.03); buckle.scale.set(1, 1.5, 1); g.add(buckle);
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 8), steel); pin.position.set(0, 0, -R - 0.03); g.add(pin);
        const front = function (a) { return Math.abs(Math.sin(a)) < (spec.frontGap || 0.25) && Math.cos(a) > 0; };
        const onBand = function (m, a, y, out) { m.position.set(Math.sin(a) * (R + (out || 0.02)), y, Math.cos(a) * (R + (out || 0.02))); m.lookAt(0, y, 0); return m; };
        function crossStud(a, y) {
          /* a flared cross with a bead at the heart, laid flat on the band */
          const c = new THREE.Group();
          [0, Math.PI / 2].forEach(function (rz) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.014), steel); arm.rotation.z = rz; c.add(arm);
            [-0.055, 0.055].forEach(function (e) { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.03, 6), steel); tip.position.set(e, 0, 0); tip.rotation.z = (e < 0 ? Math.PI / 2 : -Math.PI / 2) + rz; tip.position.applyAxisAngle(new THREE.Vector3(0, 0, 1), rz); c.add(tip); }); });
          const bead = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), steel); c.add(bead);
          return onBand(c, a, y, 0.03);
        }
        if (spec.studs) {
          const rows = spec.rows || [0]; const count = spec.count || (spec.studs === 'spikes' ? 18 : 24);
          rows.forEach(function (y, ri) {
            for (let i = 0; i < count; i++) {
              const a = (i + 0.5 + ri * 0.5) / count * Math.PI * 2; if (front(a)) continue;
              if (spec.crossStuds && i % 2 === 1) { g.add(crossStud(a, y)); continue; }
              let m;
              if (spec.studs === 'spikes') { m = new THREE.Mesh(new THREE.ConeGeometry(spec.spikeR || 0.035, spec.spikeH || 0.11, 12), steel); onBand(m, a, y); m.rotateX(-Math.PI / 2); }
              else { m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), steel); m.scale.z = 0.5; onBand(m, a, y); }
              g.add(m);
            }
          });
        }
        if (spec.chains) {
          /* two rows of fine chain along the band edges: tiny alternating links on an instanced mesh */
          const links = 160; const inst = new THREE.InstancedMesh(new THREE.TorusGeometry(0.012, 0.004, 6, 12), steel, links * 2);
          const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
          let k = 0; spec.chains.forEach(function (y) { for (let i = 0; i < links; i++) { const a = i / links * Math.PI * 2; p.set(Math.sin(a) * (R + 0.026), y, Math.cos(a) * (R + 0.026)); e.set(i % 2 ? Math.PI / 2 : 0, a, 0); q.setFromEuler(e); m4.compose(p, q, one); inst.setMatrixAt(k++, m4); } });
          g.add(inst);
        }
        if (spec.dangles) {
          /* crosses hanging on short chains from the lower edge, spaced across the front half */
          [-0.95, -0.62, -0.32, 0.32, 0.62, 0.95].forEach(function (a) {
            const x = Math.sin(a) * (R + 0.02), z = Math.cos(a) * (R + 0.02), y0 = -(H * 0.022) - 0.01;
            for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0035, 6, 12), steel); l.position.set(x, y0 - 0.012 - i * 0.02, z); l.rotation.y = a + (i % 2 ? Math.PI / 2 : 0); g.add(l); }
            const c = new THREE.Group(); const v = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.13, 0.012), steel); const h = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.012), steel); h.position.y = 0.03; c.add(v); c.add(h);
            c.position.set(x, y0 - 0.075 - 0.08, z); c.rotation.y = a; g.add(c);
          });
        }
        const gemColor = new THREE.Color(spec.gem);
        const bz = spec.gemR ? spec.gemR + 0.015 : 0.09; const bezel = new THREE.Mesh(new THREE.CylinderGeometry(bz, bz, 0.05, 32), steel); bezel.position.set(0, 0.02, R + 0.02); bezel.rotation.x = Math.PI / 2; if (spec.gemShape === 'oval') { bezel.scale.x = 1.35; } g.add(bezel);
        let gemGeo;
        if (spec.gemShape === 'heart') {
          const sh = new THREE.Shape(); sh.moveTo(0, -0.08); sh.bezierCurveTo(0.09, 0.0, 0.11, 0.06, 0.055, 0.075); sh.bezierCurveTo(0.03, 0.09, 0.005, 0.07, 0, 0.045); sh.bezierCurveTo(-0.005, 0.07, -0.03, 0.09, -0.055, 0.075); sh.bezierCurveTo(-0.11, 0.06, -0.09, 0.0, 0, -0.08);
          gemGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.02, bevelSegments: 3 });
        } else if (spec.faceted) { gemGeo = new THREE.SphereGeometry(spec.gemR || 0.09, 10, 7); }
        else { gemGeo = new THREE.SphereGeometry(0.07, 32, 32); }
        const gemMat = new THREE.MeshPhysicalMaterial({ color: gemColor, emissive: gemColor, emissiveIntensity: spec.glow == null ? 1.6 : spec.glow, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.95, flatShading: !!spec.faceted });
        const gem = new THREE.Mesh(gemGeo, gemMat); gem.position.set(0, 0.02, R + 0.04);
        if (spec.gemShape === 'heart') { gem.position.z = R + 0.03; } else { gem.scale.z = 0.6; if (spec.gemShape === 'oval') { gem.scale.x = 1.35; } }
        g.add(gem);
        const glow = new THREE.PointLight(gemColor, spec.glow === 0 ? 0 : 6, 2.5); glow.position.set(0, 0.1, R + 0.15); g.add(glow);
        if (spec.filigree) {
          /* baroque frame round the gem: an oval ring, scroll curls at the points and beads between */
          const fr = new THREE.Group();
          const oval = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 8, 64), steel); oval.scale.set(1.2, 1.55, 1); fr.add(oval);
          const inner = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.007, 8, 64), steel); inner.scale.set(1.2, 1.55, 1); fr.add(inner);
          [[0, 0.27], [0, -0.27], [0.23, 0], [-0.23, 0], [0.17, 0.2], [-0.17, 0.2], [0.17, -0.2], [-0.17, -0.2]].forEach(function (p, i) {
            const curl = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 24, Math.PI * 1.5), steel); curl.position.set(p[0], p[1], 0); curl.rotation.z = Math.atan2(p[1], p[0]) + Math.PI / 2 + (i % 2 ? 0.6 : -0.6); fr.add(curl);
            const curl2 = curl.clone(); curl2.scale.setScalar(0.6); curl2.position.set(p[0] * 1.3, p[1] * 1.3, 0); curl2.rotation.z += Math.PI; fr.add(curl2);
          });
          for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), steel); b.position.set(Math.cos(a) * 0.15 * 1.2 * 1.12, Math.sin(a) * 0.15 * 1.55 * 1.12, 0); fr.add(b); }
          fr.position.set(0, 0.02, R + 0.01); g.add(fr);
        }
        /* rest on the counter: half the band height, plus the drop of any dangles */
        g.position.y = -0.5 + H * 0.022 + (spec.dangles ? 0.24 : 0) + 0.07; g.rotation.x = 0.06;
        g.userData.update = function (now) {
          if (spec.shuffle) { gemColor.setHSL((now * 0.00012) % 1, 0.7, 0.7); gemMat.color.copy(gemColor); gemMat.emissive.copy(gemColor); glow.color.copy(gemColor); }
          const beat = spec.throb ? (0.5 + Math.abs(Math.sin(now * 0.006)) * 1.6) : (1.4 + Math.sin(now * 0.003) * 0.4);
          const dim = spec.glow == null ? 1 : spec.glow / 1.6;
          gemMat.emissiveIntensity = beat * dim; glow.intensity = beat * 3.5 * dim;
        };
        return g;
      }
      const CHOKERS = {
        basic:      { band: 'leather', colour: 0x15121a, gem: 0xff4fa3 },
        resistance: { band: 'reinforced', colour: 0x4a3324, gem: 0xb08cc8, glow: 0.4, studs: 'rivets', metal: 0x8a7e6e, stitch: 0x6b5a48, height: 8 },
        breeder:    { band: 'velvet', colour: 0x6e0a1c, gem: 0xff1a3c, throb: true, gemShape: 'oval' },
        shuffle:    { band: 'satin', colour: 0xf4f1f8, gem: 0xd8d0ff, shuffle: true },
        bimbo:      { band: 'satin', colour: 0xff2f9a, gem: 0xffb3e0, gemShape: 'heart' },
        compliant:  { band: 'velvet', colour: 0xf7f3ff, gem: 0x9fd8ff },
        showoff:    { band: 'leather', colour: 0x101014, gem: 0x9b3dff, studs: 'spikes', rows: [0.055, -0.055], count: 40, spikeR: 0.026, spikeH: 0.085, metal: 0xe8ecf4, height: 7.5, faceted: true, gemR: 0.1, frontGap: 0.16, glow: 0.9 },
        goth:       { band: 'velvet', colour: 0x0d0b12, gem: 0xa80f2a, gemShape: 'oval', faceted: true, gemR: 0.085, studs: 'spikes', count: 16, spikeR: 0.03, spikeH: 0.1, crossStuds: true, chains: [0.085, -0.085], dangles: true, filigree: true, metal: 0xd0d4dc, glow: 0.3, height: 9.5, frontGap: 0.42 },
      };


      const builders = { dildo: buildDildo, egg: buildEgg, plug: buildPlug, ring: buildRing, tail: buildTail };
      Object.keys(CHOKERS).forEach(function (k) { builders[k] = function () { return buildChoker(CHOKERS[k]); }; });
      return builders;
    }
    /* catalogue id -> model. "choker cumcure" is the Shuffle choker's frozen id; "choker goth" is the
       id the Goth choker takes the day it is registered. */
    const NEON_MODELS = { "dildo": "dildo", "remote egg": "egg", "butt plug": "plug", "cock ring": "ring", "tail butt plug": "tail",
      "choker basic": "basic", "choker resistance": "resistance", "choker breeder": "breeder", "choker cumcure": "shuffle", "choker shuffle": "shuffle",
      "choker bimbo": "bimbo", "choker compliant": "compliant", "choker showoff": "showoff", "choker show off": "showoff", "choker goth": "goth" };
    function neonModelFor(id, name) {
      if (NEON_MODELS[id]) { return NEON_MODELS[id]; }
      const n = String(name || id || "").toLowerCase();
      if (/goth/.test(n)) { return "goth"; }
      if (/show ?off/.test(n)) { return "showoff"; }
      if (/shuffle|cum ?cure/.test(n)) { return "shuffle"; }
      const k = ["resistance", "breeder", "bimbo", "compliant", "basic"].find(function (w) { return n.indexOf(w) >= 0; });
      return k || "";
    }
    function buildNeon(THREE, el, d) {
      const reduced = ROOT.matchMedia && ROOT.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const model = neonModelFor(d.item, d.name);
      if (!model) { if (d.img) { flat(el, d.img, false); } return; }
      const canvas = document.createElement("canvas"); el.appendChild(canvas);
      const hint = document.createElement("span"); hint.className = "hint"; hint.textContent = "Drag to turn"; el.appendChild(hint);
      const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(2, ROOT.devicePixelRatio || 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if ("outputColorSpace" in renderer) { renderer.outputColorSpace = THREE.SRGBColorSpace; }
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(28, 1.25, 0.1, 50); camera.position.set(0, 1.6, 6.1); camera.lookAt(0, -0.15, 0);
      /* the showroom as the environment: pink and teal strips over a dark room, so glass and gloss reflect something */
      const env = new THREE.Scene();
      const emit = function (c, w, h, dd, x, y, z, i) { const m2 = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), new THREE.MeshBasicMaterial({ color: c })); m2.material.color.multiplyScalar(i || 1); m2.position.set(x, y, z); env.add(m2); };
      env.add(new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: 0x1b1224, side: THREE.BackSide })));
      emit(0xff4fd8, 8, 0.25, 0.2, 0, 4.5, -6, 6); emit(0x4fe3e8, 8, 0.25, 0.2, 0, 4.5, 6, 6); emit(0xffffff, 3, 3, 0.1, 0, 3, -9.5, 0.5);
      emit(0xff4fd8, 0.2, 5, 0.2, -9, 2, 0, 4); emit(0x4fe3e8, 0.2, 5, 0.2, 9, 2, 0, 4); emit(0xffffff, 6, 0.1, 6, 0, 5.9, 0, 0.5); emit(0xffc8f0, 2.5, 0.08, 2.5, 2.5, 5.9, 2, 0.9);
      let pmrem = null;
      try { pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(env, 0.04).texture; } catch (e) {}
      scene.add(new THREE.HemisphereLight(0xffd6f5, 0x1b1224, 0.5));
      const key = new THREE.DirectionalLight(0xfff0fa, 1.4); key.position.set(2, 4, 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key);
      const rimP = new THREE.PointLight(0xff4fd8, 30, 12); rimP.position.set(-3, 2, -2); scene.add(rimP);
      const rimT = new THREE.PointLight(0x4fe3e8, 30, 12); rimT.position.set(3, 2, -2); scene.add(rimT);
      const counter = new THREE.Mesh(new THREE.BoxGeometry(14, 0.12, 8), new THREE.MeshPhysicalMaterial({ color: 0x2b1a3c, metalness: 0.35, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6 }));
      counter.position.y = -0.56; counter.receiveShadow = true; scene.add(counter);
      const rig = new THREE.Group(); scene.add(rig);
      const item = neonBuilders(THREE)[model](); rig.add(item);
      let drag = null, spinV = 0, idleY = -0.4, raf = 0;
      rig.rotation.y = idleY;
      canvas.addEventListener("pointerdown", function (e) { drag = { x: e.clientX }; try { canvas.setPointerCapture(e.pointerId); } catch (err) {} });
      canvas.addEventListener("pointermove", function (e) { if (!drag) { return; } const dx = e.clientX - drag.x; spinV = dx * 0.01; rig.rotation.y += dx * 0.01; drag.x = e.clientX; idleY = rig.rotation.y; });
      canvas.addEventListener("pointerup", function () { drag = null; });
      function resize() { const w = el.clientWidth || 500, h = el.clientHeight || 400; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
      const ro = new ResizeObserver(resize); ro.observe(el); resize();
      function frame(now) {
        if (!document.contains(el)) { teardown(); return; }
        if (!drag && Math.abs(spinV) > 0.0005) { rig.rotation.y += spinV; spinV *= 0.94; idleY = rig.rotation.y; }
        else if (!drag && !reduced) { rig.rotation.y = idleY = idleY + 0.0025; }
        if (item.userData.update) { item.userData.update(now); }
        renderer.render(scene, camera); raf = requestAnimationFrame(frame);
      }
      function teardown() { try { cancelAnimationFrame(raf); ro.disconnect(); if (pmrem) { pmrem.dispose(); } renderer.dispose(); } catch (e) {} stages.delete(el); }
      stages.set(el, teardown);
      raf = requestAnimationFrame(frame);
    }

    /* ---------------- Scentsibility: the bottle ----------------
       Shape from the concentration, colour from the family, the name printed on the label. */
    const SCENT_LIQ = { floral: 0xf07ab8, amber: 0xe0952a, citrus: 0xcfd83c, woody: 0x7a4a20, gourmand: 0xc27a35, mystery: 0xb9b3c9 };
    function buildScent(THREE, el, d) {
      const reduced = ROOT.matchMedia && ROOT.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const canvas = document.createElement("canvas"); el.appendChild(canvas);
      const hint = document.createElement("span"); hint.className = "hint"; hint.textContent = "Drag to turn"; el.appendChild(hint);
      const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(2, ROOT.devicePixelRatio || 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if ("outputColorSpace" in renderer) { renderer.outputColorSpace = THREE.SRGBColorSpace; }
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(26, 1.25, 0.1, 50); camera.position.set(0, 1.0, 5.6); camera.lookAt(0, 0.1, 0);
      /* a bright dressing table: soft white panels so glass and gold have highlights to catch */
      const env = new THREE.Scene();
      const emit = function (c, w, h, dd, x, y, z, i) { const m2 = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), new THREE.MeshBasicMaterial({ color: c })); m2.material.color.multiplyScalar(i || 1); m2.position.set(x, y, z); env.add(m2); };
      env.add(new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: 0x6b5a60, side: THREE.BackSide })));
      emit(0xffffff, 6, 4, 0.2, -6, 3, 2, 2.2); emit(0xfff1e0, 4, 6, 0.2, 7, 3, -1, 1.6); emit(0xffffff, 8, 0.2, 8, 0, 5.9, 0, 1.2); emit(0xf3d9e6, 3, 2, 0.2, 0, 2.5, -9, 1.2);
      let pmrem = null;
      try { pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(env, 0.04).texture; } catch (e) {}
      scene.add(new THREE.HemisphereLight(0xffffff, 0xcdbfb5, 0.7));
      const key = new THREE.DirectionalLight(0xfff6ee, 1.5); key.position.set(2.5, 4, 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key);
      const fill = new THREE.DirectionalLight(0xe9d5ff, 0.5); fill.position.set(-3, 2, 1); scene.add(fill);
      const table = new THREE.Mesh(new THREE.BoxGeometry(14, 0.12, 8), new THREE.MeshPhysicalMaterial({ color: 0xf1e7dd, roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.15, envMapIntensity: 0.8 }));
      table.position.y = -0.56; table.receiveShadow = true; scene.add(table);
      const rig = new THREE.Group(); scene.add(rig);
      function lathe(points, segs) { return new THREE.LatheGeometry(points.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), segs || 96); }
      function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
      const fam = String(d.family || "floral"), conc = String(d.conc || "edt"), id = String(d.id || ""), label = String(d.label || "");
      const liqColor = new THREE.Color(SCENT_LIQ[fam] || SCENT_LIQ.floral);
      const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.35, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.4, side: THREE.DoubleSide, depthWrite: false });
      const liquid = new THREE.MeshPhysicalMaterial({ color: liqColor, roughness: 0.15, transparent: true, opacity: fam === "mystery" ? 0.55 : 0.8, clearcoat: 0.6, envMapIntensity: 0.6 });
      const gold = new THREE.MeshStandardMaterial({ color: 0xd9b25c, metalness: 1, roughness: 0.22, envMapIntensity: 1.3 });
      const silver = new THREE.MeshStandardMaterial({ color: 0xd8dce4, metalness: 1, roughness: 0.2, envMapIntensity: 1.3 });
      const blackPlastic = new THREE.MeshPhysicalMaterial({ color: 0x151318, roughness: 0.4, clearcoat: 0.6 });
      const g = new THREE.Group(); rig.add(g);
      /* the label: brand on top, the family line under it, a thin rule between; the basket's decants have none */
      function labelTex(w, h, dark) {
        return canvasTex(w, h, function (c, cw, ch) {
          c.fillStyle = dark ? "#1d1720" : "#fbf7f2"; c.fillRect(0, 0, cw, ch);
          c.strokeStyle = dark ? "#c9a85c" : "#7a2a5a"; c.lineWidth = 6; c.strokeRect(14, 14, cw - 28, ch - 28);
          c.fillStyle = dark ? "#f3e9d8" : "#2a1f2b"; c.textAlign = "center";
          const words = label.split(" "); let lines = [], line = "";
          c.font = "600 " + Math.round(ch * 0.16) + "px Georgia, serif";
          words.forEach(function (wd) { const t = line ? line + " " + wd : wd; if (c.measureText(t).width > cw * 0.8 && line) { lines.push(line); line = wd; } else { line = t; } }); if (line) { lines.push(line); }
          lines = lines.slice(0, 3); const lh = ch * 0.18; let y = ch / 2 - (lines.length - 1) * lh / 2 - ch * 0.02;
          lines.forEach(function (l) { c.fillText(l, cw / 2, y); y += lh; });
          c.fillStyle = dark ? "#c9a85c" : "#7a2a5a"; c.font = Math.round(ch * 0.085) + "px Georgia, serif";
          c.fillText(String(d.line === "aftershave" ? "pour homme" : d.line === "perfume" ? "pour femme" : "").toUpperCase(), cw / 2, ch - ch * 0.14);
        });
      }
      function label3d(w, h, x, y, z, dark) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: labelTex(512, Math.round(512 * h / w), dark), roughness: 0.75 })); m.position.set(x, y, z); return m; }
      let base = -0.5;
      if (id === "scent_boxedfind") {
        /* still in the cellophane: a box in a language nobody reads */
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.25, 0.5), new THREE.MeshPhysicalMaterial({ color: 0xf0e8dc, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 })); box.position.y = base + 0.625; box.castShadow = true; g.add(box);
        const face = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.7), new THREE.MeshStandardMaterial({ map: canvasTex(512, 580, function (c, cw, ch) { c.fillStyle = "#e8dccb"; c.fillRect(0, 0, cw, ch); c.fillStyle = "#3a2c2c"; c.font = "600 64px Georgia, serif"; c.textAlign = "center"; ["ΑΡΩΜΑ", "ΤΗΣ", "ΝΥΧΤΑΣ"].forEach(function (t, i) { c.fillText(t, cw / 2, 200 + i * 84); }); c.font = "28px Georgia, serif"; c.fillText("100 ML · EAU DE ?", cw / 2, ch - 60); }), roughness: 0.8 })); face.position.set(0, base + 0.68, 0.251); g.add(face);
        const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.02), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); seam.position.set(0, base + 1.0, 0.252); g.add(seam);
      } else if (conc === "spray") {
        /* a can the size of your forearm */
        const canMat = new THREE.MeshPhysicalMaterial({ color: liqColor.clone().lerp(new THREE.Color(0xffffff), 0.15), metalness: 0.75, roughness: 0.28, clearcoat: 0.8, envMapIntensity: 1.1 });
        const can = new THREE.Mesh(lathe([[0, 0], [0.24, 0], [0.26, 0.03], [0.27, 0.1], [0.27, 1.25], [0.24, 1.38], [0.13, 1.44], [0.12, 1.48], [0, 1.48]], 64), canMat); can.position.y = base; can.castShadow = true; g.add(can);
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 32), blackPlastic); nozzle.position.y = base + 1.55; g.add(nozzle);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.35, 48, 1, false), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, transparent: true, opacity: 0.45, clearcoat: 1, depthWrite: false })); cap.position.y = base + 1.66; g.add(cap);
        const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.272, 0.272, 0.7, 64, 1, true, -0.9, 1.8), new THREE.MeshStandardMaterial({ map: labelTex(512, 400, true), roughness: 0.6, side: THREE.DoubleSide })); wrap.position.y = base + 0.72; g.add(wrap);
      } else if (conc === "cologne") {
        /* a squat splash bottle with a screw cap */
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.5), glass); body.position.y = base + 0.425; body.castShadow = true; g.add(body);
        const liq = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.62, 0.43), liquid); liq.position.y = base + 0.34; g.add(liq);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 32), glass); neck.position.y = base + 0.92; g.add(neck);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.24, 48), fam === "amber" || fam === "gourmand" ? gold : blackPlastic); cap.position.y = base + 1.1; g.add(cap);
        g.add(label3d(0.62, 0.42, 0, base + 0.44, 0.252, false));
      } else if (conc === "edp") {
        /* the square flacon with the heavy cap */
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 0.5), glass); body.position.y = base + 0.475; body.castShadow = true; g.add(body);
        const liq = new THREE.Mesh(new THREE.BoxGeometry(0.83, 0.78, 0.43), liquid); liq.position.y = base + 0.42; g.add(liq);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 32), gold); collar.position.y = base + 1.0; g.add(collar);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.42), fam === "woody" ? blackPlastic : new THREE.MeshPhysicalMaterial({ color: 0xf6f1ea, roughness: 0.15, clearcoat: 1, envMapIntensity: 1 })); cap.position.y = base + 1.26; cap.castShadow = true; g.add(cap);
        g.add(label3d(0.56, 0.5, 0, base + 0.48, 0.252, fam === "woody" || fam === "amber"));
      } else if (conc === "extrait") {
        /* a small round bottle you could lose in a coat pocket, with a glass stopper */
        const body = new THREE.Mesh(lathe([[0, 0], [0.3, 0], [0.4, 0.08], [0.44, 0.3], [0.4, 0.55], [0.26, 0.72], [0.13, 0.78], [0.13, 0.9], [0, 0.9]], 96), glass); body.position.y = base; body.castShadow = true; g.add(body);
        const liq = new THREE.Mesh(lathe([[0, 0.02], [0.27, 0.02], [0.37, 0.09], [0.41, 0.3], [0.37, 0.53], [0.24, 0.68], [0, 0.7]], 64), liquid); liq.position.y = base; g.add(liq);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 32), gold); collar.position.y = base + 0.92; g.add(collar);
        const stopper = new THREE.Mesh(lathe([[0, 0], [0.1, 0], [0.16, 0.12], [0.18, 0.3], [0.12, 0.42], [0, 0.46]], 48), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.55, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false })); stopper.position.y = base + 0.95; g.add(stopper);
        g.add(label3d(0.4, 0.3, 0, base + 0.3, 0.43, false));
      } else if (conc === "mystery" && id !== "scent_halfbottle") {
        /* the decant: a spray vial with nothing written on it */
        const vial = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.95, 48), glass); vial.position.y = base + 0.475; vial.castShadow = true; g.add(vial);
        const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.6, 48), liquid); liq.position.y = base + 0.32; g.add(liq);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.18, 32), blackPlastic); top.position.y = base + 1.03; g.add(top);
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 24), blackPlastic); nozzle.position.y = base + 1.16; g.add(nozzle);
        const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.5), new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.9, side: THREE.DoubleSide })); tag.position.set(0, base + 0.5, 0.115); tag.rotation.y = 0.15; g.add(tag);
      } else {
        /* the tall flacon: an eau de toilette, or half a bottle of something with the name worn off */
        const half = id === "scent_halfbottle";
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.3, 0.36), glass); body.position.y = base + 0.65; body.castShadow = true; g.add(body);
        const lh = half ? 0.55 : 1.1; const liq = new THREE.Mesh(new THREE.BoxGeometry(0.6, lh, 0.3), liquid); liq.position.y = base + 0.03 + lh / 2; g.add(liq);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 32), half ? silver : gold); collar.position.y = base + 1.36; g.add(collar);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.36, 48), new THREE.MeshPhysicalMaterial({ color: half ? 0xd9d4cc : 0xffffff, roughness: 0.1, transparent: !half, opacity: half ? 1 : 0.5, clearcoat: 1, envMapIntensity: 1.2, depthWrite: half })); cap.position.y = base + 1.6; g.add(cap);
        if (half) { const worn = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.34), new THREE.MeshStandardMaterial({ map: canvasTex(256, 200, function (c, cw, ch) { c.fillStyle = "#e9e1d6"; c.fillRect(0, 0, cw, ch); for (let i = 0; i < 60; i++) { c.fillStyle = "rgba(120,100,90," + (Math.random() * 0.25) + ")"; c.fillRect(Math.random() * cw, Math.random() * ch, Math.random() * 40, Math.random() * 6); } }), roughness: 0.95 })); worn.position.set(0, base + 0.7, 0.182); g.add(worn); }
        else { g.add(label3d(0.46, 0.4, 0, base + 0.62, 0.182, fam === "woody")); }
      }
      let drag = null, spinV = 0, idleY = -0.35, raf = 0;
      rig.rotation.y = idleY;
      canvas.addEventListener("pointerdown", function (e) { drag = { x: e.clientX }; try { canvas.setPointerCapture(e.pointerId); } catch (err) {} });
      canvas.addEventListener("pointermove", function (e) { if (!drag) { return; } const dx = e.clientX - drag.x; spinV = dx * 0.01; rig.rotation.y += dx * 0.01; drag.x = e.clientX; idleY = rig.rotation.y; });
      canvas.addEventListener("pointerup", function () { drag = null; });
      function resize() { const w = el.clientWidth || 500, h = el.clientHeight || 400; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
      const ro = new ResizeObserver(resize); ro.observe(el); resize();
      function frame(now) {
        if (!document.contains(el)) { teardown(); return; }
        if (!drag && Math.abs(spinV) > 0.0005) { rig.rotation.y += spinV; spinV *= 0.94; idleY = rig.rotation.y; }
        else if (!drag && !reduced) { rig.rotation.y = idleY = -0.35 + Math.sin(now * 0.0004) * 0.5; }
        renderer.render(scene, camera); raf = requestAnimationFrame(frame);
      }
      function teardown() { try { cancelAnimationFrame(raf); ro.disconnect(); if (pmrem) { pmrem.dispose(); } renderer.dispose(); } catch (e) {} stages.delete(el); }
      stages.set(el, teardown);
      raf = requestAnimationFrame(frame);
    }

    /* ---------------- Mind Games: the case and the joystick ---------------- */
    function buildMindGames(THREE, el, d) {
      const reduced = ROOT.matchMedia && ROOT.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isStick = el.classList.contains("hce-mg-joystick");
      const canvas = document.createElement("canvas"); el.appendChild(canvas);
      const hint = document.createElement("span"); hint.className = "hint"; hint.textContent = isStick ? "Drag to turn" : "Drag to turn to see the back"; el.appendChild(hint);
      const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(2, ROOT.devicePixelRatio || 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if ("outputColorSpace" in renderer) { renderer.outputColorSpace = THREE.SRGBColorSpace; }
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1.25, 0.1, 50); camera.position.set(0, 1.2, 5.2); camera.lookAt(0, 0.05, 0);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x1e2b52, 0.9));
      const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2.5, 4, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key);
      const rimG = new THREE.DirectionalLight(0x7cff5a, 0.6); rimG.position.set(-3, 2, -2); scene.add(rimG);
      const rimY = new THREE.DirectionalLight(0xffd23f, 0.4); rimY.position.set(3, 1, -2); scene.add(rimY);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.4 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.5; floor.receiveShadow = true; scene.add(floor);
      const rig = new THREE.Group(); scene.add(rig);
      function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
      let update = function () {};
      if (isStick) {
        /* the joystick: a heavy base, a tall stick with a bulbous top, two fire buttons and a cable */
        const shell = new THREE.MeshPhysicalMaterial({ color: 0x23262e, roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3 });
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.32, 1.05), shell); base.position.y = -0.34; base.castShadow = true; rig.add(base);
        const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.95), new THREE.MeshStandardMaterial({ map: canvasTex(700, 480, function (c, w, h) {
          c.fillStyle = "#2b2f3a"; c.fillRect(0, 0, w, h); c.fillStyle = "#7cff5a"; c.font = "bold 74px Impact, Arial Black, sans-serif"; c.textAlign = "left"; c.fillText("MIND GAMES", 36, 100);
          c.fillStyle = "#ffd23f"; c.font = "bold 30px Segoe UI, sans-serif"; c.fillText("INCORPORATED · MODEL MG-1", 36, 140);
          c.strokeStyle = "#3d4250"; c.lineWidth = 3; c.strokeRect(30, 180, 640, 270);
        }), roughness: 0.6 })); top.position.y = -0.15; rig.add(top);
        const stick = new THREE.Group(); stick.position.set(-0.3, -0.12, 0.05); rig.add(stick);
        const boot = new THREE.Mesh(new THREE.SphereGeometry(0.19, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.8 })); stick.add(boot);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.95, 32), new THREE.MeshStandardMaterial({ color: 0x9aa0ad, metalness: 0.8, roughness: 0.3 })); shaft.position.y = 0.5; shaft.castShadow = true; stick.add(shaft);
        /* the top is the joke: a capsule with a ridge, in red */
        const red = new THREE.MeshPhysicalMaterial({ color: 0xd9223c, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.1 });
        const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.36, 8, 32), red); grip.position.y = 1.15; grip.castShadow = true; stick.add(grip);
        const ridge = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.02, 12, 48), red); ridge.rotation.x = Math.PI / 2; ridge.position.y = 1.22; stick.add(ridge);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 32, 24), red); head.position.y = 1.36; head.scale.y = 0.9; stick.add(head);
        [[0.35, 0.18, 0xd9223c], [0.62, 0.05, 0xffd23f]].forEach(function (b) { const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.09, 40), new THREE.MeshPhysicalMaterial({ color: b[2], roughness: 0.25, clearcoat: 1 })); btn.position.set(b[0], -0.09, b[1]); btn.castShadow = true; rig.add(btn); });
        const cablePath = new THREE.CatmullRomCurve3([new THREE.Vector3(0.2, -0.3, -0.53), new THREE.Vector3(0.4, -0.45, -1.0), new THREE.Vector3(0.0, -0.48, -1.5), new THREE.Vector3(-0.7, -0.48, -1.3)]);
        rig.add(new THREE.Mesh(new THREE.TubeGeometry(cablePath, 60, 0.03, 10, false), new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.7 })));
        rig.position.y = 0.05;
        update = function (a, now) { stick.rotation.z = Math.sin(now * 0.0012) * 0.12; stick.rotation.x = Math.cos(now * 0.0009) * 0.1; };
      } else {
        /* the case: a game box with the clip's frame on the front under a title band, the blurb on the back */
        const W = 1.0, Hh = 1.4, D = 0.14;
        const shelf = String(d.shelf || "console");
        const shellColor = shelf === "adult" ? 0x141018 : shelf === "pc" ? 0xf2f2f4 : 0x1d2436;
        const band = shelf === "adult" ? "#d9223c" : shelf === "pc" ? "#2b6cff" : "#7cff5a";
        const name = String(d.name || "GAME"), genre = String(d.genre || ""), price = String(d.price || "");
        const coverCanvas = document.createElement("canvas"); coverCanvas.width = 800; coverCanvas.height = 1120;
        const cg = coverCanvas.getContext("2d");
        function paintCover(frame) {
          cg.fillStyle = "#0a1024"; cg.fillRect(0, 0, 800, 1120);
          if (frame) { const ih = 800 * frame.h / frame.w; cg.drawImage(frame.el, 0, 150, 800, Math.max(ih, 700)); }
          else { cg.fillStyle = "#1e2b52"; cg.fillRect(0, 150, 800, 760); }
          cg.fillStyle = band; cg.fillRect(0, 0, 800, 150); cg.fillStyle = shelf === "pc" ? "#fff" : "#0a1024"; cg.font = "bold 46px Impact, Arial Black, sans-serif"; cg.textAlign = "left"; cg.fillText("MIND GAMES", 30, 62);
          cg.font = "bold 26px Segoe UI, sans-serif"; cg.fillText((shelf === "adult" ? "ADULTS ONLY · " : shelf === "pc" ? "PC · " : "COMMANDER · ") + genre.toUpperCase(), 30, 110);
          cg.fillStyle = "rgba(0,0,0,.72)"; cg.fillRect(0, 880, 800, 240); cg.fillStyle = "#fff"; cg.font = "bold " + (name.length > 14 ? 70 : 90) + "px Impact, Arial Black, sans-serif"; cg.fillText(name.toUpperCase(), 30, 985);
          cg.fillStyle = "#ffd23f"; cg.font = "bold 30px Segoe UI, sans-serif"; cg.fillText(price + "  ·  REQUIRES THE MIND GAMES JOYSTICK", 30, 1060);
          if (shelf === "adult") { cg.fillStyle = "#d9223c"; cg.beginPath(); cg.arc(700, 250, 70, 0, Math.PI * 2); cg.fill(); cg.fillStyle = "#fff"; cg.font = "bold 60px Impact, Arial Black, sans-serif"; cg.textAlign = "center"; cg.fillText("18", 700, 272); }
        }
        paintCover(null);
        const coverTex = new THREE.CanvasTexture(coverCanvas); coverTex.colorSpace = THREE.SRGBColorSpace;
        if (d.clip) {
          const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = assetUrl(d.clip);
          v.addEventListener("loadeddata", function () { try { v.currentTime = Math.min(2, (v.duration || 6) / 3); } catch (e) {} });
          v.addEventListener("seeked", function () { paintCover({ el: v, w: v.videoWidth, h: v.videoHeight }); coverTex.needsUpdate = true; });
          v.load();
        }
        const backTex = canvasTex(800, 1120, function (c, w, h) {
          c.fillStyle = shelf === "pc" ? "#e9e9ee" : "#141a2e"; c.fillRect(0, 0, w, h); c.fillStyle = band; c.fillRect(0, 0, w, 60);
          c.fillStyle = shelf === "pc" ? "#1a1b2e" : "#dfe6ff"; c.font = "bold 34px Segoe UI, sans-serif"; c.textAlign = "left";
          const words = String(d.blurb || "").split(" "); let line = "", y = 140; words.forEach(function (wd) { const t = line ? line + " " + wd : wd; if (c.measureText(t).width > 720) { c.fillText(line, 40, y); line = wd; y += 44; } else { line = t; } }); if (line && y < 1000) { c.fillText(line, 40, y); }
          c.fillStyle = "#9aa6c9"; c.font = "26px Segoe UI, sans-serif"; c.fillText("MIND GAMES INCORPORATED · SUMMER CITY · " + genre.toUpperCase(), 40, h - 60);
          c.fillStyle = "#fff"; c.fillRect(560, h - 200, 200, 90); c.fillStyle = "#000"; for (let i = 0; i < 36; i++) { c.fillRect(570 + i * 5, h - 190, (i % 3) + 1, 60); }
        });
        const shellMat = new THREE.MeshPhysicalMaterial({ color: shellColor, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 });
        const front = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.5 }), back = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.55 });
        const spineTex = canvasTex(140, 1120, function (c, w, h) { c.fillStyle = band; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.fillStyle = shelf === "pc" ? "#fff" : "#0a1024"; c.font = "bold 62px Impact, Arial Black, sans-serif"; c.textAlign = "center"; c.fillText(name.toUpperCase(), 0, 22); c.restore(); });
        const spine = new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.5 });
        const box = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, D), [spine, shellMat, shellMat, shellMat, front, back]); box.castShadow = true; rig.add(box);
        /* the clear sleeve over the artwork, so the front reads as a case rather than a card */
        const sleeve = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.02, Hh - 0.02), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.12, clearcoat: 1, depthWrite: false })); sleeve.position.z = D / 2 + 0.002; rig.add(sleeve);
        rig.position.y = 0.22;
        update = function (a, now) { rig.position.y = 0.22 + Math.sin(now * 0.0015) * 0.01; };
      }
      let drag = null, spinV = 0, idleY = -0.35, raf = 0;
      rig.rotation.y = idleY;
      canvas.addEventListener("pointerdown", function (e) { drag = { x: e.clientX }; try { canvas.setPointerCapture(e.pointerId); } catch (err) {} });
      canvas.addEventListener("pointermove", function (e) { if (!drag) { return; } const dx = e.clientX - drag.x; spinV = dx * 0.01; rig.rotation.y += dx * 0.01; drag.x = e.clientX; idleY = rig.rotation.y; });
      canvas.addEventListener("pointerup", function () { drag = null; });
      function resize() { const w = el.clientWidth || 500, h = el.clientHeight || 400; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
      const ro = new ResizeObserver(resize); ro.observe(el); resize();
      function frame(now) {
        if (!document.contains(el)) { teardown(); return; }
        if (!drag && Math.abs(spinV) > 0.0005) { rig.rotation.y += spinV; spinV *= 0.94; idleY = rig.rotation.y; }
        else if (!drag && !reduced) { rig.rotation.y = idleY = -0.35 + Math.sin(now * 0.0005) * 0.3; }
        update(0, now);
        renderer.render(scene, camera); raf = requestAnimationFrame(frame);
      }
      function teardown() { try { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); } catch (e) {} stages.delete(el); }
      stages.set(el, teardown);
      raf = requestAnimationFrame(frame);
    }

    /* ---------------- Summer City Stereo: the cassette, or the SC-30 ---------------- */
    function buildStereo(THREE, el, d) {
      const reduced = ROOT.matchMedia && ROOT.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isDevice = el.classList.contains("hce-ss-sc30");
      const canvas = document.createElement("canvas"); el.appendChild(canvas);
      const hint = document.createElement("span"); hint.className = "hint"; hint.textContent = isDevice ? "Drag to turn" : "Drag to turn to see the spine and the tape"; el.appendChild(hint);
      const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(2, ROOT.devicePixelRatio || 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if ("outputColorSpace" in renderer) { renderer.outputColorSpace = THREE.SRGBColorSpace; }
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1.25, 0.1, 50); camera.position.set(0, 1.3, 5.0); camera.lookAt(0, 0.0, 0);
      scene.add(new THREE.HemisphereLight(0xfff3e0, 0x1a1712, 0.9));
      const key = new THREE.DirectionalLight(0xfff6ea, 1.6); key.position.set(2.5, 4, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key);
      const rim = new THREE.DirectionalLight(0xf28c28, 0.6); rim.position.set(-3, 2, -2); scene.add(rim);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.4 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.5; floor.receiveShadow = true; scene.add(floor);
      const rig = new THREE.Group(); scene.add(rig);
      function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
      const loader = new THREE.TextureLoader();
      let update = function () {};
      if (isDevice) {
        /* the SC-30: a pocket deck with a window, a row of piano keys and a headphone jack */
        const shell = new THREE.MeshPhysicalMaterial({ color: 0x2a2724, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4 });
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.05, 0.42), shell); body.castShadow = true; rig.add(body);
        const face = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95), new THREE.MeshStandardMaterial({ map: canvasTex(750, 475, function (c, w, h) {
          c.fillStyle = "#33302b"; c.fillRect(0, 0, w, h); c.fillStyle = "#f3ecdc"; c.font = "bold 40px Trebuchet MS, Segoe UI, sans-serif"; c.textAlign = "left"; c.fillText("REALISTIC", 40, 70);
          c.fillStyle = "#f28c28"; c.font = "bold 30px Trebuchet MS, Segoe UI, sans-serif"; c.fillText("SC-30  PERSONAL STEREO", 40, 110);
          c.fillStyle = "#0e0d0a"; c.fillRect(40, 150, 670, 60); c.fillStyle = "#f5c27a"; c.font = "26px ui-monospace, Consolas, monospace"; c.fillText("FM 105.3  KHOT  THE HEAT", 60, 190);
          c.strokeStyle = "#a89f8c"; c.lineWidth = 2; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo(60 + i * 22, 220); c.lineTo(60 + i * 22, i % 5 === 0 ? 240 : 232); c.stroke(); }
          c.fillStyle = "#a89f8c"; c.font = "18px Segoe UI, sans-serif"; c.fillText("88      92      96     100     104     108", 60, 262);
        }), roughness: 0.55 })); face.position.z = 0.211; rig.add(face);
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.34, 0.03), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.18, clearcoat: 1, depthWrite: false })); win.position.set(0, -0.2, 0.215); rig.add(win);
        const reelMat = new THREE.MeshStandardMaterial({ color: 0xf3ecdc, roughness: 0.6 });
        const reels = [-0.25, 0.25].map(function (x) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 6), reelMat); r.rotation.x = Math.PI / 2; r.position.set(x, -0.2, 0.2); rig.add(r); return r; });
        const keys = ["#f28c28", "#a89f8c", "#a89f8c", "#a89f8c", "#a89f8c"];
        keys.forEach(function (col, i) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.16), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.4, clearcoat: 0.5 })); k.position.set(-0.55 + i * 0.27, 0.58, 0.05); k.castShadow = true; rig.add(k); });
        const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 16), new THREE.MeshStandardMaterial({ color: 0x0e0d0a })); jack.rotation.z = Math.PI / 2; jack.position.set(0.82, 0.3, 0.1); rig.add(jack);
        const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.85, 0.3, 0.1), new THREE.Vector3(1.3, 0.1, 0.4), new THREE.Vector3(1.5, -0.45, 0.6), new THREE.Vector3(0.9, -0.48, 1.1)]), 40, 0.02, 8, false), new THREE.MeshStandardMaterial({ color: 0x0e0d0a, roughness: 0.7 })); rig.add(cord);
        rig.position.y = 0.05;
        update = function (now) { reels.forEach(function (r, i) { r.rotation.y = now * 0.003 * (i ? 1 : 0.7); }); };
      } else {
        /* the cassette case: a clear shell with the J-card folded inside it (the cover art on the front, the
           title down the spine) and the cassette itself in the tray behind, seen through the back */
        const artist = String(d.artist || ""), title = String(d.title || ""), type = String(d.type || "Album");
        const CW = 1.76, CH = 1.12, CD = 0.27;
        const clear = new THREE.MeshPhysicalMaterial({ color: 0xe8f0ff, roughness: 0.04, metalness: 0.02, transparent: true, opacity: 0.22, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false, side: THREE.DoubleSide });
        const inkDark = new THREE.MeshStandardMaterial({ color: 0x0e0d0a, roughness: 0.7 });
        /* the tray: the black holder in the back half that the cassette clips into */
        const tray = new THREE.Mesh(new THREE.BoxGeometry(CW - 0.06, CH - 0.06, 0.01), new THREE.MeshPhysicalMaterial({ color: 0xd0d6e0, roughness: 0.1, transparent: true, opacity: 0.18, clearcoat: 1, depthWrite: false })); tray.position.z = -CD / 2 + 0.01; rig.add(tray);
        [[-1, 0], [1, 0]].forEach(function (p) { const lip = new THREE.Mesh(new THREE.BoxGeometry(0.04, CH - 0.06, 0.1), inkDark); lip.position.set(p[0] * (CW / 2 - 0.05), 0, -CD / 2 + 0.07); rig.add(lip); });
        const hub = [-0.3, 0.3].map(function (x) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12), inkDark); h.rotation.x = Math.PI / 2; h.position.set(x, -0.05, -CD / 2 + 0.06); rig.add(h); return h; });
        /* the cassette in the tray */
        const tape = new THREE.Group(); tape.position.z = -CD / 2 + 0.1; rig.add(tape);
        const TW = 1.6, TH = 1.0, TD = 0.17;
        const shellMat = new THREE.MeshPhysicalMaterial({ color: 0x1a1816, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3 });
        const shell = new THREE.Mesh(new THREE.BoxGeometry(TW, TH, TD), shellMat); shell.castShadow = true; tape.add(shell);
        function tapeLabel(side) {
          return canvasTex(780, 450, function (c, w, h) {
            c.fillStyle = "#f3ecdc"; c.fillRect(0, 0, w, h); c.fillStyle = "#f28c28"; c.fillRect(0, 0, w, 70);
            c.fillStyle = "#0e0d0a"; c.font = "bold 30px Trebuchet MS, Segoe UI, sans-serif"; c.textAlign = "left"; c.fillText("CAMELOT MUSIC  ·  " + type.toUpperCase(), 24, 46); c.textAlign = "right"; c.fillText("HI-FI", w - 24, 46); c.textAlign = "left";
            c.fillStyle = "#0e0d0a"; c.font = "bold " + (title.length > 22 ? 38 : 48) + "px Trebuchet MS, Segoe UI, sans-serif"; c.fillText(title, 24, 128);
            c.fillStyle = "#5a5346"; c.font = "28px Trebuchet MS, Segoe UI, sans-serif"; c.fillText(artist, 24, 168);
            c.fillStyle = "#0e0d0a"; c.fillRect(0, h - 40, w, 40); c.fillStyle = "#f3ecdc"; c.font = "22px ui-monospace, Consolas, monospace"; c.fillText("SIDE " + side + "   \u25b6   NORMAL BIAS   Dolby", 24, h - 13);
          });
        }
        const labelB = new THREE.Mesh(new THREE.PlaneGeometry(TW - 0.14, TH - 0.18), new THREE.MeshStandardMaterial({ map: tapeLabel("B"), roughness: 0.7 })); labelB.position.z = -TD / 2 - 0.002; labelB.rotation.y = Math.PI; tape.add(labelB);
        const labelA = new THREE.Mesh(new THREE.PlaneGeometry(TW - 0.14, TH - 0.18), new THREE.MeshStandardMaterial({ map: tapeLabel("A"), roughness: 0.7 })); labelA.position.z = TD / 2 + 0.002; tape.add(labelA);
        const reels = [];
        [1, -1].forEach(function (dir) {
          const z = dir * (TD / 2);
          const win = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.04), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.2, clearcoat: 1, depthWrite: false })); win.position.set(0, -0.16, z + dir * 0.01); tape.add(win);
          const cut = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.26, 0.02), inkDark); cut.position.set(0, -0.16, z - dir * 0.004); tape.add(cut);
          [-0.3, 0.3].forEach(function (x, i) {
            const r = new THREE.Group(); r.position.set(x, -0.16, z + dir * 0.006);
            const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 6), new THREE.MeshStandardMaterial({ color: 0xf3ecdc, roughness: 0.6 })); hb.rotation.x = Math.PI / 2; r.add(hb);
            const wound = new THREE.Mesh(new THREE.CylinderGeometry(i ? 0.1 : 0.16, i ? 0.1 : 0.16, 0.014, 32), new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.6 })); wound.rotation.x = Math.PI / 2; wound.position.z = -dir * 0.005; r.add(wound);
            tape.add(r); reels.push(r);
          });
        });
        /* the J-card: front panel behind the clear lid, spine panel along the hinge */
        const front = document.createElement("canvas"); front.width = 704; front.height = 448;
        const fc = front.getContext("2d");
        function paintFront(img) {
          fc.fillStyle = "#f28c28"; fc.fillRect(0, 0, 704, 448);
          if (img) {
            /* cover-fit: the square art fills the wide panel, cropped top and bottom */
            const sc = Math.max(704 / img.width, 448 / img.height); const w = img.width * sc, h = img.height * sc;
            fc.drawImage(img, (704 - w) / 2, (448 - h) / 2, w, h);
          } else {
            fc.fillStyle = "#0e0d0a"; fc.font = "bold 64px Trebuchet MS, Segoe UI, sans-serif"; fc.textAlign = "center"; fc.fillText(title.slice(0, 18), 352, 200);
            fc.font = "36px Trebuchet MS, Segoe UI, sans-serif"; fc.fillText(artist.slice(0, 26), 352, 260);
          }
          fc.fillStyle = "rgba(14,13,10,.78)"; fc.fillRect(0, 372, 704, 76);
          fc.fillStyle = "#f3ecdc"; fc.textAlign = "left"; fc.font = "bold 30px Trebuchet MS, Segoe UI, sans-serif"; fc.fillText(title.slice(0, 34), 20, 405);
          fc.fillStyle = "#f28c28"; fc.font = "22px Trebuchet MS, Segoe UI, sans-serif"; fc.fillText((artist + "  ·  " + type).toUpperCase().slice(0, 44), 20, 434);
        }
        paintFront(null);
        const frontTex = new THREE.CanvasTexture(front); frontTex.colorSpace = THREE.SRGBColorSpace; frontTex.anisotropy = 4;
        if (d.cover) { const img = new Image(); img.onload = function () { paintFront(img); frontTex.needsUpdate = true; }; img.src = assetUrl(d.cover); }
        const jFront = new THREE.Mesh(new THREE.PlaneGeometry(CW - 0.04, CH - 0.04), new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.75 })); jFront.position.z = CD / 2 - 0.035; rig.add(jFront);
        const jBack = new THREE.Mesh(new THREE.PlaneGeometry(CW - 0.04, CH - 0.04), new THREE.MeshStandardMaterial({ color: 0xf3ecdc, roughness: 0.85 })); jBack.position.z = CD / 2 - 0.037; jBack.rotation.y = Math.PI; rig.add(jBack);
        const spineTex = canvasTex(108, 448, function (c, w, h) {
          c.fillStyle = "#f3ecdc"; c.fillRect(0, 0, w, h); c.fillStyle = "#f28c28"; c.fillRect(0, 0, w, 60);
          c.save(); c.translate(w / 2, h / 2 + 30); c.rotate(-Math.PI / 2); c.fillStyle = "#0e0d0a"; c.textAlign = "center"; c.font = "bold 34px Trebuchet MS, Segoe UI, sans-serif"; c.fillText((artist + "  \u00b7  " + title).slice(0, 40), 0, 12); c.restore();
        });
        const jSpine = new THREE.Mesh(new THREE.PlaneGeometry(CD - 0.05, CH - 0.04), new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.8, side: THREE.DoubleSide })); jSpine.position.set(-CW / 2 + 0.03, 0, 0); jSpine.rotation.y = -Math.PI / 2; rig.add(jSpine);
        /* the clear shell last, so what is inside draws through it */
        const box = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, CD), clear); box.castShadow = true; rig.add(box);
        const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.05, CH, CD + 0.01), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.4, clearcoat: 1, depthWrite: false })); hinge.position.x = -CW / 2 + 0.025; rig.add(hinge);
        rig.position.y = 0.06;
        update = function (now) { reels.forEach(function (r, i) { r.rotation.z = -now * 0.002 * (i % 2 ? 1.4 : 1); }); hub.forEach(function (h) { h.rotation.y = now * 0.002; }); };
      }
      let drag = null, spinV = 0, idleY = -0.3, raf = 0;
      rig.rotation.y = idleY;
      canvas.addEventListener("pointerdown", function (e) { drag = { x: e.clientX }; try { canvas.setPointerCapture(e.pointerId); } catch (err) {} });
      canvas.addEventListener("pointermove", function (e) { if (!drag) { return; } const dx = e.clientX - drag.x; spinV = dx * 0.01; rig.rotation.y += dx * 0.01; drag.x = e.clientX; idleY = rig.rotation.y; });
      canvas.addEventListener("pointerup", function () { drag = null; });
      function resize() { const w = el.clientWidth || 500, h = el.clientHeight || 400; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
      const ro = new ResizeObserver(resize); ro.observe(el); resize();
      function frame(now) {
        if (!document.contains(el)) { teardown(); return; }
        if (!drag && Math.abs(spinV) > 0.0005) { rig.rotation.y += spinV; spinV *= 0.94; idleY = rig.rotation.y; }
        else if (!drag && !reduced) { rig.rotation.y = idleY = -0.3 + Math.sin(now * 0.0005) * (isDevice ? 0.3 : 0.7); }
        update(now);
        renderer.render(scene, camera); raf = requestAnimationFrame(frame);
      }
      function teardown() { try { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); } catch (e) {} stages.delete(el); }
      stages.set(el, teardown);
      raf = requestAnimationFrame(frame);
    }

    function scan() {
      injectStyle();
      document.querySelectorAll(".hce-sd-stage, .hce-nd-stage, .hce-sc-stage, .hce-mg-stage, .hce-ss-stage, .hce-bb-stage").forEach(function (el) { if (!el.hasAttribute("data-hce-wired")) { el.setAttribute("data-hce-wired", "1"); mountStage(el); } });
    }
    function install() {
      const api = H();
      if (!api) { return false; }
      const prev = ROOT.__hceSdScan;
      if (prev) { document.removeEventListener("xlowe:render", prev); if (typeof api.offRender === "function") { try { api.offRender(prev); } catch (e) {} } }
      ROOT.__hceSdScan = scan;
      if (typeof api.onRender === "function") { api.onRender(scan); }
      document.addEventListener("xlowe:render", scan);
      scan();
      return true;
    }
    if (!install()) { let tries = 0; const timer = setInterval(function () { if (install() || ++tries > 120) { clearInterval(timer); } }, 250); }
    ROOT.HCE_SHOPS = Object.freeze({ scan: scan, bonwitCatalog: bonwitCatalog, cards: cards, neonModelFor: neonModelFor });
  } catch (e) {
    try { console.error("[hce-shops] failed to load", e); } catch (err) {}
  }
})();
