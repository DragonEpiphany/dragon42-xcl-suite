;/* Nyx's Tarot - decks, cards, effects and Nyx's readings.

   This is the whole card table. Passages never hard-code a card number, a
   file name or a stat: they ask these macros. Effects are resolved HERE, at
   draw time, from the player's base levels, and the passage stores the
   resolved (stat, delta) pairs; the [check_buffs] passage just replays them.

   Everything is wrapped in one try/catch so a mistake in this file can never
   take the rest of the mod-script block down with it. */
(function () {
  "use strict";
  try {
    const ROOT = typeof window !== "undefined" ? window : globalThis;
    const NS = (ROOT.XNyx = ROOT.XNyx || {});

    /* ── Packs and decks ───────────────────────────────────────────────────
       A pack is one media .xcl. "core" is required by the mod; the rest are
       optional, and a deck only goes on Nyx's tray when its pack's mod is
       loaded (checked against the loader's mod list, like BLACKED below).
       slug: folder under img/xnyx/ and the id stored in $xnyx_decks.
       requires: every listed mod must be loaded; requiresAny: at least one.
       blurb: Nyx's one line on the counter. price: tuning number. */
    const PACKS = [
      { key: "core", label: "Core", mod: "Nyx's Tarot-Media", required: true,
        line: "The house decks, darling. Every counter starts somewhere." },
      { key: "fantasy", label: "Fantasy", mod: "Nyx's Tarot-Media: Fantasy",
        line: "Wings, fins, pointed ears and stained glass. Prettier than the truth, which is rather the point." },
      { key: "dark-fantasy", label: "Dark Fantasy", mod: "Nyx's Tarot-Media: Dark Fantasy",
        line: "Teeth, fur, plate and rigging. The ones I keep nearest the till." },
      { key: "monster-girls", label: "Monster Girls", mod: "Nyx's Tarot-Media: Monster Girls",
        line: "Ears, tails, tentacles and one who doesn't fit through the door." },
      { key: "uniforms", label: "Uniforms", mod: "Nyx's Tarot-Media: Uniforms",
        line: "Jobs, clubs and places. Everybody is somebody at work, pet." },
      { key: "looks", label: "Looks", mod: "Nyx's Tarot-Media: Looks",
        line: "Hair, skin, ink, rope and rubber. Choose the one that looks back at you." },
      { key: "explicit", label: "Explicit", mod: "Nyx's Tarot-Media: Explicit",
        line: "Nothing left to the imagination on any card in this row. Don't say I didn't warn you, moth." },
    ];
    const DECKS = [
      // Core
      { slug: "x-change", label: "X-Change", pack: "core", price: 300,
        blurb: "One pill on every card. The company sent them over; I didn't ask why." },
      { slug: "summer-city-2077", label: "Summer City 2077", pack: "core", price: 300,
        blurb: "The city in neon, twenty-two signs on a violet dusk. The Star is someone you've met." },
      { slug: "goth", label: "Goth", pack: "core", price: 300,
        blurb: "Black lace, black nails, a different colour of hair on every card. My own, if you must know." },
      { slug: "pastel-goth", label: "Pastel Goth", pack: "core", price: 300,
        blurb: "Lavender and skulls, pet. The night in a softer coat." },
      { slug: "bimbo", label: "Bimbo", pack: "core", price: 300,
        blurb: "Pink, glossy and not a thought in any of the twenty-two heads. The Tower is still the Tower, darling." },
      { slug: "hucow", label: "Hucow", pack: "core", price: 300,
        blurb: "Bells, spots and a great deal of milk. The Empress is terribly pleased with herself." },
      { slug: "milf", label: "MILF", pack: "core", price: 300,
        blurb: "Early forties, pearls, an open robe on every card. They know exactly what they're doing, and so does the deck." },
      // Fantasy
      { slug: "elves", label: "Elves", pack: "fantasy", price: 300,
        blurb: "Pointed ears and a thousand years of looking down at you. The Hermit has actually read the books." },
      { slug: "fairies", label: "Fairies", pack: "fantasy", price: 300,
        blurb: "Small, winged and entirely without morals. Don't let the size fool you; the Devil is one of them." },
      { slug: "mermaids", label: "Mermaids", pack: "fantasy", price: 300,
        blurb: "Scales from the hip down and nothing from the hip up. The Hanged Man is the only one on dry land." },
      { slug: "witches", label: "Witches", pack: "fantasy", price: 300,
        blurb: "Hats, cauldrons, cats. Professional courtesy obliges me to say nothing about the likenesses." },
      { slug: "angels", label: "Angels", pack: "fantasy", price: 300,
        blurb: "Wings from the shoulder blades, halos mostly for show. Judgement blows her own trumpet, darling." },
      { slug: "goddesses", label: "Goddesses", pack: "fantasy", price: 300,
        blurb: "Marble, gold leaf and a temple behind every one of them. They expect to be drawn. They usually are." },
      { slug: "stained-glass", label: "Stained Glass", pack: "fantasy", price: 300,
        blurb: "Lead lines and coloured light. Hold one up to the window and see what tomorrow looks like through it." },
      // Dark Fantasy
      { slug: "vampires", label: "Vampires", pack: "dark-fantasy", price: 300,
        blurb: "Pale, fanged and fond of a throat. The Sun is the one card they won't look at." },
      { slug: "werewolf", label: "Werewolf", pack: "dark-fantasy", price: 300,
        blurb: "Fur where it counts and a moon in every halo. Draw it on the right night and it draws itself." },
      { slug: "succubi", label: "Succubi", pack: "dark-fantasy", price: 300,
        blurb: "Horns, tails, and the Lovers card isn't what you think. Or it's exactly what you think, pet." },
      { slug: "ghosts", label: "Ghosts", pack: "dark-fantasy", price: 300,
        blurb: "Translucent, cold to the touch and still very much in the mood. Death is the happiest card in the deck." },
      { slug: "knights", label: "Knights", pack: "dark-fantasy", price: 300,
        blurb: "Plate, sword and not much else under the plate. Strength keeps her helmet on. Barely." },
      { slug: "barbarians", label: "Barbarians", pack: "dark-fantasy", price: 300,
        blurb: "Fur, iron, war paint and a great deal of thigh. The Emperor took her throne by hand." },
      { slug: "pirates", label: "Pirates", pack: "dark-fantasy", price: 300,
        blurb: "Rigging, cutlasses, a parrot on the Fool. The Wheel of Fortune is a ship's wheel, naturally." },
      // Monster Girls
      { slug: "cat-girls", label: "Cat Girls", pack: "monster-girls", price: 300,
        blurb: "Ears, tails and no respect for anything on a shelf. Strength has the lion by the scruff." },
      { slug: "dog-girls", label: "Dog Girls", pack: "monster-girls", price: 300,
        blurb: "Loyal, eager and on their knees before you ask. The Hermit is the only one who'll sit and stay." },
      { slug: "horse-girls", label: "Horse Girls", pack: "monster-girls", price: 300,
        blurb: "Tall, glossy and built for the Chariot. Don't stand behind the Tower." },
      { slug: "bunny-girls", label: "Bunny Girls", pack: "monster-girls", price: 300,
        blurb: "Ears, tails, and a great deal of energy in the Lovers card. The Empress has a litter on the way." },
      { slug: "slime-girls", label: "Slime Girls", pack: "monster-girls", price: 300,
        blurb: "Translucent, wobbling and a different colour on every card. Temperance pours herself from one cup to the other." },
      { slug: "monster-girls", label: "Monster Girls", pack: "monster-girls", price: 300,
        blurb: "Scales, horns, extra eyes, the odd second mouth. A different species on every card, and every one of them smiling." },
      { slug: "aliens", label: "Aliens", pack: "monster-girls", price: 300,
        blurb: "Grey, green, blue, and one that is mostly light. The Star came a very long way to be on this card." },
      { slug: "giantess", label: "Giantess", pack: "monster-girls", price: 300,
        blurb: "The panel is tall and she still doesn't fit. The Tower is a matter of perspective, darling." },
      { slug: "tentacles", label: "Tentacles", pack: "monster-girls", price: 300,
        blurb: "Suckers, ink and more arms than a card should hold. The Hanged Man was never going to be simple." },
      // Uniforms
      { slug: "nurses", label: "Nurses", pack: "uniforms", price: 300,
        blurb: "White, short, and the caps are regulation. Temperance is holding the syringe." },
      { slug: "maids", label: "Maids", pack: "uniforms", price: 300,
        blurb: "Frills, feather dusters and a curtsey on every card. Justice keeps the household accounts." },
      { slug: "cheerleaders", label: "Cheerleaders", pack: "uniforms", price: 300,
        blurb: "Pleats, pom-poms and a pyramid on the Tower. Guess which way it goes." },
      { slug: "sorority", label: "Sorority", pack: "uniforms", price: 300,
        blurb: "Greek letters and a paddle. The Hierophant runs the initiation, pet." },
      { slug: "strippers", label: "Strippers", pack: "uniforms", price: 300,
        blurb: "A pole on every card and a great deal of chrome. The Wheel of Fortune is the one that spins." },
      { slug: "yoga", label: "Yoga", pack: "uniforms", price: 300,
        blurb: "Leggings, mats and positions the Hanged Man would call a warm-up." },
      { slug: "beach", label: "Beach", pack: "uniforms", price: 300,
        blurb: "Sand, string and sunburn. The Sun is exactly where you'd expect." },
      { slug: "rave", label: "Rave", pack: "uniforms", price: 300,
        blurb: "Light sticks, fishnet and pupils like saucers. The Moon runs all night." },
      { slug: "cowgirls", label: "Cowgirls", pack: "uniforms", price: 300,
        blurb: "Hats, boots, rope and the Chariot is a bucking horse. Nothing to do with the Hucow deck. Mostly." },
      // Looks
      { slug: "asian", label: "Asian", pack: "looks", price: 300,
        blurb: "Silk, lacquer and a fan on the High Priestess. Every card a different girl." },
      { slug: "latina", label: "Latina", pack: "looks", price: 300,
        blurb: "Gold hoops, heat and a lot of hip. The Sun is from somewhere warm." },
      { slug: "black", label: "Black", pack: "looks", price: 300,
        blurb: "Dark skin, gold leaf, and the halos finally have something to shine against." },
      { slug: "redheads", label: "Redheads", pack: "looks", price: 300,
        blurb: "Copper, freckles and a temper on the Tower. Not one of them is dyed, darling." },
      { slug: "gyaru", label: "Gyaru", pack: "looks", price: 300,
        blurb: "Tan, bleach, nails like claws and a phone in the Magician's hand. The Empress is the queen of the group." },
      { slug: "tattooed", label: "Tattooed", pack: "looks", price: 300,
        blurb: "Every card's symbols, inked on the girl who carries them. Death has hers on the back of the neck." },
      { slug: "muscular", label: "Muscular", pack: "looks", price: 300,
        blurb: "Shoulders, abs and a Strength card that could crush the lion. You'll feel it on the nightstand." },
      { slug: "latex", label: "Latex", pack: "looks", price: 300,
        blurb: "Shine, squeak and not a thread of cloth. I may have modelled for one of these, pet." },
      { slug: "shibari", label: "Shibari", pack: "looks", price: 300,
        blurb: "Rope, knots and the Hanged Man finally in his element. Each card a different tie." },
      // Explicit
      { slug: "porn", label: "Porn", pack: "explicit", price: 300,
        blurb: "Nothing left to the imagination on any card. You'll want to keep this one in the drawer." },
      { slug: "anal", label: "Anal", pack: "explicit", price: 300,
        blurb: "From behind on every card, and the Hanged Man has a view. Not for the squeamish, darling." },
      { slug: "cum-dumps", label: "Cum Dumps", pack: "explicit", price: 300,
        blurb: "Dripping, glazed and smiling about it. Temperance overflows." },
      { slug: "sluts", label: "Sluts", pack: "explicit", price: 300,
        blurb: "Every card is enjoying herself and nobody is pretending otherwise. The Devil is the honest one." },
      { slug: "pissing", label: "Pissing", pack: "explicit", price: 300,
        blurb: "A golden stream on every card. The Star pours from a different jug. Yes, really." },
      { slug: "feet", label: "Feet", pack: "explicit", price: 300,
        blurb: "Soles, arches, toes, and the Hanged Man is upside down for a reason." },
      { slug: "lesbian", label: "Lesbian", pack: "explicit", price: 300,
        blurb: "Two girls on every card and no room for anyone else. The Lovers card is the whole deck." },
      { slug: "femboy", label: "Femboy", pack: "explicit", price: 300,
        blurb: "Twenty-two pretty boys in twenty-two outfits. The Hanged Man took some doing." },
      { slug: "blacked", label: "BLACKED", pack: "explicit", price: 300, requires: ["BLACKED"],
        blurb: "A queen of spades on every thigh. This deck knows exactly what it's for." },
      { slug: "cucked", label: "CUCKED", pack: "explicit", price: 300, requiresAny: ["BLACKED", "Get Caged: Redux", "Cucked"],
        blurb: "She looks straight out at you on every card, and she's wearing the key. Someone small is kneeling in the corner." },
    ];

    /* ── Cards ─────────────────────────────────────────────────────────────
       kind: "fixed" uses fx (upright) and rx (reversed; default is fx negated).
       The relative kinds read the player's spread at draw time. Lines are
       Nyx's readings, printed in her hand on the slip that comes with the
       deck; upright first, reversed second. */
    const CARDS = [
      { n: 0, name: "The Fool", numeral: "0", file: "00-the-fool.png", kind: "fool",
        up: "Off the cliff you go, darling. Something catches you; don't ask me what.",
        rev: "Off the cliff you go. Nothing catches you, pet." },
      { n: 1, name: "The Magician", numeral: "I", file: "01-the-magician.png", kind: "fixed", fx: [["intellect", 2]],
        up: "Every tool on the table, and for once you know what they're for.",
        rev: "Every tool on the table and not the faintest idea which end to hold." },
      { n: 2, name: "The High Priestess", numeral: "II", file: "02-the-high-priestess.png", kind: "fixed", fx: [["intellect", 1]],
        up: "You already knew, darling. You simply hadn't admitted it.",
        rev: "You already knew. You'll go on pretending you didn't." },
      { n: 3, name: "The Empress", numeral: "III", file: "03-the-empress.png", kind: "fixed", fx: [["charm", 2]],
        up: "Abundance, pet. Everything about you a little more so, for a day.",
        rev: "The garden has gone to seed, darling. Demeter would weep." },
      { n: 4, name: "The Emperor", numeral: "IV", file: "04-the-emperor.png", kind: "fixed", fx: [["fitness", 1]],
        up: "Spine straight. There, that's better.",
        rev: "A throne with no one on it. Slouch if you must." },
      { n: 5, name: "The Hierophant", numeral: "V", file: "05-the-hierophant.png", kind: "fixed", fx: [["intellect", 1]],
        up: "Someone taught you something today. Do try to remember it.",
        rev: "You've decided the lesson doesn't apply to you. They all say that." },
      { n: 6, name: "The Lovers", numeral: "VI", file: "06-the-lovers.png", kind: "fixed", fx: [["charm", 1]],
        up: "Somebody's looking. Enjoy it, love.",
        rev: "Somebody was looking. They've stopped." },
      { n: 7, name: "The Chariot", numeral: "VII", file: "07-the-chariot.png", kind: "fixed", fx: [["fitness", 1]],
        up: "Reins in both hands. Go on, then.",
        rev: "The horses have opinions of their own today." },
      { n: 8, name: "Strength", numeral: "VIII", file: "08-strength.png", kind: "fixed", fx: [["fitness", 2]],
        up: "The lion sits when you tell it to. Lovely.",
        rev: "The lion has noticed you aren't holding a whip." },
      { n: 9, name: "The Hermit", numeral: "IX", file: "09-the-hermit.png", kind: "fixed", fx: [["intellect", 1], ["charm", -1]],
        up: "Up the mountain with your little lamp, like Diogenes with his. Nobody up there will find you charming.",
        rev: "Down the mountain you come. Try smiling; it's been a while." },
      { n: 10, name: "Wheel of Fortune", numeral: "X", file: "10-wheel-of-fortune.png", kind: "wheel",
        up: "Round it goes, darling. Don't blame me for where it stops.",
        rev: "Round it goes, darling. Don't blame me for where it stops." },
      { n: 11, name: "Justice", numeral: "XI", file: "11-justice.png", kind: "justice",
        up: "The scales settle. You were lopsided, pet.",
        rev: "The scales tip. You were lopsided, and now rather more so." },
      { n: 12, name: "The Hanged Man", numeral: "XII", file: "12-the-hanged-man.png", kind: "fixed", fx: [["intellect", 1], ["fitness", -1]],
        up: "Upside down, everything is clearer. Your legs won't thank you.",
        rev: "Upside down and none the wiser. Your legs won't thank you either." },
      { n: 13, name: "Death", numeral: "XIII", file: "13-death.png", kind: "death",
        up: "Not the one people think. Everything you were, turned over like a coat.",
        rev: "You held on to yourself. That's allowed, darling. Dull, but allowed." },
      { n: 14, name: "Temperance", numeral: "XIV", file: "14-temperance.png", kind: "fixed", fx: [["fitness", 1]],
        up: "Water into wine, wine into water. Balance, if you must call it something.",
        rev: "The cup ran over. Sit down, pet." },
      { n: 15, name: "The Devil", numeral: "XV", file: "15-the-devil.png", kind: "fixed", fx: [["charm", 2], ["intellect", -1]],
        up: "Chains, and you're smiling. Very popular and not very clever, for a day.",
        rev: "The chains came off. You'll miss them." },
      { n: 16, name: "The Tower", numeral: "XVI", file: "16-the-tower.png", kind: "tower",
        up: "Oh dear. Whatever you were proudest of has just caught fire.",
        rev: "A near miss, darling. It only singed." },
      { n: 17, name: "The Star", numeral: "XVII", file: "17-the-star.png", kind: "fixed", fx: [["intellect", 1]],
        up: "A little light, that's all. It will do.",
        rev: "A little light, and you turned your back on it." },
      { n: 18, name: "The Moon", numeral: "XVIII", file: "18-the-moon.png", kind: "fixed", fx: [["charm", 1], ["intellect", -1]],
        up: "Nothing is what it looks like tonight, and that suits you.",
        rev: "Nothing is what it looks like tonight. Try not to walk into anything, love." },
      { n: 19, name: "The Sun", numeral: "XIX", file: "19-the-sun.png", kind: "fixed", fx: [["charm", 1], ["fitness", 1]],
        up: "Warm, bright and obvious. The best card, and you know it.",
        rev: "Clouds over. Not for long." },
      { n: 20, name: "Judgement", numeral: "XX", file: "20-judgement.png", kind: "judgement",
        up: "The trumpet is for you, pet. Whatever you've been worst at, get up.",
        rev: "The trumpet is for you, and you rolled over." },
      { n: 21, name: "The World", numeral: "XXI", file: "21-the-world.png", kind: "world",
        up: "The dance at the end of everything. Take all three, darling.",
        rev: "One step short of finished. Something slips." },
    ];

    /* ── Corrected backs ──────────────────────────────────────────────────
       Fourteen decks were painted as a rounded card on white, so the shipped
       back.png carries a white margin or white corner arcs: barbarians has
       66px bars down both sides, horse-girls a 49px frame, the rest corner
       arcs from 7 to 31px deep. The corrected versions are cropped past the
       white and ship here, in the code mod, rather than by reissuing a 270MB
       media pack; backSrc() prefers them. Delete a name from this list (and
       its files) when the art is regenerated properly. */
    const FIXED_BACKS = [
      "angels",
      "barbarians",
      "cheerleaders",
      "cowgirls",
      "femboy",
      "goddesses",
      "goth",
      "horse-girls",
      "lesbian",
      "monster-girls",
      "pirates",
      "sorority",
      "tattooed",
      "tentacles",
    ];
    function backSrc(theme, thumb) {
      theme = String(theme || "");
      if (FIXED_BACKS.indexOf(theme) >= 0) {
        return "img/xnyx/fixed/" + theme + "-back" + (thumb ? "-thumb" : "") + ".jpg";
      }
      return "img/xnyx/" + theme + "/back" + (thumb ? "-thumb.jpg" : ".png");
    }

    const STATS = ["charm", "fitness", "intellect"];
    const STAT_LABEL = { charm: "Charm", fitness: "Fitness", intellect: "Intellect" };

    /* Nyx's extra line when the drawn card is one the player holds the holo of. */
    const HOLO_LINES = [
      "The slip has a second line for this one, in a different ink: \"You have the shining one, darling. It knows.\"",
      "In the margin of the slip, in Nyx's hand: \"The bright print. It remembers being drawn.\"",
      "A note squeezed under the reading: \"The shiny one, then. Don't let it go to your head, pet.\"",
    ];

    /* ── Helpers ─────────────────────────────────────────────────────────── */
    function api() {
      return ROOT.XLowe || ROOT.Harlowe || null;
    }
    function hv(name, fallback) {
      try {
        const a = api();
        if (!a || typeof a.variable !== "function") return fallback;
        const v = a.variable(name);
        return v === undefined ? fallback : v;
      } catch (e) {
        return fallback;
      }
    }
    function rnd(n) {
      return Math.floor(Math.random() * n);
    }
    function pad(n) {
      return (n < 10 ? "0" : "") + n;
    }
    function deckBySlug(slug) {
      slug = String(slug || "");
      for (let i = 0; i < DECKS.length; i++) if (DECKS[i].slug === slug) return DECKS[i];
      return null;
    }
    function card(n) {
      n = Number(n);
      return CARDS[n] || null;
    }
    function loadedMods() {
      try {
        const a = api();
        const passages = (a && a.API_ACCESS && a.API_ACCESS.PASSAGES) || (a && a.api && a.api.PASSAGES);
        const mods = passages && passages.get("__mods__");
        const src = mods && mods.get("source");
        if (!src) return [];
        return String(src).split("\n").map((m) => m.trim().toLowerCase()).filter(Boolean);
      } catch (e) {
        return [];
      }
    }
    function packByKey(key) {
      key = String(key || "");
      for (let i = 0; i < PACKS.length; i++) if (PACKS[i].key === key) return PACKS[i];
      return null;
    }
    function packLoaded(pack) {
      if (!pack) return false;
      if (pack.required) return true;
      return loadedMods().includes(String(pack.mod).toLowerCase());
    }
    function deckAvailable(deck) {
      if (!deck) return false;
      if (!packLoaded(packByKey(deck.pack))) return false;
      const loaded = loadedMods();
      const has = (name) => loaded.includes(String(name).toLowerCase());
      if (deck.requires && !deck.requires.every(has)) return false;
      if (deck.requiresAny && !deck.requiresAny.some(has)) return false;
      return true;
    }
    function availableDecks() {
      return DECKS.filter(deckAvailable);
    }
    // Packs with at least one deck on sale, in table order.
    function availablePacks() {
      return PACKS.filter((p) => DECKS.some((d) => d.pack === p.key && deckAvailable(d)));
    }
    function packOfDeck(slug) {
      const d = deckBySlug(slug);
      return d ? packByKey(d.pack) : null;
    }
    // Every deck on sale in this pack is owned.
    function packComplete(key, owned) {
      const decks = DECKS.filter((d) => d.pack === key && deckAvailable(d));
      return decks.length > 0 && decks.every((d) => owned.includes(d.slug));
    }
    function holoId(slug, n) {
      return String(slug) + "-" + pad(Number(n));
    }
    function holos() {
      const v = hv("$xnyx_holos", []);
      return Array.isArray(v) ? v : [];
    }
    function hasHolo(slug, n) {
      return holos().includes(holoId(slug, n));
    }
    function countHolos(slug) {
      const prefix = String(slug) + "-";
      const seen = new Set();
      holos().forEach((id) => {
        if (String(id).indexOf(prefix) === 0) seen.add(id);
      });
      return seen.size;
    }
    function ownedDecks() {
      const v = hv("$xnyx_decks", []);
      return Array.isArray(v) ? v : [];
    }

    /* Highest and lowest of the three base levels, ties broken in the order
       Charm, Fitness, Intellect. Returns null for both when all three tie. */
    function spread(levels) {
      let hi = null, lo = null;
      STATS.forEach((s) => {
        if (hi === null || levels[s] > levels[hi]) hi = s;
        if (lo === null || levels[s] < levels[lo]) lo = s;
      });
      if (levels[hi] === levels[lo]) return { hi: null, lo: null };
      return { hi: hi, lo: lo };
    }

    function resolve(n, reversed, charm, fitness, intellect) {
      const c = card(n);
      if (!c) return [];
      reversed = !!reversed;
      const levels = { charm: Number(charm) || 1, fitness: Number(fitness) || 1, intellect: Number(intellect) || 1 };
      const sp = spread(levels);
      const out = [];
      const push = (s, d) => { if (s && d) out.push([s, d]); };
      switch (c.kind) {
        case "fixed":
          if (!reversed) c.fx.forEach((p) => push(p[0], p[1]));
          else if (c.rx) c.rx.forEach((p) => push(p[0], p[1]));
          else c.fx.forEach((p) => push(p[0], -p[1]));
          break;
        case "fool":
          push(STATS[rnd(3)], reversed ? -1 : 1);
          break;
        case "wheel": {
          const a = rnd(3);
          let b = rnd(2);
          if (b >= a) b += 1;
          push(STATS[a], 1);
          push(STATS[b], -1);
          break;
        }
        case "justice":
          if (!reversed) { push(sp.lo, 1); push(sp.hi, -1); }
          else { push(sp.hi, 1); push(sp.lo, -1); }
          break;
        case "death":
          if (!reversed) { push(sp.hi, -2); push(sp.lo, 2); }
          break;
        case "tower":
          push(sp.hi || "charm", reversed ? -1 : -2);
          break;
        case "judgement":
          push(sp.lo || "charm", reversed ? -1 : 2);
          break;
        case "world":
          if (!reversed) STATS.forEach((s) => push(s, 1));
          else push(STATS[rnd(3)], -1);
          break;
      }
      return out;
    }

    /* What the card does, in words, without a spread to resolve against
       (the browse grid and the inspector show this). */
    function describe(n, reversed) {
      const c = card(n);
      if (!c) return "";
      const fixed = (pairs) => pairs.map((p) => STAT_LABEL[p[0]] + " " + (p[1] > 0 ? "+" : "") + p[1]).join(", ");
      switch (c.kind) {
        case "fixed":
          if (!reversed) return fixed(c.fx);
          return fixed(c.rx || c.fx.map((p) => [p[0], -p[1]]));
        case "fool": return reversed ? "-1 to a random stat" : "+1 to a random stat";
        case "wheel": return "+1 to a random stat, -1 to another";
        case "justice": return reversed ? "Highest stat +1, lowest stat -1" : "Lowest stat +1, highest stat -1";
        case "death": return reversed ? "Nothing. You resist the change" : "Highest stat -2, lowest stat +2";
        case "tower": return reversed ? "Highest stat -1" : "Highest stat -2";
        case "judgement": return reversed ? "Lowest stat -1" : "Lowest stat +2";
        case "world": return reversed ? "-1 to a random stat" : "Charm +1, Fitness +1, Intellect +1";
      }
      return "";
    }

    function effectText(effects) {
      if (!Array.isArray(effects) || effects.length === 0) return "Nothing moves.";
      return effects.map((p) => STAT_LABEL[p[0]] + " " + (p[1] > 0 ? "+" : "") + p[1]).join(", ");
    }

    function cardField(n, field) {
      const c = card(n);
      if (!c) return "";
      switch (String(field)) {
        case "name": return c.name;
        case "file": return c.file;
        case "numeral": return c.numeral;
        case "id": return pad(c.n);
        case "title": return c.numeral + "  " + c.name;
        default: return "";
      }
    }

    function deckField(slug, field) {
      const d = deckBySlug(slug);
      if (!d) return field === "price" ? 0 : "";
      switch (String(field)) {
        case "label": return d.label;
        case "blurb": return d.blurb;
        case "price": return d.price;
        case "back": return backSrc(d.slug).replace(/^img\//, "");
        case "pack": return d.pack;
        default: return "";
      }
    }

    function line(n, reversed) {
      const c = card(n);
      if (!c) return "";
      return reversed ? c.rev : c.up;
    }

    function randomHoloId() {
      const decks = availableDecks();
      if (!decks.length) return "";
      return holoId(decks[rnd(decks.length)].slug, rnd(22));
    }

    function holoParts(id) {
      const m = String(id || "").match(/^(.+)-(\d\d)$/);
      if (!m) return null;
      const d = deckBySlug(m[1]);
      const c = card(Number(m[2]));
      if (!d || !c) return null;
      return { deck: d, card: c };
    }

    NS.PACKS = PACKS;
    NS.packByKey = packByKey;
    NS.packLoaded = packLoaded;
    NS.availablePacks = availablePacks;
    NS.packComplete = packComplete;
    NS.DECKS = DECKS;
    NS.CARDS = CARDS;
    NS.deckBySlug = deckBySlug;
    NS.card = card;
    NS.deckAvailable = deckAvailable;
    NS.availableDecks = availableDecks;
    NS.ownedDecks = ownedDecks;
    NS.holoId = holoId;
    NS.hasHolo = hasHolo;
    NS.countHolos = countHolos;
    NS.holoParts = holoParts;
    NS.resolve = resolve;
    NS.effectText = effectText;
    NS.describe = describe;
    NS.line = line;
    NS.backSrc = backSrc;
    NS.FIXED_BACKS = FIXED_BACKS;
    NS.imgPath = (slug, n) => (n === "back" ? backSrc(slug) : "img/xnyx/" + String(slug) + "/" + cardField(n, "file"));

    /* ── Macros ──────────────────────────────────────────────────────────── */
    /* Registered below through GE.registerMacroOnce. Listed here literally so the
       xcl-mod-verification macro checker can harvest the names:
         Harlowe.macro("xnyx_decks")
         Harlowe.macro("xnyx_packs")
         Harlowe.macro("xnyx_pack")
         Harlowe.macro("xnyx_pack_decks")
         Harlowe.macro("xnyx_pack_complete")
         Harlowe.macro("xnyx_deck")
         Harlowe.macro("xnyx_deck_available")
         Harlowe.macro("xnyx_card")
         Harlowe.macro("xnyx_random_card")
         Harlowe.macro("xnyx_resolve")
         Harlowe.macro("xnyx_effect_text")
         Harlowe.macro("xnyx_describe")
         Harlowe.macro("xnyx_line")
         Harlowe.macro("xnyx_holo_line")
         Harlowe.macro("xnyx_holo_id")
         Harlowe.macro("xnyx_has_holo")
         Harlowe.macro("xnyx_holo_count")
         Harlowe.macro("xnyx_random_holo")
         Harlowe.macro("xnyx_holo_deck")
         Harlowe.macro("xnyx_holo_card")
    */
    const MACROS = {
      // (xnyx_decks:) every deck slug in counter order; (xnyx_decks:"available") only the ones on sale
      xnyx_decks: function (which) {
        return (which === "available" ? availableDecks() : DECKS).map((d) => d.slug);
      },
      // (xnyx_packs:) keys of every pack with a deck on sale; (xnyx_packs:"all") every pack
      xnyx_packs: function (which) {
        return (which === "all" ? PACKS : availablePacks()).map((p) => p.key);
      },
      // (xnyx_pack: key, "label"|"line"|"mod") / (xnyx_pack_decks: key) slugs on sale in it
      xnyx_pack: function (key, field) {
        const p = packByKey(key);
        if (!p) return "";
        return field === "line" ? p.line : field === "mod" ? p.mod : p.label;
      },
      xnyx_pack_decks: function (key) {
        return DECKS.filter((d) => d.pack === String(key) && deckAvailable(d)).map((d) => d.slug);
      },
      // (xnyx_pack_complete: key, owned) every deck on sale in the pack is in the owned array
      xnyx_pack_complete: function (key, owned) {
        return packComplete(key, Array.isArray(owned) ? owned : []);
      },
      // (xnyx_deck: slug, "label"|"blurb"|"price"|"back"|"pack")
      xnyx_deck: function (slug, field) {
        return deckField(slug, field);
      },
      // (xnyx_deck_available: slug)
      xnyx_deck_available: function (slug) {
        return deckAvailable(deckBySlug(slug));
      },
      // (xnyx_card: n, "name"|"file"|"numeral"|"id"|"title")
      xnyx_card: function (n, field) {
        return cardField(n, field);
      },
      // (xnyx_random_card:) 0..21
      xnyx_random_card: function () {
        return rnd(22);
      },
      // (xnyx_resolve: n, reversed, charm, fitness, intellect) -> array of (stat, delta) pairs
      xnyx_resolve: function (n, reversed, charm, fitness, intellect) {
        return resolve(n, reversed, charm, fitness, intellect);
      },
      // (xnyx_effect_text: effects)
      xnyx_effect_text: function (effects) {
        return effectText(effects);
      },
      // (xnyx_describe: n, reversed) the card's effect in words, no spread needed
      xnyx_describe: function (n, reversed) {
        return describe(n, !!reversed);
      },
      // (xnyx_line: n, reversed)
      xnyx_line: function (n, reversed) {
        return line(n, !!reversed);
      },
      // (xnyx_holo_line:) one of Nyx's margin notes
      xnyx_holo_line: function () {
        return HOLO_LINES[rnd(HOLO_LINES.length)];
      },
      // (xnyx_holo_id: slug, n) / (xnyx_has_holo: slug, n) / (xnyx_holo_count: slug)
      xnyx_holo_id: function (slug, n) {
        return holoId(slug, n);
      },
      xnyx_has_holo: function (slug, n) {
        return hasHolo(slug, n);
      },
      xnyx_holo_count: function (slug) {
        return countHolos(slug);
      },
      // (xnyx_random_holo:) a fresh holo id from the decks on sale, "" if none
      xnyx_random_holo: function () {
        return randomHoloId();
      },
      // (xnyx_holo_deck: id) / (xnyx_holo_card: id) split an id back into its parts
      xnyx_holo_deck: function (id) {
        const p = holoParts(id);
        return p ? p.deck.slug : "";
      },
      xnyx_holo_card: function (id) {
        const p = holoParts(id);
        return p ? p.card.n : -1;
      },
    };

    Object.keys(MACROS).forEach((name) => {
      if (ROOT.GE && typeof ROOT.GE.registerMacroOnce === "function") {
        ROOT.GE.registerMacroOnce(name, MACROS[name]);
      } else if (ROOT.Harlowe && typeof ROOT.Harlowe.macro === "function") {
        try { ROOT.Harlowe.macro(name, MACROS[name]); } catch (e) { /* already registered */ }
      }
    });
  } catch (e) {
    try { console.error("[Nyx's Tarot] xnyx-cards.js failed to load", e); } catch (_) {}
  }
})();
