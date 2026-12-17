;/* Home Computer Expanded - hce-frame.js
   The AphOS desktop frame. Phase 2: the desktop, both chrome styles, themes, browser, Display
   Properties, the [hce_apps] registry, the boot screen and Aphrodite.

   The frame is DOM appended to <body>, outside tw-passage, so (cs:) navigation inside the centre
   pane never touches it. It reaches Harlowe only through the sanctioned bridge: reading and
   mutating variables, XLowe.execute / XLowe.displayPassage, and firing the native .click() of
   controls the base game already rendered into the hidden #hce-tray. No hidden links of our own,
   no goto.

   The leading `;` guards against a preceding mod file that ends without one (the loader
   concatenates every mod's JS into one script). The whole file is wrapped in try/catch because a
   load-time throw here would cascade into every mod loaded after us. */
(function () {
  try {
    if (window.HCE && window.HCE.__version) { return; }

    const VERSION = "1.1.0";
    const Z = 900;                     /* chrome: above the passage, below base dialogs (9999+) */
    const LS_DISPLAY = "hce.display";  /* device mirror of $hce_display */
    const LS_WALL = "hce.custom_wallpaper";

    /* Base program buttons carry a flavour class on their wrapping span. That class is the only
       thing the skin needs to know an entry's kind; the label comes from the link itself. */
    const FLAVORS = {
      gambling: { id: "roulette", kind: "program", icon: "🎲", label: "Cock Roulette", desktop: true, match: /roulette/i },
      quiz:     { id: "sheq",     kind: "program", icon: "💎", label: "She-Q", match: /she-?q/i },
      porn:     { id: "media",    kind: "program", icon: "🎞", label: "Media Player", inline: true, desktop: true, match: /porn/i },
      science:  { id: "nanobots", kind: "program", icon: "🧬", label: "NanoBots Sim", match: /nanobot/i },
      contacts: { id: "contacts", kind: "program", icon: "📇", label: "Contacts", modal: true, desktop: true, match: /contacts/i },
      stocks:   { id: "foam",     kind: "site",    icon: "📈", label: "Foam Market", url: "foam.market", match: /stocks|foam/i },
      looksy:   { id: "looksy",   kind: "site",    icon: "📸", label: "Looksy", url: "looksy.app", modal: true, match: /looksy/i },
    };
    /* Known third-party [computer_options] buttons that are programs, not websites. The tray link is
       still the launcher; this only decides the desktop's name, icon and kind for it. `exit` is the
       control inside the program that returns to the desktop, so the window chrome can fire it. */
    const LEGACY_HINTS = [
      /* DatDude's Loose Ends: Postmaster Mail, shown here as Eudora (his name and his logo) */
      { match: /^mail\b/i, id: "eudora", kind: "program", icon: "img/hce/icons/eudora.png", label: "Eudora", desktop: true,
        exit: "#xcl-le-mail .le-title tw-link", exitText: /^(✕|×|x|close)$/i, badge: /\((\d+)\)\s*$/,
        /* his tray link carries no count, so the unread badge reads his store directly */
        count: function () { const m = readVar("$extrascenelets_mail", null); const u = m && m.get ? m.get("unread") : null; return u && u.length ? String(u.length) : ""; } },
    ];
    /* Legacy [computer_options] links are websites by default. A few well-known ones get a nicer
       address; everything else is slugged from its label. */
    const KNOWN_SITES = [
      [/x-?fans/i, "xfans.sc"],
      [/frontpage/i, "frontpage.sc"],
      [/backpage/i, "backpage.sc"],
      [/x-?finder/i, "xfinder.sc"],
      [/portfolio|pelican/i, "pelicantrust.sc"],
      [/course|academy|learn/i, "learn.sc"],
    ];
    const SLOT_NAMES = { 0: "Day", 1: "Morning", 2: "Afternoon", 3: "Evening", 4: "Night" };

    /* Theme presets: five tokens. The custom theme is the same five, chosen by the player. */
    const THEMES = {
      aphrodite: { label: "Aphrodite", ground: "#12081f", ink: "#f6ecff", trim: "#e9c46a", glow: "#ff4fd8", link: "#5ee7ff" },
      nyx:       { label: "Nyx",       ground: "#0a0608", ink: "#f2e6e6", trim: "#c8102e", glow: "#ff2d55", link: "#ff8fa3" },
      pelican:   { label: "Pelican Trust", ground: "#0f0d08", ink: "#f5efdc", trim: "#d4af37", glow: "#f2c14e", link: "#ffe08a" },
      nano:      { label: "Nano Nano", ground: "#04101a", ink: "#e6f7ff", trim: "#5ee7ff", glow: "#26c6da", link: "#9ff3ff" },
      bimbo:     { label: "Bimbo",     ground: "#1f0714", ink: "#fff0f7", trim: "#ff9ad5", glow: "#ff4fa3", link: "#ffc6e6" },
      foam:      { label: "The Foam",  ground: "#06120c", ink: "#e8fff1", trim: "#63f5a0", glow: "#2ec27e", link: "#a8ffcf" },
    };
    /* App looks: how the apps INSIDE the chrome dress, three per chrome style, chosen in Display
       Properties. The class html.hce-look-<key> keys the stylesheet in hce-looks.js. */
    const LOOKS = {
      bars:  [["r98", "1998 web"], ["rc", "Corporate intranet"], ["rg", "GeoCities"]],
      glass: [["hg", "Terminal"], ["ho", "Outrun"], ["ha", "Y2K Aero"]],
    };
    function lookFor(style) {
      const opts = LOOKS[style] || LOOKS.bars;
      const want = String(dget("look " + style, opts[0][0]));
      return opts.some(function (o) { return o[0] === want; }) ? want : opts[0][0];
    }
    /* Built-in wallpapers: base art plus a CSS nebula, so the desktop works with the core mod alone.
       `src` resolves against document.baseURI like every other game image. */
    const WALLPAPERS = [
      { id: "goddess",  label: "Goddess",        src: "img/places/club/dj aphrodite.jpg" },
      { id: "nebula",   label: "Nebula",         css: "radial-gradient(ellipse at 30% 20%,#4a1a7a 0%,#1f0b38 45%,#0d0716 100%)" },
      { id: "lighthouse", label: "The Lighthouse", src: "img/places/beach/beach lighthouse view.jpeg" },
      { id: "monorail", label: "Monorail Court", src: "img/places/museum/ext 01 monorail court.jpg" },
      { id: "coast",    label: "Coastline",      src: "img/places/beach/coastline.jpeg" },
    ];
    /* The generated set ships in the optional companion "Home Computer Expanded-Media" under
       img/hce/wallpapers/<id>.jpg with thumbs/<id>.jpg. The catalogue lives here so the picker can
       name and group them; the files are probed once per desktop open (mediaProbe) and the groups
       only appear when the pack is installed. */
    const MEDIA_DIR = "img/hce/wallpapers/";
    const MEDIA = [
      /* Summer City */
      { id: "skyline",   label: "Summer City",      group: "city" },
      { id: "boardwalk", label: "The Boardwalk",    group: "city" },
      { id: "downtown",  label: "Downtown Rain",    group: "city" },
      { id: "pickle",    label: "Electric Pickle",  group: "city" },
      { id: "pill",      label: "X-Change",         group: "city" },
      /* 18+ : woman / trans woman / man, four races, naked and sexy */
      { id: "woman-white",  label: "Blonde",        group: "nude", nsfw: true },
      { id: "woman-black",  label: "Braids",        group: "nude", nsfw: true },
      { id: "woman-latina", label: "Curls",         group: "nude", nsfw: true },
      { id: "woman-asian",  label: "Silk",          group: "nude", nsfw: true },
      { id: "trans-white",  label: "Raven",         group: "nude", nsfw: true },
      { id: "trans-black",  label: "Onyx",          group: "nude", nsfw: true },
      { id: "trans-latina", label: "Caramel",       group: "nude", nsfw: true },
      { id: "trans-asian",  label: "Jade",          group: "nude", nsfw: true },
      { id: "man-white",    label: "Hung",          group: "nude", nsfw: true },
      { id: "man-black",    label: "Heavy",         group: "nude", nsfw: true },
      { id: "man-latino",   label: "Thick",         group: "nude", nsfw: true },
      { id: "man-asian",    label: "Stud",          group: "nude", nsfw: true },
      { id: "woman-white-sexy",  label: "Blonde, lace",   group: "sexy", nsfw: true },
      { id: "woman-black-sexy",  label: "Braids, lace",   group: "sexy", nsfw: true },
      { id: "woman-latina-sexy", label: "Curls, lace",    group: "sexy", nsfw: true },
      { id: "woman-asian-sexy",  label: "Silk, lace",     group: "sexy", nsfw: true },
      { id: "trans-white-sexy",  label: "Raven, lace",    group: "sexy", nsfw: true },
      { id: "trans-black-sexy",  label: "Onyx, lace",     group: "sexy", nsfw: true },
      { id: "trans-latina-sexy", label: "Caramel, lace",  group: "sexy", nsfw: true },
      { id: "trans-asian-sexy",  label: "Jade, lace",     group: "sexy", nsfw: true },
      { id: "man-white-sexy",    label: "Hung, boxers",   group: "sexy", nsfw: true },
      { id: "man-black-sexy",    label: "Heavy, boxers",  group: "sexy", nsfw: true },
      { id: "man-latino-sexy",   label: "Thick, boxers",  group: "sexy", nsfw: true },
      { id: "man-asian-sexy",    label: "Stud, boxers",   group: "sexy", nsfw: true },
      /* Pills: every race naked and dressed, plus two captions, ten per pill */
      { id: "breeder-white", label: "Breeder Blonde", group: "breeder", nsfw: true },
      { id: "breeder-black", label: "Breeder Braids", group: "breeder", nsfw: true },
      { id: "breeder-latina", label: "Breeder Curls", group: "breeder", nsfw: true },
      { id: "breeder-asian", label: "Breeder Silk", group: "breeder", nsfw: true },
      { id: "breeder-white-sexy", label: "Breeder Blonde, dressed", group: "breeder", nsfw: true },
      { id: "breeder-black-sexy", label: "Breeder Braids, dressed", group: "breeder", nsfw: true },
      { id: "breeder-latina-sexy", label: "Breeder Curls, dressed", group: "breeder", nsfw: true },
      { id: "breeder-asian-sexy", label: "Breeder Silk, dressed", group: "breeder", nsfw: true },
      { id: "breeder-cap-1", label: "Made to be bred", group: "breeder" },
      { id: "breeder-cap-2", label: "Fertile ground", group: "breeder" },
      { id: "bimbo-white", label: "Bimbo Blonde", group: "bimbo", nsfw: true },
      { id: "bimbo-black", label: "Bimbo Braids", group: "bimbo", nsfw: true },
      { id: "bimbo-latina", label: "Bimbo Curls", group: "bimbo", nsfw: true },
      { id: "bimbo-asian", label: "Bimbo Silk", group: "bimbo", nsfw: true },
      { id: "bimbo-white-sexy", label: "Bimbo Blonde, dressed", group: "bimbo", nsfw: true },
      { id: "bimbo-black-sexy", label: "Bimbo Braids, dressed", group: "bimbo", nsfw: true },
      { id: "bimbo-latina-sexy", label: "Bimbo Curls, dressed", group: "bimbo", nsfw: true },
      { id: "bimbo-asian-sexy", label: "Bimbo Silk, dressed", group: "bimbo", nsfw: true },
      { id: "bimbo-cap-1", label: "Thinking is hard", group: "bimbo" },
      { id: "bimbo-cap-2", label: "Pink is a personality", group: "bimbo" },
      { id: "goth-white", label: "Goth Blonde", group: "goth", nsfw: true },
      { id: "goth-black", label: "Goth Braids", group: "goth", nsfw: true },
      { id: "goth-latina", label: "Goth Curls", group: "goth", nsfw: true },
      { id: "goth-asian", label: "Goth Silk", group: "goth", nsfw: true },
      { id: "goth-white-sexy", label: "Goth Blonde, dressed", group: "goth", nsfw: true },
      { id: "goth-black-sexy", label: "Goth Braids, dressed", group: "goth", nsfw: true },
      { id: "goth-latina-sexy", label: "Goth Curls, dressed", group: "goth", nsfw: true },
      { id: "goth-asian-sexy", label: "Goth Silk, dressed", group: "goth", nsfw: true },
      { id: "goth-cap-1", label: "Black as night", group: "goth" },
      { id: "goth-cap-2", label: "Nyx is watching", group: "goth" },
      { id: "showoff-white", label: "Show-Off Blonde", group: "showoff", nsfw: true },
      { id: "showoff-black", label: "Show-Off Braids", group: "showoff", nsfw: true },
      { id: "showoff-latina", label: "Show-Off Curls", group: "showoff", nsfw: true },
      { id: "showoff-asian", label: "Show-Off Silk", group: "showoff", nsfw: true },
      { id: "showoff-white-sexy", label: "Show-Off Blonde, dressed", group: "showoff", nsfw: true },
      { id: "showoff-black-sexy", label: "Show-Off Braids, dressed", group: "showoff", nsfw: true },
      { id: "showoff-latina-sexy", label: "Show-Off Curls, dressed", group: "showoff", nsfw: true },
      { id: "showoff-asian-sexy", label: "Show-Off Silk, dressed", group: "showoff", nsfw: true },
      { id: "showoff-cap-1", label: "Look at me", group: "showoff" },
      { id: "showoff-cap-2", label: "Nothing to hide", group: "showoff" },
      { id: "compliant-white", label: "Compliant Blonde", group: "compliant", nsfw: true },
      { id: "compliant-black", label: "Compliant Braids", group: "compliant", nsfw: true },
      { id: "compliant-latina", label: "Compliant Curls", group: "compliant", nsfw: true },
      { id: "compliant-asian", label: "Compliant Silk", group: "compliant", nsfw: true },
      { id: "compliant-white-sexy", label: "Compliant Blonde, dressed", group: "compliant", nsfw: true },
      { id: "compliant-black-sexy", label: "Compliant Braids, dressed", group: "compliant", nsfw: true },
      { id: "compliant-latina-sexy", label: "Compliant Curls, dressed", group: "compliant", nsfw: true },
      { id: "compliant-asian-sexy", label: "Compliant Silk, dressed", group: "compliant", nsfw: true },
      { id: "compliant-cap-1", label: "Yes.", group: "compliant" },
      { id: "compliant-cap-2", label: "Whatever you say", group: "compliant" },
      /* Mod sets (companion 0.6.0): BLACKED and Cucked are Chloeana's mods, LESBIANED and X-Fans are Athena's */
      { id: "blacked-white", label: "Queen, blonde", group: "blacked", nsfw: true },
      { id: "blacked-black", label: "Queen, braids", group: "blacked", nsfw: true },
      { id: "blacked-latina", label: "Queen, curls", group: "blacked", nsfw: true },
      { id: "blacked-asian", label: "Queen, silk", group: "blacked", nsfw: true },
      { id: "blacked-white-sexy", label: "Blonde, BLACKED set", group: "blacked", nsfw: true },
      { id: "blacked-black-sexy", label: "Braids, BLACKED set", group: "blacked", nsfw: true },
      { id: "blacked-latina-sexy", label: "Curls, BLACKED set", group: "blacked", nsfw: true },
      { id: "blacked-asian-sexy", label: "Silk, BLACKED set", group: "blacked", nsfw: true },
      { id: "blacked-cap-1", label: "Queen of Spades", group: "blacked" },
      { id: "blacked-cap-2", label: "Straighten your crown", group: "blacked" },
      { id: "lesbianed-white-black", label: "Blonde and Braids", group: "lesbianed", nsfw: true },
      { id: "lesbianed-latina-asian", label: "Curls and Silk", group: "lesbianed", nsfw: true },
      { id: "lesbianed-black-latina", label: "Braids and Curls", group: "lesbianed", nsfw: true },
      { id: "lesbianed-asian-white", label: "Silk and Blonde", group: "lesbianed", nsfw: true },
      { id: "lesbianed-white-black-sexy", label: "Blonde and Braids, lace", group: "lesbianed", nsfw: true },
      { id: "lesbianed-latina-asian-sexy", label: "Curls and Silk, lace", group: "lesbianed", nsfw: true },
      { id: "lesbianed-black-latina-sexy", label: "Braids and Curls, lace", group: "lesbianed", nsfw: true },
      { id: "lesbianed-asian-white-sexy", label: "Silk and Blonde, lace", group: "lesbianed", nsfw: true },
      { id: "lesbianed-cap-1", label: "Girls like us", group: "lesbianed" },
      { id: "lesbianed-cap-2", label: "Her turn", group: "lesbianed" },
      { id: "cucked-white", label: "Her phone, blonde", group: "cucked", nsfw: true },
      { id: "cucked-black", label: "Her phone, braids", group: "cucked", nsfw: true },
      { id: "cucked-latina", label: "Her phone, curls", group: "cucked", nsfw: true },
      { id: "cucked-asian", label: "Her phone, silk", group: "cucked", nsfw: true },
      { id: "cucked-chair", label: "The chair", group: "cucked", nsfw: true },
      { id: "cucked-white-sexy", label: "Keyholder, blonde", group: "cucked", nsfw: true },
      { id: "cucked-black-sexy", label: "Keyholder, braids", group: "cucked", nsfw: true },
      { id: "cucked-latina-sexy", label: "Keyholder, curls", group: "cucked", nsfw: true },
      { id: "cucked-asian-sexy", label: "Keyholder, silk", group: "cucked", nsfw: true },
      { id: "cucked-cap-1", label: "Keyholder", group: "cucked" },
      { id: "cucked-cap-2", label: "Don't wait up", group: "cucked" },
      { id: "xfans-white", label: "On air, blonde", group: "xfans", nsfw: true },
      { id: "xfans-black", label: "On air, braids", group: "xfans", nsfw: true },
      { id: "xfans-latina", label: "On air, curls", group: "xfans", nsfw: true },
      { id: "xfans-asian", label: "On air, silk", group: "xfans", nsfw: true },
      { id: "xfans-white-sexy", label: "Live, blonde", group: "xfans", nsfw: true },
      { id: "xfans-black-sexy", label: "Live, braids", group: "xfans", nsfw: true },
      { id: "xfans-latina-sexy", label: "Live, curls", group: "xfans", nsfw: true },
      { id: "xfans-asian-sexy", label: "Live, silk", group: "xfans", nsfw: true },
      { id: "xfans-cap-1", label: "You're live", group: "xfans" },
      { id: "xfans-cap-2", label: "Tip goal reached", group: "xfans" },
      /* Summer City Farms: hucows in the parlour, cow-print bikinis at the gate */
      { id: "farms-white", label: "Parlour, blonde", group: "farms", nsfw: true },
      { id: "farms-black", label: "Parlour, braids", group: "farms", nsfw: true },
      { id: "farms-latina", label: "Parlour, curls", group: "farms", nsfw: true },
      { id: "farms-asian", label: "Parlour, silk", group: "farms", nsfw: true },
      { id: "farms-white-sexy", label: "Gate, blonde", group: "farms", nsfw: true },
      { id: "farms-black-sexy", label: "Gate, braids", group: "farms", nsfw: true },
      { id: "farms-latina-sexy", label: "Gate, curls", group: "farms", nsfw: true },
      { id: "farms-asian-sexy", label: "Gate, silk", group: "farms", nsfw: true },
      { id: "farms-cap-1", label: "Summer City Farms", group: "farms" },
      { id: "farms-cap-2", label: "Udderly", group: "farms" },
      /* DynaPill: one ad per work product the player sells, in its vendor's house style */
      { id: "dynapill-dumb-bitch", label: "SWP Dumb Bitch", group: "dynapill", nsfw: true },
      { id: "dynapill-insta-strip", label: "SWP Insta-Strip", group: "dynapill" },
      { id: "dynapill-hot-and-ready", label: "SWP Hot and Ready", group: "dynapill" },
      { id: "dynapill-ready-maid", label: "WANGL Ready-Maid", group: "dynapill" },
      { id: "dynapill-secret-ary", label: "WANGL SECRET-ary", group: "dynapill" },
      { id: "dynapill-dairy-queen", label: "WANGL Dairy Queen", group: "dynapill", nsfw: true },
      { id: "dynapill-goodgirl-basic", label: "InstaGirl GoodGirl Basic", group: "dynapill" },
      { id: "dynapill-goodgirl-max", label: "InstaGirl GoodGirl MAX", group: "dynapill" },
      { id: "dynapill-goodgirl-petite", label: "InstaGirl GoodGirl Petite", group: "dynapill" },
    ];
    const MEDIA_GROUPS = [
      ["city", "Summer City"], ["nude", "18+ · Naked"], ["sexy", "18+ · Sexy"],
      ["breeder", "Breeder"], ["bimbo", "Bimbo"], ["goth", "Goth"], ["showoff", "Show-Off"], ["compliant", "Compliant"],
      ["blacked", "18+ · BLACKED"], ["lesbianed", "18+ · LESBIANED"], ["cucked", "18+ · Cucked"], ["xfans", "18+ · X-Fans"],
      ["farms", "18+ · Summer City Farms"], ["dynapill", "DynaPill"],
    ];
    MEDIA.forEach(function (w) { w.src = MEDIA_DIR + w.id + ".jpg"; w.thumb = MEDIA_DIR + "thumbs/" + w.id + ".jpg"; w.media = true; });
    /* Community wallpapers ship in the -Media pack too, but their catalogue is generated there
       (tools/wall_submit.py writes hce-media-community.js from submitted/<creator>/), so the core
       never changes when a creator sends more. Read lazily: the pack's script may load after ours. */
    function community() {
      const raw = window.HCE_MEDIA_COMMUNITY;
      if (!Array.isArray(raw)) { return []; }
      return raw.filter(function (w) { return w && w.id && w.src; }).map(function (w) {
        return { id: String(w.id), label: String(w.label || w.id), creator: String(w.creator || ""), group: String(w.group || "community"),
          groupLabel: String(w.groupLabel || "Community"), src: String(w.src), thumb: String(w.thumb || w.src), media: true, nsfw: true, community: true };
      });
    }
    function communityGroups() {
      const seen = {}, out = [];
      community().forEach(function (w) { if (!seen[w.group]) { seen[w.group] = true; out.push([w.group, w.groupLabel]); } });
      return out;
    }
    function allMedia() { return MEDIA.concat(community()); }

    const state = {
      mounted: false,
      trayEl: null,        /* the tray element of the current home render; a new one = a fresh home */
      entries: [],         /* base + legacy + registered: {id, kind, icon, label, url, cost, el|open, ...} */
      registered: [],      /* HCE.register() entries */
      back: null,          /* the base Back link */
      current: null,       /* the entry the centre pane shows, null = nothing */
      hist: [],            /* the browser's history: "home" or a site id, oldest first */
      histPos: -1,         /* where in it we are; back and forward walk this without pushing */
      histNav: false,      /* set while back/forward launches, so the launch does not push */
      view: "desktop",     /* desktop | browser | program */
      lastMsg: "",
      scheduled: false,
      startOpen: false,
      dlgOpen: false,
      booting: false,
      lastActivity: 0,
      mediaPack: null,     /* null = not probed, true/false = the -Media companion is installed */
      tubePack: null,      /* same for the AphTube clips (companion 0.5.0+) */
      saidResult: "",     /* the last minigame result passage she commented on */
      skinTookSide: false, /* a skin absorbed the right pane's control, so no side panel */
      dlgObs: null,        /* watches base <dialog> open/close (Contacts) */
      idleTimer: null,
      shuffleTimer: null,  /* the wallpaper slideshow, alive only while the desktop is */
      shuffleBag: [],      /* ids not yet shown this round, so a round never repeats */
      bubbleTimer: null,
      typeTimer: null,
    };
    const APH_SPRITE = "img/scenes/story/the maid on the shore/18 aphrodite smile.jpg"; /* the portrait Athena picked from the mockups */
    const IDLE_MIN_MS = 90000, IDLE_JITTER_MS = 90000;

    /* ---------------- Harlowe access ---------------- */
    function getH() {
      const H = window.XLowe || window.Harlowe;
      if (!H || typeof H.variable !== "function") { return null; }
      return H;
    }
    function readVar(name, fallback) {
      try {
        const H = getH();
        if (!H) { return fallback; }
        const v = H.variable(name);
        return v == null ? fallback : v;
      } catch (e) { return fallback; }
    }
    function isOpen() { return readVar("$hce_open", false) === true; }
    function execute(src) {
      try {
        const H = getH();
        if (H && typeof H.execute === "function") { return H.execute(src); }
      } catch (e) { try { console.error("HCE execute failed", src, e); } catch (e2) {} }
      return null;
    }

    /* ---------------- display settings ---------------- */
    function display() {
      const m = readVar("$hce_display", null);
      return (m && typeof m.get === "function") ? m : null;
    }
    function dget(key, fallback) {
      const m = display();
      if (!m || !m.has(key)) { return fallback; }
      const v = m.get(key);
      return v == null ? fallback : v;
    }
    function dset(key, value) {
      const m = display();
      if (!m) { return; }
      m.set(key, value);
      mirror();
    }
    function customTokens() {
      const c = dget("custom", null);
      const out = {};
      ["ground", "ink", "trim", "glow", "link"].forEach(function (k) {
        out[k] = (c && typeof c.get === "function" && c.get(k)) || THEMES.aphrodite[k];
      });
      return out;
    }
    function setCustomToken(k, hex) {
      const m = display();
      if (!m) { return; }
      let c = m.get("custom");
      if (!c || typeof c.set !== "function") { c = new Map(); m.set("custom", c); }
      c.set(k, hex);
      mirror();
    }
    function tokens() {
      const t = dget("theme", "aphrodite");
      return t === "custom" ? customTokens() : (THEMES[t] || THEMES.aphrodite);
    }
    let lastMirror = "";
    function mirror() {
      try {
        const m = display();
        if (!m) { return; }
        const c = customTokens();
        const json = JSON.stringify({
          style: m.get("style"), theme: m.get("theme"), custom: c, scan: m.get("scan"),
          look_bars: m.get("look bars"), look_glass: m.get("look glass"),
          wallpaper: m.get("wallpaper"), custom_url: m.get("custom url"),
          assistant: m.get("assistant"), boot: m.get("boot"),
          shuffle: m.get("shuffle"), shuffle_secs: m.get("shuffle secs"), shuffle_set: m.get("shuffle set"),
          zoom: m.get("zoom"),
        });
        if (json !== lastMirror) { lastMirror = json; localStorage.setItem(LS_DISPLAY, json); }
      } catch (e) {}
    }
    /* A fresh save's datamap is seeded ONCE from the device copy, so a new game keeps the desktop
       the player already set up on this machine. */
    function seedFromDevice() {
      const m = display();
      if (!m || m.get("seeded") === true) { return; }
      try {
        const raw = localStorage.getItem(LS_DISPLAY);
        if (raw) {
          const d = JSON.parse(raw);
          if (d.style) { m.set("style", String(d.style)); }
          if (d.theme) { m.set("theme", String(d.theme)); }
          if (typeof d.scan === "boolean") { m.set("scan", d.scan); }
          if (d.look_bars) { m.set("look bars", String(d.look_bars)); }
          if (d.look_glass) { m.set("look glass", String(d.look_glass)); }
          if (d.wallpaper) { m.set("wallpaper", String(d.wallpaper)); }
          if (typeof d.custom_url === "string") { m.set("custom url", d.custom_url); }
          if (typeof d.zoom === "number") { m.set("zoom", d.zoom); }
          if (typeof d.assistant === "boolean") { m.set("assistant", d.assistant); }
          if (typeof d.boot === "boolean") { m.set("boot", d.boot); }
          if (typeof d.shuffle === "boolean") { m.set("shuffle", d.shuffle); }
          if (typeof d.shuffle_secs === "number") { m.set("shuffle secs", d.shuffle_secs); }
          if (Array.isArray(d.shuffle_set)) { m.set("shuffle set", d.shuffle_set.map(String)); }
          if (d.custom && typeof d.custom === "object") {
            Object.keys(d.custom).forEach(function (k) { if (/^#[0-9a-f]{6}$/i.test(String(d.custom[k]))) { setCustomToken(k, d.custom[k]); } });
          }
        }
      } catch (e) {}
      m.set("seeded", true);
      mirror();
    }

    /* ---------------- style ---------------- */
    function injectStyle() {
      if (document.getElementById("hce-style")) { return; }
      const s = document.createElement("style");
      s.id = "hce-style";
      s.textContent = CSS;
      document.head.appendChild(s);
    }

    const CSS = `
html.hce-open{--hce-top:0px;--hce-bottom:38px;--hce-ground:#12081f;--hce-ink:#f6ecff;--hce-trim:#e9c46a;--hce-glow:#ff4fd8;--hce-link:#5ee7ff;
  --hce-trim-deep:color-mix(in srgb,var(--hce-trim) 70%,#000);--hce-glass:color-mix(in srgb,var(--hce-ground) 60%,transparent);
  --hce-glass-solid:color-mix(in srgb,var(--hce-ground) 94%,#fff);--hce-muted:color-mix(in srgb,var(--hce-ink) 60%,transparent);
  --hce-bar-a:color-mix(in srgb,var(--hce-glow) 30%,var(--hce-ground));--hce-bar-b:color-mix(in srgb,var(--hce-glow) 55%,var(--hce-ground))}
html.hce-open.hce-view-browser{--hce-top:94px}
html.hce-open.hce-view-program{--hce-top:30px}
/* --- the base layout while the desktop is open --- */
html.hce-open tw-hook[name="status"]{display:none!important}
/* viewport units, but zoom-aware: root zoom leaves vh/vw at the unzoomed viewport, so every HCE
   size that used 100vh/100vw goes through these; applyZoom() overrides them in px while zoomed */
:root{--hce-vh:100vh;--hce-vw:100vw}
html.hce-open tw-story,html.hce-open tw-passage,html.hce-open #default-layout{background:transparent!important}
html.hce-open #default-layout{margin:0!important;padding:var(--hce-top) 0 var(--hce-bottom) 0!important;box-sizing:border-box}
html.hce-open tw-passage{padding:0!important}
html.hce-open #scrollable-content.center_screen{width:100%!important;max-width:none!important;float:none!important;padding:0 10px!important;background:color-mix(in srgb,var(--hce-ground) 70%,#000);color:var(--hce-ink)}
/* the whole column fills the window while AphOS is open, whatever base's passage width is for
   the monitor; each app then lays itself out across it */
html.hce-open tw-passage,html.hce-open #default-layout{width:100%!important;max-width:none!important;min-width:0!important;left:0!important;right:0!important;top:0!important;margin:0!important;transform:none!important}
html.hce-open tw-story{justify-content:stretch!important;padding:0!important}
html.hce-open.hce-view-desktop #scrollable-content.center_screen{visibility:hidden}
/* base's passage glow outlines the centre column over the wallpaper on a wide window */
html.hce-open tw-passage{box-shadow:none!important}
html.hce-open .top_right{display:none!important}
html.hce-open.hce-side .top_right{display:block!important;position:fixed;right:0;top:var(--hce-top);width:26%;height:calc(100% - var(--hce-top) - var(--hce-bottom));z-index:${Z + 1};padding:10px!important;box-sizing:border-box;overflow:auto;background:var(--hce-glass);backdrop-filter:blur(10px);border-left:1px solid var(--hce-trim-deep);float:none!important}
html.hce-open #hce-tray{display:none!important}
/* Sites fill the page area edge to edge. Foam's terminal is capped by base to a 16:9 card of at most
   42rem with a passage Back button under it, which reads as a passage inside a window; here it
   takes the whole page and our chrome's Home/Back stand in for its Back (both run (cs:"use computer")). */
html.hce-open.hce-view-browser #scrollable-content.center_screen{padding:0!important}
/* a skinned page fills the pane, so when the right pane is up as a side panel it must not run under it */
html.hce-open.hce-side.hce-view-browser #scrollable-content.center_screen[data-hce-site],html.hce-open.hce-side.hce-view-program #scrollable-content.center_screen[data-hce-app]{padding-right:26%!important;box-sizing:border-box}
html.hce-open .xcl-fin-root{margin:0!important;max-width:none!important}
html.hce-open .xcl-fin-mode-computer .xcl-fin-shell{aspect-ratio:auto!important;max-height:none!important;min-height:0!important;height:calc(var(--hce-vh) - var(--hce-top) - var(--hce-bottom))!important;border-radius:0!important;border-width:0!important;box-shadow:none!important}
html.hce-open .xcl-foam-terminal-host ~ .options{display:none!important}
/* --- the frame --- */
#hce-desk{position:fixed;inset:0;z-index:-1;pointer-events:none}
#hce-desk *{box-sizing:border-box}
#hce-wall{position:absolute;inset:0;background:var(--hce-ground) center/cover no-repeat}
#hce-wall .hce-wallfade{position:absolute;inset:0;background:center/cover no-repeat;opacity:0;transition:opacity .8s ease}
#hce-wall .hce-wallfade.in{opacity:1}
#hce-wall::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.4))}
#hce-scan{position:fixed;inset:0;z-index:${Z + 6};pointer-events:none;display:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0 1px,transparent 1px 3px);mix-blend-mode:multiply}
#hce-scan::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 62%,rgba(0,0,0,.35))}
html.hce-scan #hce-scan{display:block}
.hce-ui{color:var(--hce-ink);font:13px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.hce-ui *{box-sizing:border-box}
/* icons */
#hce-icons{position:fixed;left:18px;top:18px;z-index:${Z};display:none;grid-auto-flow:column;grid-template-rows:repeat(auto-fill,92px);gap:10px 14px;height:calc(100% - var(--hce-bottom) - 36px);width:auto;grid-auto-columns:82px}
html.hce-view-desktop #hce-icons{display:grid}
#hce-icons .ico{display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center;font-size:11px;text-shadow:0 1px 3px #000;cursor:pointer;user-select:none;padding:6px 2px;border-radius:6px;width:82px}
#hce-icons .ico:hover{background:color-mix(in srgb,var(--hce-glow) 25%,transparent)}
#hce-icons .ico i{width:42px;height:42px;border-radius:10px;display:grid;place-items:center;font-style:normal;font-size:22px;background:var(--hce-glass);border:1px solid var(--hce-trim);box-shadow:0 0 14px color-mix(in srgb,var(--hce-glow) 40%,transparent);backdrop-filter:blur(6px)}
#hce-icons .ico.dead{opacity:.4}
#hce-icons .ico small{color:var(--hce-muted);font-size:10px}
#hce-icons .ico .badge{position:absolute;top:-4px;right:8px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#ff3b5c;color:#fff;font-size:11px;font-weight:800;display:grid;place-items:center;box-shadow:0 0 8px rgba(255,59,92,.7)}
#hce-icons .ico{position:relative}
.hce-icoimg{width:1.15em;height:1.15em;vertical-align:-0.2em;object-fit:contain}
#hce-icons .ico i .hce-icoimg{width:32px;height:32px;vertical-align:0}
#hce-portal .tile i .hce-icoimg{width:28px;height:28px;vertical-align:0}
#hce-start .badge{margin-left:auto;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#ff3b5c;color:#fff;font-size:11px;font-weight:800;display:grid;place-items:center}
/* window chrome */
#hce-win{position:fixed;left:0;right:0;top:0;height:var(--hce-top);z-index:${Z};display:none;flex-direction:column;background:var(--hce-glass);backdrop-filter:blur(10px);border-bottom:1px solid var(--hce-trim-deep)}
html.hce-view-browser #hce-win,html.hce-view-program #hce-win{display:flex}
#hce-win .tbar{display:flex;align-items:center;gap:8px;height:30px;padding:0 10px;flex:none;font-weight:800;letter-spacing:.06em;text-transform:uppercase;font-size:11.5px}
#hce-win .tbar .t{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#hce-win .tbar .wb{display:flex;gap:5px}
#hce-win .tbar .wb b{width:16px;height:16px;display:grid;place-items:center;font-size:10px;font-weight:800;cursor:pointer}
#hce-win .tbar .wb b.off{opacity:.35;cursor:default}
#hce-win .nav{display:flex;align-items:center;gap:7px;height:34px;padding:0 8px;flex:none}
html.hce-view-program #hce-win .nav,html.hce-view-program #hce-win .bm{display:none}
#hce-win .nb{width:24px;height:24px;display:grid;place-items:center;cursor:pointer;font-size:12px;user-select:none}
#hce-win .nb.off{opacity:.4;cursor:default}
#hce-win .addr{flex:1;height:24px;display:flex;align-items:center;gap:6px;padding:0 8px;font-family:ui-monospace,Consolas,monospace;font-size:12px;color:var(--hce-link);white-space:nowrap;position:relative}
#hce-win .addr input{flex:1;min-width:0;height:22px;background:transparent;border:0;outline:none;padding:0;margin:0;font:inherit;color:inherit;box-shadow:none;text-shadow:none;border-radius:0}
#hce-win .addr input::selection{background:var(--hce-link);color:var(--hce-ground)}
#hce-win .addr input::placeholder{color:var(--hce-link);opacity:.5}
#hce-urlsug{display:none;position:absolute;left:-1px;top:26px;min-width:360px;max-width:min(620px,calc(var(--hce-vw) - 120px));z-index:2;max-height:320px;overflow:auto;background:var(--hce-ground);border:1px solid var(--hce-trim-deep);box-shadow:0 12px 30px rgba(0,0,0,.5);font-family:system-ui,"Segoe UI",sans-serif;font-size:12.5px;text-align:left;white-space:normal}
#hce-urlsug.open{display:block}
#hce-urlsug .s{display:flex;align-items:center;gap:10px;padding:7px 10px;cursor:pointer;color:var(--hce-ink);border-bottom:1px solid color-mix(in srgb,var(--hce-trim) 15%,transparent)}
#hce-urlsug .s:last-child{border-bottom:0}
#hce-urlsug .s.on,#hce-urlsug .s:hover{background:color-mix(in srgb,var(--hce-link) 22%,var(--hce-ground))}
#hce-urlsug .s .i{width:18px;text-align:center;flex:none;font-size:13px}
#hce-urlsug .s .i img{width:16px;height:16px;object-fit:contain;vertical-align:middle;border:0!important;box-shadow:none!important;margin:0!important;border-radius:0!important}
#hce-urlsug .s b{font-weight:700;flex:none}
#hce-urlsug .s .u{font-family:ui-monospace,Consolas,monospace;font-size:11.5px;color:var(--hce-link);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#hce-urlsug .s small{color:var(--hce-trim);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;flex:none}
#hce-urlsug .none{padding:8px 10px;color:var(--hce-trim);font-style:italic}
#hce-win .bm{display:flex;gap:4px;align-items:center;height:28px;padding:0 8px;font-size:11.5px;flex:none}
#hce-win .bm .b{padding:3px 8px;border-radius:3px;cursor:pointer;white-space:nowrap;user-select:none;position:relative}
#hce-win .bm .b:hover{background:color-mix(in srgb,var(--hce-glow) 25%,transparent)}
#hce-win .bm .b.on{background:color-mix(in srgb,var(--hce-glow) 35%,transparent)}
#hce-win .bm .b.dead{opacity:.35}
#hce-win .bm .lbl{color:var(--hce-muted);margin-right:4px;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase}
#hce-win .bm .fold::after{content:" ▾";opacity:.6}
#hce-win .bm .fold .dd{display:none;position:absolute;left:0;top:100%;min-width:180px;background:var(--hce-glass-solid);border:1px solid var(--hce-trim-deep);padding:4px 0;z-index:2;box-shadow:0 10px 30px rgba(0,0,0,.5)}
#hce-win .bm .fold.open .dd{display:block}
#hce-win .bm .fold .dd .b{display:block;border-radius:0;padding:6px 12px}
/* portal (browser home) */
#hce-portal{position:fixed;left:0;right:0;top:var(--hce-top);bottom:var(--hce-bottom);z-index:${Z - 1};display:none;overflow:auto;padding:36px 8% 24px;background:color-mix(in srgb,var(--hce-ground) 70%,#000)}
html.hce-view-browser.hce-portal #hce-portal{display:block}
#hce-portal .brand{text-align:center;font-size:44px;font-weight:800;letter-spacing:.22em;color:var(--hce-trim);text-shadow:0 0 24px color-mix(in srgb,var(--hce-glow) 60%,transparent)}
#hce-portal .tag{text-align:center;color:var(--hce-muted);margin:2px 0 22px;font-style:italic}
#hce-portal .search{display:flex;gap:8px;max-width:640px;margin:0 auto 26px}
#hce-portal .search input{flex:1;height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--hce-trim-deep);background:color-mix(in srgb,var(--hce-ground) 80%,#000);color:var(--hce-ink);font:inherit}
#hce-portal .search span{height:36px;padding:0 16px;display:grid;place-items:center;border-radius:999px;background:var(--hce-trim);color:#1a0d00;font-weight:800;cursor:default}
#hce-portal h3{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--hce-trim);margin:18px 0 8px}
#hce-portal .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
#hce-portal .tile{display:flex;align-items:center;gap:10px;padding:12px;border:1px solid var(--hce-trim-deep);background:var(--hce-glass);cursor:pointer;user-select:none}
#hce-portal .tile:hover{background:color-mix(in srgb,var(--hce-glow) 25%,var(--hce-glass))}
#hce-portal .tile i{font-style:normal;font-size:22px}
#hce-portal .tile small{display:block;color:var(--hce-link);font-family:ui-monospace,Consolas,monospace;font-size:10.5px}
#hce-portal .tile.dead{opacity:.4}
#hce-portal .strip{margin-top:26px;color:var(--hce-muted);font-size:12px;text-align:center}
/* start menu */
#hce-start{position:fixed;left:0;bottom:var(--hce-bottom);width:250px;z-index:${Z + 2};display:none;background:var(--hce-glass-solid);backdrop-filter:blur(12px);border:1px solid var(--hce-trim-deep);border-bottom:none;box-shadow:0 0 30px color-mix(in srgb,var(--hce-glow) 30%,transparent)}
#hce-start.open{display:flex}
#hce-start .band{width:26px;flex:none;writing-mode:vertical-rl;transform:rotate(180deg);font-weight:800;letter-spacing:.2em;font-size:13px;padding:8px 0;display:grid;place-items:center;color:var(--hce-trim);border-right:1px solid var(--hce-trim-deep)}
#hce-start ul{list-style:none;margin:0;padding:6px 0;flex:1;font-size:12.5px;max-height:calc(var(--hce-vh) * 0.7);overflow:auto}
#hce-start li{padding:6px 10px;display:flex;gap:8px;align-items:center;cursor:pointer;user-select:none}
#hce-start li:hover{background:color-mix(in srgb,var(--hce-glow) 28%,transparent)}
#hce-start li.hdr{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--hce-trim);padding:8px 10px 2px;cursor:default}
#hce-start li.hdr:hover{background:transparent}
#hce-start li.sep{padding:0;height:1px;margin:4px 8px;background:color-mix(in srgb,var(--hce-trim) 30%,transparent);cursor:default}
#hce-start li.dead{opacity:.35}
#hce-start li small{margin-left:auto;color:var(--hce-muted);font-size:10px}
/* taskbar */
#hce-task{position:fixed;left:0;right:0;bottom:0;height:var(--hce-bottom);z-index:${Z + 1};display:flex;align-items:center;gap:6px;padding:0 6px}
#hce-task .sbtn{display:flex;align-items:center;gap:6px;padding:0 12px;height:26px;font-weight:800;letter-spacing:.1em;font-size:12px;cursor:pointer;user-select:none}
#hce-task .tsk{height:26px;padding:0 10px;display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;user-select:none}
#hce-task .tsk.on{outline:1px solid var(--hce-trim)}
#hce-task .tray{margin-left:auto;display:flex;align-items:center;gap:12px;height:26px;padding:0 10px;font-family:ui-monospace,Consolas,monospace;font-size:12px}
#hce-task .tray .m{color:var(--hce-trim)}
/* toast */
#hce-toast{position:fixed;right:18px;bottom:calc(var(--hce-bottom) + 12px);z-index:${Z + 4};max-width:360px;padding:10px 14px;background:var(--hce-glass-solid);border:1px solid var(--hce-trim);color:var(--hce-ink);font-style:italic;box-shadow:0 0 18px color-mix(in srgb,var(--hce-glow) 40%,transparent);display:none}
#hce-toast.show{display:block}
#hce-page .hce-home{padding:18px 24px}
/* display properties dialog */
#hce-dlg{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(760px,calc(var(--hce-vw) * 0.92));max-height:calc(var(--hce-vh) - var(--hce-bottom) - 24px);z-index:${Z + 3};display:none;flex-direction:column;background:var(--hce-glass-solid);border:1px solid var(--hce-trim);box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 30px color-mix(in srgb,var(--hce-glow) 30%,transparent)}
#hce-dlg.open{display:flex}
#hce-dlg .tbar{display:flex;align-items:center;gap:8px;height:30px;padding:0 10px;flex:none;font-weight:800;letter-spacing:.06em;text-transform:uppercase;font-size:11.5px}
#hce-dlg .tbar .t{flex:1}
#hce-dlg .tbar b{cursor:pointer}
#hce-dlg .body{padding:14px 16px;overflow:auto}
#hce-dlg h3{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--hce-trim);margin:14px 0 8px}
#hce-dlg h3:first-child{margin-top:0}
#hce-dlg .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#hce-dlg .row .hint{color:var(--hce-muted);font-size:11px;font-style:italic;margin-left:4px}
#hce-dlg .opt{padding:7px 12px;border:1px solid var(--hce-trim-deep);cursor:pointer;user-select:none;background:var(--hce-glass)}
#hce-dlg .opt.on{border-color:var(--hce-trim);background:color-mix(in srgb,var(--hce-glow) 25%,transparent)}
#hce-dlg .sw{display:flex;align-items:center;gap:7px}
#hce-dlg .sw i{width:16px;height:16px;border-radius:50%;border:1px solid rgba(255,255,255,.4)}
#hce-dlg .picker{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:8px}
#hce-dlg .picker label{display:flex;flex-direction:column;gap:4px;font-size:11px;color:var(--hce-muted)}
#hce-dlg .picker input[type=color]{width:100%;height:30px;border:1px solid var(--hce-trim-deep);background:transparent;padding:0;cursor:pointer}
#hce-dlg .walls{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px}
#hce-dlg .wall{aspect-ratio:16/9;border:2px solid transparent;background:#000 center/cover;cursor:pointer;position:relative;font-size:10px}
#hce-dlg .wall span{position:absolute;left:0;right:0;bottom:0;padding:3px 6px;background:rgba(0,0,0,.6)}
#hce-dlg .wall.on{border-color:var(--hce-trim)}
#hce-dlg .wall .tick{position:absolute;top:4px;right:4px;width:20px;height:20px;border-radius:5px;border:1px solid rgba(255,255,255,.7);background:rgba(0,0,0,.55);display:grid;place-items:center;font-size:12px;font-weight:800;color:#fff;cursor:pointer}
#hce-dlg .wall .tick.on{background:var(--hce-trim);color:#000;border-color:var(--hce-trim)}
#hce-dlg .groupbar{display:flex;gap:6px;align-items:center;margin:-6px 0 8px;font-size:11px;color:var(--hce-muted)}
#hce-dlg .groupbar .opt{padding:2px 8px;font-size:11px}
#hce-dlg .slideshow{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center}
#hce-dlg .slideshow input[type=number]{width:70px;padding:5px 6px;border:1px solid var(--hce-trim-deep);background:var(--hce-glass);color:var(--hce-ink);font:inherit}
#hce-dlg .custom{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}
#hce-dlg .custom input[type=text]{flex:1;min-width:220px;height:28px;padding:0 8px;border:1px solid var(--hce-trim-deep);background:color-mix(in srgb,var(--hce-ground) 80%,#000);color:var(--hce-ink);font:inherit}
#hce-dlg .custom input[type=file]{font-size:11px;color:var(--hce-muted)}
#hce-dlg .note{color:var(--hce-muted);font-size:11px;margin-top:6px}
#hce-dlg label.chk{display:flex;gap:8px;align-items:center;cursor:pointer}
/* boot / shutdown */
#hce-boot{position:fixed;inset:0;z-index:${Z + 5};display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:radial-gradient(ellipse at 30% 20%,#4a1a7a 0%,#1f0b38 45%,#0d0716 100%);cursor:pointer;opacity:1;transition:opacity .45s ease}
#hce-boot.show{display:flex}
#hce-boot.fade{opacity:0}
#hce-boot .word{font-size:64px;font-weight:800;letter-spacing:.28em;color:var(--hce-trim);text-shadow:0 0 30px color-mix(in srgb,var(--hce-glow) 70%,transparent)}
#hce-boot .sub{color:var(--hce-muted);font-family:ui-monospace,Consolas,monospace;font-size:12px;letter-spacing:.1em}
#hce-boot .bar{width:280px;height:8px;border:1px solid var(--hce-trim-deep);background:rgba(0,0,0,.5);overflow:hidden}
#hce-boot .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--hce-glow),var(--hce-link))}
#hce-boot.show .bar i{animation:hce-load 1.5s linear forwards}
@keyframes hce-load{from{width:0}to{width:100%}}
#hce-boot .hint{position:absolute;bottom:26px;color:var(--hce-muted);font-size:11px;letter-spacing:.12em;text-transform:uppercase}
#hce-boot.off .bar,#hce-boot.off .hint{display:none}
/* Aphrodite */
#hce-aph{position:fixed;right:18px;bottom:calc(var(--hce-bottom) + 14px);z-index:${Z + 4};display:none;flex-direction:column;align-items:flex-end;gap:8px;width:280px;pointer-events:none}
html.hce-aph #hce-aph{display:flex}
#hce-aph .bub{background:var(--hce-glass-solid);border:1px solid var(--hce-trim);color:var(--hce-ink);font-size:12.5px;line-height:1.4;padding:9px 12px;border-radius:12px 12px 2px 12px;font-style:italic;box-shadow:0 0 18px color-mix(in srgb,var(--hce-glow) 40%,transparent);max-width:280px;opacity:0;transform:translateY(6px);transition:opacity .25s ease,transform .25s ease;pointer-events:none}
#hce-aph .bub.show{opacity:1;transform:none}
#hce-aph .holo{width:92px;height:92px;border-radius:50%;background:url("${APH_SPRITE.replace(/"/g, "%22")}") center 18%/cover no-repeat;position:relative;cursor:pointer;pointer-events:auto;
  box-shadow:0 0 0 1px color-mix(in srgb,var(--hce-trim) 70%,transparent),0 0 26px color-mix(in srgb,var(--hce-glow) 75%,transparent),0 0 60px color-mix(in srgb,var(--hce-link) 30%,transparent);filter:saturate(1.15) contrast(1.05)}
#hce-aph .holo::after{content:"";position:absolute;inset:0;border-radius:50%;background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--hce-link) 22%,transparent) 0 1px,transparent 1px 3px),linear-gradient(180deg,color-mix(in srgb,var(--hce-glow) 25%,transparent),color-mix(in srgb,var(--hce-link) 25%,transparent));mix-blend-mode:screen}
@media (prefers-reduced-motion:no-preference){#hce-aph .holo{animation:hce-hover 4s ease-in-out infinite}@keyframes hce-hover{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}}
/* ============ STYLE: retro bars ============ */
.hce-style-bars #hce-win .tbar,.hce-style-bars #hce-dlg .tbar{background:linear-gradient(90deg,var(--hce-bar-a),var(--hce-bar-b));border-bottom:2px solid var(--hce-trim-deep);color:var(--hce-trim);box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}
.hce-style-bars #hce-win .tbar .wb b,.hce-style-bars #hce-dlg .tbar b{background:linear-gradient(color-mix(in srgb,var(--hce-glow) 25%,var(--hce-ground)),var(--hce-ground));border:1px solid var(--hce-trim-deep);color:var(--hce-trim);box-shadow:inset 1px 1px 0 rgba(255,255,255,.35),inset -1px -1px 0 rgba(0,0,0,.5);width:16px;height:16px;display:grid;place-items:center}
.hce-style-bars #hce-win .nav{background:color-mix(in srgb,var(--hce-ground) 60%,transparent);border-bottom:1px solid color-mix(in srgb,var(--hce-trim) 25%,transparent)}
.hce-style-bars #hce-win .nb{border-radius:4px;background:linear-gradient(color-mix(in srgb,var(--hce-glow) 20%,var(--hce-ground)),var(--hce-ground));border:1px solid var(--hce-trim-deep);color:var(--hce-trim);box-shadow:inset 1px 1px 0 rgba(255,255,255,.3),inset -1px -1px 0 rgba(0,0,0,.5)}
.hce-style-bars #hce-win .addr{background:color-mix(in srgb,var(--hce-ground) 85%,#000);border:1px solid var(--hce-trim-deep);border-radius:4px;box-shadow:inset 1px 1px 0 rgba(0,0,0,.7)}
.hce-style-bars #hce-win .bm{background:color-mix(in srgb,var(--hce-ground) 45%,transparent);border-bottom:1px solid color-mix(in srgb,var(--hce-trim) 25%,transparent)}
.hce-style-bars #hce-task{background:linear-gradient(180deg,color-mix(in srgb,var(--hce-glow) 22%,var(--hce-ground)),color-mix(in srgb,var(--hce-ground) 80%,#000));border-top:2px solid var(--hce-trim-deep);box-shadow:inset 0 1px 0 rgba(255,255,255,.2)}
.hce-style-bars #hce-task .sbtn{background:linear-gradient(color-mix(in srgb,var(--hce-glow) 40%,var(--hce-ground)),var(--hce-ground));border:1px solid var(--hce-trim);color:var(--hce-trim);box-shadow:inset 1px 1px 0 rgba(255,255,255,.35),inset -1px -1px 0 rgba(0,0,0,.6),0 0 12px color-mix(in srgb,var(--hce-glow) 35%,transparent)}
.hce-style-bars #hce-task .tsk{background:rgba(255,255,255,.06);border:1px solid color-mix(in srgb,var(--hce-trim) 45%,transparent);box-shadow:inset 1px 1px 0 rgba(0,0,0,.5),inset -1px -1px 0 rgba(255,255,255,.12)}
.hce-style-bars #hce-task .tray{border-left:1px solid color-mix(in srgb,var(--hce-trim) 35%,transparent);box-shadow:inset 1px 0 0 rgba(0,0,0,.5)}
.hce-style-bars #hce-start .band{background:linear-gradient(180deg,var(--hce-bar-b),var(--hce-bar-a))}
/* ============ STYLE: holographic glass ============ */
.hce-style-glass #hce-win{background:color-mix(in srgb,var(--hce-ground) 45%,transparent);backdrop-filter:blur(16px) saturate(1.3);border-bottom:1px solid rgba(255,255,255,.18);box-shadow:0 0 40px color-mix(in srgb,var(--hce-glow) 30%,transparent)}
.hce-style-glass #hce-win .tbar,.hce-style-glass #hce-dlg .tbar{background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,0));color:var(--hce-ink);text-transform:none;letter-spacing:.02em;font-weight:600;font-size:13px}
.hce-style-glass #hce-win .tbar .wb b,.hce-style-glass #hce-dlg .tbar b{border-radius:50%;width:12px;height:12px;font-size:0;background:var(--hce-trim);box-shadow:0 0 8px var(--hce-trim)}
.hce-style-glass #hce-win .tbar .wb b:nth-child(2){background:var(--hce-link);box-shadow:0 0 8px var(--hce-link)}
.hce-style-glass #hce-win .tbar .wb b:nth-child(3){background:var(--hce-glow);box-shadow:0 0 8px var(--hce-glow)}
.hce-style-glass #hce-win .nb{border-radius:50%;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:var(--hce-ink)}
.hce-style-glass #hce-win .addr{background:rgba(0,0,0,.35);border:1px solid color-mix(in srgb,var(--hce-link) 35%,transparent);border-radius:999px;box-shadow:0 0 12px color-mix(in srgb,var(--hce-link) 20%,transparent) inset}
.hce-style-glass #hce-win .bm .b{border-radius:999px;color:var(--hce-muted);border:1px solid transparent}
.hce-style-glass #hce-win .bm .b.on{color:var(--hce-ink);border-color:color-mix(in srgb,var(--hce-trim) 50%,transparent);background:color-mix(in srgb,var(--hce-trim) 12%,transparent)}
.hce-style-glass #hce-task{left:10px;right:10px;bottom:8px;height:40px;border-radius:999px;background:color-mix(in srgb,var(--hce-ground) 55%,transparent);backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.2);box-shadow:0 0 0 1px color-mix(in srgb,var(--hce-trim) 30%,transparent),0 0 30px color-mix(in srgb,var(--hce-glow) 30%,transparent);padding:0 8px}
.hce-style-glass #hce-task .sbtn{border-radius:999px;background:linear-gradient(90deg,color-mix(in srgb,var(--hce-glow) 50%,transparent),color-mix(in srgb,var(--hce-link) 35%,transparent));color:var(--hce-ink);height:28px;text-shadow:0 0 8px rgba(255,255,255,.5)}
.hce-style-glass #hce-task .tsk{border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14)}
.hce-style-glass #hce-start{left:8px;bottom:56px;border-radius:14px;background:color-mix(in srgb,var(--hce-ground) 70%,transparent);backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.22)}
.hce-style-glass #hce-start .band{background:linear-gradient(180deg,color-mix(in srgb,var(--hce-glow) 35%,transparent),color-mix(in srgb,var(--hce-link) 25%,transparent));color:var(--hce-ink);border-right:1px solid rgba(255,255,255,.15)}
.hce-style-glass #hce-start li:hover{border-radius:8px;margin:0 6px}
.hce-style-glass #hce-icons .ico i{border-radius:50%;border-color:rgba(255,255,255,.35)}
.hce-style-glass #hce-dlg{border-radius:14px;overflow:hidden}
.hce-style-glass #hce-dlg .tbar b{background:var(--hce-glow);box-shadow:0 0 8px var(--hce-glow);width:14px;height:14px}
.hce-style-glass #hce-toast{border-radius:12px}
/* --- app skins: base programs and legacy sites dressed as AphOS apps --- */
.hce-src-hidden{display:none!important}
.hce-btn{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border:1px solid var(--hce-trim-deep);background:color-mix(in srgb,var(--hce-glow) 22%,var(--hce-ground));color:var(--hce-ink);border-radius:4px;cursor:pointer;user-select:none;font-size:13px;font-weight:600;letter-spacing:.02em;font-family:system-ui,"Segoe UI",Roboto,sans-serif;text-shadow:none}
.hce-btn:hover{background:color-mix(in srgb,var(--hce-glow) 40%,var(--hce-ground));border-color:var(--hce-trim)}
.hce-btn.pri{background:var(--hce-trim);color:#1a0d00;border-color:var(--hce-trim)}
.hce-btn.pri:hover{filter:brightness(1.1)}
.hce-btn.dead{opacity:.4;cursor:default;pointer-events:none}
html.hce-open.hce-view-program #scrollable-content.center_screen{padding:0!important}
/* Media Player: file browser */
#scrollable-content[data-hce-app=media] #hce-page .hce-home{padding:0}
#scrollable-content[data-hce-app=media] #hce-page .hce-home>.options{margin:0;padding:0}
#scrollable-content[data-hce-app=media] tw-hook[name=screen]>.options{margin:0;padding:0}
#scrollable-content[data-hce-app=media] tw-hook[name=screen]>br{display:none}
.hce-fb{display:flex;flex-direction:column;text-align:left;line-height:1.35;min-height:calc(var(--hce-vh) - var(--hce-top) - var(--hce-bottom));background:color-mix(in srgb,var(--hce-ground) 85%,#000);color:var(--hce-ink);font-family:system-ui,"Segoe UI",Roboto,sans-serif;font-size:13px;text-shadow:none}
.hce-player ~ .options .hce-fb,.hce-fb.tb{min-height:0}
/* base paints .bar as a striped meter (top:50%, translateY(-50%), opacity .75): undo that here */
.hce-fb .bar{display:flex;align-items:center;gap:10px;height:38px;top:auto;transform:none;opacity:1;width:auto;border-radius:0;white-space:normal;text-align:left;padding:0 12px;border-bottom:1px solid var(--hce-trim-deep);background:var(--hce-glass);font-size:12px;flex:none}
.hce-fb .bar .crumb{flex:1;display:flex;align-items:center;gap:7px;font-family:ui-monospace,Consolas,monospace;color:var(--hce-link);white-space:nowrap;overflow:hidden}
.hce-fb .bar .crumb b{color:var(--hce-ink);font-weight:600}
.hce-fb .bar .crumb .sep{opacity:.5}
.hce-fb .bar .cnt{color:var(--hce-muted)}
.hce-fb .body{display:flex;flex:1;min-height:0}
.hce-fb .side{width:190px;flex:none;border-right:1px solid var(--hce-trim-deep);padding:10px 0;background:color-mix(in srgb,var(--hce-ground) 92%,#000)}
.hce-fb .side h4{margin:6px 14px 6px;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--hce-trim)}
.hce-fb .side .f{display:flex;align-items:center;gap:8px;padding:6px 14px;cursor:pointer;user-select:none}
.hce-fb .side .f:hover{background:color-mix(in srgb,var(--hce-glow) 20%,transparent)}
.hce-fb .side .f.on{background:color-mix(in srgb,var(--hce-glow) 32%,transparent)}
.hce-fb .side .f small{margin-left:auto;color:var(--hce-muted)}
.hce-fb .main{flex:1;overflow:auto;padding:14px 18px}
.hce-fb .main h3{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--hce-trim);margin:6px 0 10px;display:flex;align-items:center;gap:10px;font-family:inherit;text-shadow:none}
.hce-fb .main h3::after{content:"";flex:1;height:1px;background:var(--hce-trim-deep)}
.hce-fb .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-bottom:18px}
.hce-fb .it{display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 8px 12px;border:1px solid transparent;border-radius:6px;cursor:pointer;user-select:none;text-align:center}
.hce-fb .it:hover{background:color-mix(in srgb,var(--hce-glow) 18%,transparent);border-color:var(--hce-trim-deep)}
.hce-fb .it i{font-style:normal;font-size:42px;line-height:1;filter:drop-shadow(0 4px 10px rgba(0,0,0,.6))}
.hce-fb .it b{font-weight:600;font-size:12.5px;word-break:break-word;font-family:ui-monospace,Consolas,monospace}
.hce-fb .it small{color:var(--hce-muted);font-size:10.5px}
.hce-fb .list{display:flex;flex-direction:column}
.hce-fb .row{display:grid;grid-template-columns:34px 1fr 110px;align-items:center;gap:8px;padding:7px 10px;border-radius:4px;cursor:pointer;user-select:none;font-size:12.5px}
.hce-fb .row:hover{background:color-mix(in srgb,var(--hce-glow) 18%,transparent)}
.hce-fb .row.hd{cursor:default;color:var(--hce-muted);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;border-bottom:1px solid var(--hce-trim-deep);border-radius:0;margin-bottom:4px}
.hce-fb .row.hd:hover{background:transparent}
.hce-fb .row .nm b{display:block;font-weight:600}
.hce-fb .row .nm small{color:var(--hce-muted);font-family:ui-monospace,Consolas,monospace;font-size:10.5px}
.hce-fb .row>span:first-child{font-size:20px;text-align:center}
.hce-fb .row>span:nth-child(3){color:var(--hce-muted)}
.hce-fb .foot{display:flex;align-items:center;gap:10px;height:44px;padding:0 12px;border-top:1px solid var(--hce-trim-deep);background:var(--hce-glass);font-size:12px;color:var(--hce-muted);flex:none}
.hce-fb .foot .sp{flex:1}
.hce-fb.tb{flex-direction:row;align-items:center;gap:14px;padding:10px 14px;border-top:1px solid var(--hce-trim-deep);background:var(--hce-glass)}
.hce-fb.tb .st{flex:1;min-width:0}
.hce-fb.tb .st p{margin:0;color:var(--hce-trim);font-style:italic;font-size:12.5px}
.hce-fb.tb .btns{display:flex;gap:8px;flex:none}
/* Media Player: the clip, cropped out of its baked Windows chrome */
.hce-player{display:flex;flex-direction:column;background:#000;color:var(--hce-ink);font-family:system-ui,"Segoe UI",Roboto,sans-serif;text-shadow:none}
.hce-player .pt{display:flex;align-items:center;gap:10px;height:34px;padding:0 12px;background:var(--hce-glass);border-bottom:1px solid var(--hce-trim-deep);font-size:12.5px;flex:none}
.hce-player .pt b{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hce-player .pt small{color:var(--hce-muted);font-family:ui-monospace,Consolas,monospace;margin-left:auto;white-space:nowrap}
.hce-player .stage{display:flex;align-items:center;justify-content:center;background:#000;padding:10px 0}
.hce-player .view{position:relative;overflow:hidden;aspect-ratio:calc(var(--cw) / var(--ch));width:min(100%,calc((var(--hce-vh) - var(--hce-top) - var(--hce-bottom) - 184px) * var(--cw) / var(--ch)));background:#000;cursor:pointer;box-shadow:0 0 0 1px var(--hce-trim-deep),0 0 40px color-mix(in srgb,var(--hce-glow) 25%,transparent)}
.hce-player .view video{position:absolute!important;left:calc(-100% * var(--cx) / var(--cw));top:calc(-100% * var(--cy) / var(--ch));width:calc(100% * 960 / var(--cw))!important;height:auto!important;max-width:none!important;aspect-ratio:16/9!important;border:0!important;box-shadow:none!important;border-radius:0!important;margin:0!important;display:block}
.hce-player.mini .stage{justify-content:flex-start;padding:8px 12px}
.hce-player.mini .view{width:calc(220px * var(--cw) / var(--ch))}
.hce-player.mini .ctl{height:36px}
.hce-player .stage:fullscreen{padding:0;height:var(--hce-vh)}
.hce-player .stage:fullscreen .view{width:min(var(--hce-vw),calc(var(--hce-vh) * var(--cw) / var(--ch)))}
.hce-player .ctl{display:flex;align-items:center;gap:10px;height:44px;padding:0 12px;background:var(--hce-glass);border-top:1px solid var(--hce-trim-deep);flex:none}
.hce-player .ctl .pb{width:30px;height:30px;display:grid;place-items:center;cursor:pointer;border-radius:4px;font-size:14px;user-select:none}
.hce-player .ctl .pb:hover{background:color-mix(in srgb,var(--hce-glow) 30%,transparent)}
.hce-player .ctl input[type=range]{flex:1;accent-color:var(--hce-trim);margin:0}
.hce-player .ctl .tm{font-family:ui-monospace,Consolas,monospace;font-size:11.5px;color:var(--hce-link);min-width:90px;text-align:center}
/* Cock Roulette */
html.hce-open .code-window-no-overflow{border:0!important;border-radius:0!important;margin:0!important;background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,var(--hce-glow) 22%,transparent),transparent 60%),color-mix(in srgb,var(--hce-ground) 80%,#000)!important;min-height:calc(var(--hce-vh) - var(--hce-top) - var(--hce-bottom));box-sizing:border-box}
html.hce-open .code-window-no-overflow .refresh,html.hce-open .code-window-no-overflow .cligno{display:none}
#scrollable-content[data-hce-app=roulette] tw-hook[name=screen]>.options>span.shadow>span.highlight{display:none}
#scrollable-content[data-hce-app=roulette] tw-hook[name=screen]>.options:first-child{display:none}
#scrollable-content[data-hce-app=roulette] tw-hook[name=screen]>.code-window-no-overflow{height:calc(var(--hce-vh) - var(--hce-top) - var(--hce-bottom));min-height:0;overflow:auto}
html.hce-open .code-window-no-overflow.hce-lobby{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:40px calc(var(--hce-vw) * 0.06)!important;text-align:center}
html.hce-open .code-window-no-overflow.hce-lobby::before{content:"🎲 Cock Roulette";font-size:34px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--hce-trim);text-shadow:0 0 24px color-mix(in srgb,var(--hce-glow) 60%,transparent);font-family:system-ui,"Segoe UI",Roboto,sans-serif}
html.hce-open .code-window-no-overflow.hce-lobby>mark{background:transparent;color:var(--hce-ink);font-family:ui-monospace,Consolas,monospace;font-size:16px;padding:8px 18px;border:1px solid var(--hce-trim-deep);text-shadow:none}
html.hce-open .code-window-no-overflow.hce-lobby>br{display:none}
html.hce-open .code-window-no-overflow.hce-lobby>.options{margin:0;max-width:820px}
html.hce-open .code-window-no-overflow.hce-lobby>.options .chromatic{font-family:ui-monospace,Consolas,monospace;font-size:13px;letter-spacing:.14em;color:var(--hce-link)}
/* She-Q */
#scrollable-content[data-hce-app=sheq] #sheq-root{border:0!important;border-radius:0!important;box-shadow:none!important;min-height:calc(var(--hce-vh) - var(--hce-top) - var(--hce-bottom));box-sizing:border-box;padding:16px 20px!important;font-size:.85rem!important;background:radial-gradient(ellipse at 100% 0%,color-mix(in srgb,#ff69b4 28%,transparent),transparent 55%),radial-gradient(ellipse at 0% 100%,color-mix(in srgb,var(--hce-glow) 20%,transparent),transparent 55%),color-mix(in srgb,var(--hce-ground) 80%,#000)!important}
#scrollable-content[data-hce-app=sheq] #sheq-root mark{font-size:.85rem!important}
#scrollable-content[data-hce-app=sheq] .sheq-header{display:none!important}
#scrollable-content[data-hce-app=sheq] #sheq-root{grid-template-rows:minmax(0,1fr) auto!important}
#scrollable-content[data-hce-app=sheq] .sheq-center{min-height:calc(var(--hce-vh) * 0.6)}
/* NanoBots practice prompt */
.hce-nano{min-height:calc(var(--hce-vh) - var(--hce-top) - var(--hce-bottom));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:30px;box-sizing:border-box;background:radial-gradient(ellipse at 50% 30%,color-mix(in srgb,var(--hce-link) 16%,transparent),transparent 60%),color-mix(in srgb,var(--hce-ground) 85%,#000);font-family:ui-monospace,Consolas,monospace;color:var(--hce-ink);text-shadow:none;text-align:left}
.hce-nano .term{width:min(760px,100%);border:1px solid var(--hce-link);background:rgba(0,0,0,.55);box-shadow:0 0 30px color-mix(in srgb,var(--hce-link) 30%,transparent),inset 0 0 60px rgba(0,0,0,.6)}
.hce-nano .th{display:flex;align-items:center;gap:10px;padding:9px 14px;border-bottom:1px solid color-mix(in srgb,var(--hce-link) 50%,transparent);color:var(--hce-link);font-size:11.5px;letter-spacing:.18em;text-transform:uppercase}
.hce-nano .th .dot{width:8px;height:8px;border-radius:50%;background:var(--hce-glow);box-shadow:0 0 8px var(--hce-glow);animation:hce-blink 1.2s infinite}
@keyframes hce-blink{50%{opacity:.2}}
.hce-nano .log{padding:16px 18px;font-size:13.5px;line-height:1.6;color:color-mix(in srgb,var(--hce-link) 80%,#fff)}
.hce-nano .log p{margin:0 0 8px}
.hce-nano .log p::before{content:"> ";color:var(--hce-trim)}
.hce-nano .log p.warn{color:var(--hce-trim)}
.hce-nano .row{display:flex;align-items:center;gap:12px;padding:12px 18px;border-top:1px dashed color-mix(in srgb,var(--hce-link) 40%,transparent);font-size:12.5px}
.hce-nano .row .val{padding:4px 12px;border:1px solid var(--hce-link);cursor:pointer;user-select:none;min-width:40px;text-align:center}
.hce-nano .row .val:hover{background:color-mix(in srgb,var(--hce-link) 25%,transparent)}
.hce-nano .row .hint{color:var(--hce-muted);font-size:11px}
.hce-nano .btns{display:flex;gap:12px;padding:14px 18px;border-top:1px solid color-mix(in srgb,var(--hce-link) 50%,transparent)}
/* Contacts: the base Slambook dialog docked into the window instead of floating over the desktop */
html.hce-open dialog.xcl-sbo-modal{position:fixed!important;inset:var(--hce-top) 0 var(--hce-bottom) 0!important;width:auto!important;height:auto!important;max-width:none!important;max-height:none!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:color-mix(in srgb,var(--hce-ground) 85%,#000)!important;color:var(--hce-ink)!important}
html.hce-open dialog.xcl-sbo-modal::backdrop{background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
/* the dialog lives in the top layer, above #hce-scan, so it carries its own scanlines */
html.hce-open.hce-scan dialog.xcl-sbo-modal::after{content:"";position:absolute;inset:0;z-index:50;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0 1px,transparent 1px 3px),radial-gradient(ellipse at center,transparent 62%,rgba(0,0,0,.35));mix-blend-mode:multiply}
html.hce-open dialog.xcl-sbo-modal .xcl-sbo-header{background:var(--hce-glass)!important;border-bottom:1px solid var(--hce-trim-deep)!important;padding:.6rem 1rem!important}
html.hce-open dialog.xcl-sbo-modal .xcl-sbo-toolbar{background:color-mix(in srgb,var(--hce-ground) 92%,#000)!important;border-bottom:1px solid var(--hce-trim-deep)!important}
html.hce-open dialog.xcl-sbo-modal .xcl-sbo-kicker,html.hce-open dialog.xcl-sbo-modal .xcl-sbo-count,html.hce-open dialog.xcl-sbo-modal .xcl-sbo-person-role,html.hce-open dialog.xcl-sbo-modal .xcl-sbo-search-label{color:var(--hce-trim)!important}
html.hce-open dialog.xcl-sbo-modal .xcl-sbo-title{color:var(--hce-ink)!important;font-family:system-ui,"Segoe UI",Roboto,sans-serif!important;letter-spacing:.04em}
html.hce-open dialog.xcl-sbo-modal .xcl-sbo-close{background:transparent!important;border-color:var(--hce-trim-deep)!important;color:var(--hce-ink)!important;box-shadow:none!important}
html.hce-open dialog.xcl-sbo-modal .xcl-sbo-close:hover{background:color-mix(in srgb,var(--hce-glow) 40%,transparent)!important;border-color:var(--hce-trim)!important}
html.hce-open dialog.xcl-sbo-modal .xcl-sbo-person.is-active{background:color-mix(in srgb,var(--hce-glow) 30%,transparent)!important;border-color:var(--hce-trim)!important}
html.hce-open dialog.xcl-sbo-modal .xcl-sbo-search{background:color-mix(in srgb,var(--hce-ground) 80%,#000)!important;border-color:var(--hce-trim-deep)!important;color:var(--hce-ink)!important}
/* legacy sites: masthead and page background */
#scrollable-content[data-hce-site] .xcl-scroll-content{background:var(--hce-site-bg,transparent);min-height:calc(var(--hce-vh) - var(--hce-top) - var(--hce-bottom));box-sizing:border-box}
#scrollable-content[data-hce-site-plain] tw-hook[name=screen]{display:block;margin:0 auto;padding:0 18px 24px;box-sizing:border-box}
.hce-site-head{display:flex;align-items:baseline;gap:14px;padding:18px 0 14px;margin-bottom:16px;border-bottom:1px solid color-mix(in srgb,var(--hce-site-accent,var(--hce-trim)) 45%,transparent);font-family:system-ui,"Segoe UI",Roboto,sans-serif;text-shadow:none;color:var(--hce-ink)}
.hce-site-head .brand{display:flex;align-items:center;gap:10px;font-size:26px;font-weight:800;letter-spacing:.02em;color:var(--hce-site-accent,var(--hce-trim))}
.hce-site-head .brand i{font-style:normal;font-size:26px;filter:drop-shadow(0 0 10px color-mix(in srgb,var(--hce-site-accent,var(--hce-trim)) 60%,transparent))}
.hce-site-head .tag{color:var(--hce-muted);font-style:italic;font-size:13px}
.hce-site-head .url{margin-left:auto;font-family:ui-monospace,Consolas,monospace;font-size:11px;color:var(--hce-muted)}
#scrollable-content[data-hce-site=backpage] .bp-app{max-width:none}
/* Eudora (DatDude's Loose Ends Postmaster Mail client) */
#scrollable-content[data-hce-app=eudora] #xcl-le-mail{min-height:calc(var(--hce-vh) - var(--hce-top) - var(--hce-bottom));box-sizing:border-box;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;display:flex;flex-direction:column}
/* Our chrome carries the window title and the X, so the client's own name, logo and close go;
   its toolbar stays. Loose Ends 0.6.5 moved the toolbar INTO .le-title (hiding the whole bar hid
   the filters, reported on 1.0.0); 0.6.4's bar holds only the name and the close, so a bar with
   no hook in it is hidden outright. */
#scrollable-content[data-hce-app=eudora] #xcl-le-mail .le-title-name,#scrollable-content[data-hce-app=eudora] #xcl-le-mail .le-brand-logo,#scrollable-content[data-hce-app=eudora] #xcl-le-mail .le-close,#scrollable-content[data-hce-app=eudora] #xcl-le-mail .le-title>tw-slot,#scrollable-content[data-hce-app=eudora] #xcl-le-mail .le-title>tw-expression,#scrollable-content[data-hce-app=eudora] #xcl-le-mail .le-title>tw-link{display:none!important}
#scrollable-content[data-hce-app=eudora] #xcl-le-mail .le-title:not(:has(tw-hook)){display:none!important}
#scrollable-content[data-hce-app=eudora] #xcl-le-mail .le-panes{flex:1;min-height:0}
#scrollable-content[data-hce-app=eudora] #xcl-le-mail .le-list-pane{max-height:calc(calc(var(--hce-vh) * 0.5) - 80px)!important}
/* AphTube (our own site, registered through [hce_apps]) */
.hce-yt{--yt:#ff2d6b;display:flex;flex-direction:column;min-height:calc(var(--hce-vh) - var(--hce-top) - var(--hce-bottom));background:#0f0f12;color:#f1f1f1;font-family:system-ui,"Segoe UI",Roboto,sans-serif;text-shadow:none;text-align:left;font-size:13px;line-height:1.35}
.hce-yt tw-link{display:inline-block;padding:6px 12px;border-radius:999px;background:#272727;color:#f1f1f1;font:inherit;font-weight:600;cursor:pointer;text-shadow:none;box-shadow:none;border:0;font-size:12.5px}
.hce-yt tw-link:hover{background:#3f3f3f;color:#fff}
.hce-yt-appbar{display:flex;align-items:center;gap:16px;height:52px;padding:0 18px;background:#0f0f12;border-bottom:1px solid #2a2a2e;flex:none}
.hce-yt-logo{display:flex;align-items:center;gap:7px;font-size:19px;font-weight:800;letter-spacing:-.02em}
.hce-yt-logo i{font-style:normal;display:inline-grid;place-items:center;width:28px;height:20px;border-radius:6px;background:var(--yt);color:#fff;font-size:11px}
.hce-yt-search{flex:1;max-width:560px;margin:0 auto;height:34px;display:flex;align-items:center;padding:0 16px;border-radius:999px;border:1px solid #333;background:#121215;color:#888}
.hce-yt-user{margin-left:auto;color:#aaa;font-size:12.5px}
.hce-yt-body{display:flex;flex:1;min-height:0}
.hce-yt-rail{width:200px;flex:none;padding:12px 8px;border-right:1px solid #1e1e22;display:flex;flex-direction:column;gap:4px}
.hce-yt-nav{display:flex;flex-direction:column;gap:4px;margin-bottom:10px}
.hce-yt-nav tw-link{display:block;border-radius:8px;background:transparent;padding:8px 12px;font-weight:600}
.hce-yt-nav tw-link:hover{background:#272727}
.hce-yt-railhead{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#888;padding:8px 12px 4px}
.hce-yt-sub{display:flex;align-items:center;gap:9px;padding:6px 12px;color:#ddd;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hce-yt-sub i{font-style:normal;width:22px;height:22px;display:inline-grid;place-items:center;border-radius:50%;background:#272727;font-size:12px;flex:none}
.hce-yt-main{flex:1;min-width:0;overflow:auto;padding:18px 22px 26px}
.hce-yt-h{margin:0 0 14px;font-size:18px;font-weight:700;font-family:inherit;text-shadow:none;color:#fff}
.hce-yt-h small{font-weight:400;color:#888;font-size:12.5px;margin-left:8px}
.hce-yt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px 14px}
.hce-yt-grid-shorts{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.hce-yt-grid>:not(.hce-yt-card),.hce-yt>br,.hce-yt-body>br,.hce-yt-main>br,.hce-yt-rail>br,#scrollable-content[data-hce-site=aphtube] tw-hook[name=screen]>br,#scrollable-content[data-hce-site=aphtube] tw-hook[name=screen]>tw-consecutive-br{display:none}
.hce-yt-card{display:flex;flex-direction:column;gap:9px;cursor:pointer;border-radius:12px}
.hce-yt-card:hover .hce-yt-thumb img{transform:scale(1.03)}
.hce-yt-thumb{position:relative;display:block;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#1a1a1e}
.hce-yt-card-short .hce-yt-thumb{aspect-ratio:9/16}
.hce-yt-thumb img{width:100%;height:100%;object-fit:cover;display:block;border:0!important;border-radius:0!important;box-shadow:none!important;transition:transform .2s;margin:0!important}
.hce-yt-thumb tw-link{position:absolute;right:8px;bottom:8px;background:rgba(0,0,0,.75);font-size:11px;padding:4px 9px}
.hce-yt-meta{display:flex;flex-direction:column;gap:3px;padding:0 2px}
.hce-yt-meta b{font-weight:600;font-size:13.5px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.hce-yt-meta small{color:#aaa;font-size:12px;display:flex;align-items:center;gap:6px}
.hce-yt-meta small i{font-style:normal;width:20px;height:20px;display:inline-grid;place-items:center;border-radius:50%;background:#272727;font-size:11px}
.hce-yt-meta em{color:#888;font-style:normal;font-size:11.5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.hce-yt-empty{color:#aaa;font-style:italic;padding:18px 0}
.hce-yt-watch{max-width:none}
.hce-yt-player{border-radius:12px;overflow:hidden;background:#000;margin-bottom:12px}
.hce-yt-player video{width:100%!important;height:auto!important;display:block;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important;aspect-ratio:16/9;object-fit:contain;background:#000}
.hce-yt-watch-short{display:grid;grid-template-columns:300px minmax(0,1fr);grid-template-rows:auto auto auto 1fr;gap:0 20px;align-items:start}
.hce-yt-watch-short .hce-yt-player{width:300px;grid-row:1/5;grid-column:1;margin:0}
.hce-yt-watch-short>:not(.hce-yt-player){grid-column:2}
.hce-yt-watch-short .hce-yt-player video{aspect-ratio:9/16}
.hce-yt-watch h2{margin:0 0 8px;font-size:18px;font-weight:700;font-family:inherit;text-shadow:none;color:#fff;text-align:left}
.hce-yt-line{display:flex;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid #2a2a2e;margin-bottom:12px;flex-wrap:wrap}
.hce-yt-ch{display:flex;align-items:center;gap:8px;font-weight:600}
.hce-yt-ch i{font-style:normal;width:32px;height:32px;display:inline-grid;place-items:center;border-radius:50%;background:#272727;font-size:15px}
.hce-yt-views{color:#aaa;font-size:12.5px}
.hce-yt-btn{margin-left:auto;padding:6px 12px;border-radius:999px;background:#272727;font-size:12.5px;font-weight:600;color:#ddd}
.hce-yt-btn+.hce-yt-btn{margin-left:0}
.hce-yt-desc{background:#1c1c20;border-radius:12px;padding:12px 14px;color:#e8e8e8;font-size:13.5px;line-height:1.5;margin-bottom:14px}
.hce-yt-desc mark{background:transparent;color:#ffd166;font-family:inherit;text-shadow:none}
.hce-yt-actions{display:flex;gap:10px;flex-wrap:wrap}
.hce-yt-actions tw-link:first-child{background:var(--yt);color:#fff}
.hce-yt-offline{display:none;margin:60px auto;max-width:520px;padding:24px 28px;border-radius:12px;background:#1c1c20;color:#ddd;text-align:center;line-height:1.5}
.hce-yt-offline b{display:block;font-size:17px;color:#fff;margin-bottom:6px}
#scrollable-content[data-hce-tube=off] .hce-yt-body{display:none}
#scrollable-content[data-hce-tube=off] .hce-yt-offline{display:block}
.hce-yt-foot{padding:12px 22px;border-top:1px solid #1e1e22;color:#888;font-size:11.5px;flex:none}
.hce-yt-foot b{color:#ddd}
/* base's teal game buttons read as passage links on a website; pills in the site's accent instead
   (mods that style their own links, like Backpage's map hotspots and X-Fans, keep theirs) */
#scrollable-content[data-hce-site] tw-hook[name=screen] tw-link:not(.bp-hotspot tw-link):not(#xf2-app tw-link):not(.xcl-prog-btn tw-link):not(.hce-yt tw-link):not(.hce-rx tw-link){background:color-mix(in srgb,var(--hce-site-accent,var(--hce-trim)) 18%,transparent)!important;border:1px solid color-mix(in srgb,var(--hce-site-accent,var(--hce-trim)) 70%,transparent)!important;color:var(--hce-ink)!important;border-radius:999px!important;box-shadow:none!important;text-shadow:none!important;padding:.45em 1.1em!important;font-family:system-ui,"Segoe UI",Roboto,sans-serif!important;font-weight:600;letter-spacing:.01em;font-size:.95rem!important;transition:background .15s}
#scrollable-content[data-hce-site] tw-hook[name=screen] tw-link:not(.bp-hotspot tw-link):not(#xf2-app tw-link):not(.xcl-prog-btn tw-link):not(.hce-yt tw-link):hover{background:color-mix(in srgb,var(--hce-site-accent,var(--hce-trim)) 45%,transparent)!important;border-color:var(--hce-site-accent,var(--hce-trim))!important}
#scrollable-content[data-hce-site] tw-hook[name=screen] tw-interaction input:not([type=checkbox]):not([type=radio]):not(#xf2-app input):not(.hce-yt input):not(.hce-rx input){background:rgba(0,0,0,.35)!important;border:1px solid color-mix(in srgb,var(--hce-site-accent,var(--hce-trim)) 60%,transparent)!important;color:var(--hce-ink)!important;border-radius:8px!important;box-shadow:none!important;text-shadow:none!important;font-family:system-ui,"Segoe UI",Roboto,sans-serif!important;padding:.5em .8em!important}
`;

    /* ---------------- DOM helpers ---------------- */
    function el(tag, cls, text) {
      const n = document.createElement(tag);
      if (cls) { n.className = cls; }
      if (text != null) { n.textContent = text; }
      return n;
    }
    function on(id, fn) { const n = document.getElementById(id); if (n) { n.addEventListener("click", fn); } }

    function buildDesk() {
      if (document.getElementById("hce-desk")) { return; }
      const desk = el("div"); desk.id = "hce-desk";
      desk.innerHTML = '<div id="hce-wall"></div>';
      const scan = el("div"); scan.id = "hce-scan";
      const icons = el("div", "hce-ui"); icons.id = "hce-icons";
      const win = el("div", "hce-ui"); win.id = "hce-win";
      win.innerHTML =
        '<div class="tbar"><span class="t" id="hce-title">Aphrodite Navigator</span><span class="wb"><b class="off">_</b><b class="off">▢</b><b id="hce-close" title="Close">✕</b></span></div>' +
        '<div class="nav"><span class="nb" id="hce-back" title="Back">◀</span><span class="nb off" id="hce-fwd" title="Forward">▶</span>' +
        '<span class="nb" id="hce-reload" title="Reload">⟳</span><span class="addr"><span>◈</span><input id="hce-url" type="text" spellcheck="false" autocomplete="off" value="aph://home" title="Type a site name or address"><div id="hce-urlsug"></div></span>' +
        '<span class="nb" id="hce-home" title="Home">⌂</span></div>' +
        '<div class="bm" id="hce-bm"></div>';
      const portal = el("div", "hce-ui"); portal.id = "hce-portal";
      const task = el("div", "hce-ui"); task.id = "hce-task";
      task.innerHTML =
        '<span class="sbtn" id="hce-startbtn"><span>◈</span>START</span>' +
        '<span class="tsk" id="hce-tsk">🌐 Aphrodite Navigator</span>' +
        '<span class="tray"><span class="m" id="hce-money"></span><span id="hce-clock"></span></span>';
      const start = el("div", "hce-ui"); start.id = "hce-start";
      start.innerHTML = '<div class="band">APHOS</div><ul id="hce-startlist"></ul>';
      const toast = el("div", "hce-ui"); toast.id = "hce-toast";
      const dlg = el("div", "hce-ui"); dlg.id = "hce-dlg";
      dlg.innerHTML = '<div class="tbar"><span class="t">Display Properties</span><b id="hce-dlg-close">✕</b></div><div class="body" id="hce-dlg-body"></div>';
      const boot = el("div", "hce-ui"); boot.id = "hce-boot";
      boot.innerHTML = '<div class="word">APHOS</div><div class="sub" id="hce-boot-sub">APHRODITE OPERATING SYSTEM · SUMMER CITY BUILD</div><div class="bar"><i></i></div><div class="hint">click to skip</div>';
      const aph = el("div", "hce-ui"); aph.id = "hce-aph";
      aph.innerHTML = '<div class="bub" id="hce-bub"></div><div class="holo" id="hce-holo" title="Aphrodite"></div>';
      [desk, scan, icons, win, portal, task, start, toast, dlg, boot, aph].forEach(function (n) { document.body.appendChild(n); });
      boot.addEventListener("click", function () { finishBoot(); });
      aph.querySelector("#hce-holo").addEventListener("click", function () { say("idle"); });
      document.addEventListener("click", function () { state.lastActivity = Date.now(); }, true);

      on("hce-startbtn", function (ev) { ev.stopPropagation(); toggleStart(); });
      document.addEventListener("click", function (ev) {
        const s = document.getElementById("hce-start");
        if (s && !s.contains(ev.target) && !ev.target.closest("#hce-startbtn")) { closeStart(); }
        const f = document.querySelector("#hce-bm .fold.open");
        if (f && !f.contains(ev.target)) { f.classList.remove("open"); }
      });
      on("hce-home", goHome);
      on("hce-back", histBack);
      on("hce-fwd", histForward);
      on("hce-close", goHome);
      wireUrlBar();
      on("hce-reload", function () { if (state.current) { launch(state.current); } });
      on("hce-tsk", function () { if (state.view === "desktop") { openBrowser(); } });
      on("hce-dlg-close", closeDialog);
    }

    function removeDesk() {
      ["hce-desk", "hce-scan", "hce-icons", "hce-win", "hce-portal", "hce-task", "hce-start", "hce-toast", "hce-dlg", "hce-boot", "hce-aph"].forEach(function (id) {
        const n = document.getElementById(id);
        if (n) { n.remove(); }
      });
    }

    /* ---------------- scanning the hidden tray ---------------- */
    function slug(label) { return String(label).replace(/[^\w\s-]/g, "").trim().toLowerCase().replace(/[\s_-]+/g, ""); }
    function siteUrl(label) {
      for (const k of KNOWN_SITES) { if (k[0].test(label)) { return k[1]; } }
      return (slug(label) || "site") + ".sc";
    }
    function cleanLabel(text) {
      return String(text).replace(/^[^\w$]+/, "").replace(/^play\s+/i, "").replace(/\s*\([^)]*\)\s*$/, "").trim();
    }
    function costOf(text) { const m = String(text).match(/\(([^)]*)\)\s*$/); return m ? m[1] : ""; }

    function scanTray() {
      const tray = document.getElementById("hce-tray");
      state.entries = [];
      state.back = null;
      if (!tray) { return false; }
      const controls = tray.querySelectorAll("tw-link, button.xcl-prog-btn, a.xcl-prog-btn");
      controls.forEach(function (c) {
        if (c.closest("#hce-apps")) { return; }
        const text = (c.textContent || "").trim();
        if (!text) { return; }
        if (/^back$/i.test(text)) { state.back = c; return; }
        const wrap = c.closest(".xcl-prog-btn") || c;
        const m = (wrap.className || "").match(/xcl-prog-btn--([a-z0-9]+)/i);
        const label = cleanLabel(text);
        let flavor = m ? FLAVORS[m[1].toLowerCase()] : null;
        if (flavor && flavor.match && !flavor.match.test(label)) { flavor = null; } /* a mod borrowing a base class */
        const hint = flavor ? null : LEGACY_HINTS.find(function (h) { return h.match.test(label); });
        let entry;
        if (flavor) {
          entry = Object.assign({}, flavor, { label: flavor.label || label, url: flavor.url || "", cost: costOf(text), el: c, source: "base" });
        } else if (hint) {
          const b = hint.badge ? text.match(hint.badge) : null;
          let badge = b ? b[1] : "";
          if (!badge && hint.count) { try { badge = hint.count() || ""; } catch (e) { badge = ""; } }
          entry = Object.assign({}, hint, { url: "", cost: "", badge: badge, el: c, source: "legacy" });
        } else {
          entry = { id: "legacy_" + slug(label), kind: "site", icon: "🌐", label: label, url: siteUrl(label), cost: costOf(text), el: c, source: "legacy" };
        }
        state.entries.push(entry);
      });
      /* declarative registrations from [hce_apps] passages */
      tray.querySelectorAll("#hce-apps .hce-app").forEach(function (n) {
        const d = n.dataset;
        if (!d.id || !d.label || !d.open) { return; }
        state.entries.push(normalizeEntry({
          id: d.id, kind: d.kind, label: d.label, icon: d.icon, url: d.url, open: d.open,
          inline: d.inline === "1" || d.inline === "true", minutes: Number(d.minutes) || 0,
          desktop: d.desktop === "1" || d.desktop === "true", tooltip: d.tooltip || "",
        }, "registry"));
      });
      state.registered.forEach(function (e) { state.entries.push(normalizeEntry(e, "js")); });
      /* one entry per id: a later registration (JS after the tag) replaces an earlier one */
      const seen = {};
      state.entries.forEach(function (e) { seen[e.id] = e; });
      state.entries = state.entries.filter(function (e) { return seen[e.id] === e; });
      /* the intranet carries the DynaPill calendar, so base's bare link steps aside while it is registered */
      if (seen.xcorp) { state.entries = state.entries.filter(function (e) { return e.id !== "legacy_dynapillcalendar"; }); }
      return true;
    }
    function normalizeEntry(e, source) {
      return {
        id: String(e.id), kind: e.kind === "program" ? "program" : "site", label: String(e.label || e.id),
        icon: e.icon || (e.kind === "program" ? "🗔" : "🌐"), url: e.url || (e.kind === "program" ? "" : siteUrl(e.label || e.id)),
        open: e.open ? String(e.open) : "", inline: !!e.inline, minutes: Number(e.minutes) || 0,
        desktop: !!e.desktop, tooltip: e.tooltip || "", cost: e.cost || "", source: source,
      };
    }

    /* ---------------- launching ---------------- */
    function alive(entry) {
      if (!entry) { return false; }
      if (entry.el) { return document.contains(entry.el); }
      return !!entry.open;
    }
    function pageHook() { return document.querySelector('#hce-page tw-hook[name="hceinline"]'); }

    function launch(entry) {
      if (!document.getElementById("hce-tray") && (entry.el || entry.inline)) {
        /* Launched from a site page (the start menu is up everywhere). Tray links and the inline
           page hook live in the use-computer passage, so go home first; onHome() re-scans the
           registry and finishes the launch from state.pendingLaunch. */
        state.pendingLaunch = entry.id;
        execute('(cs:"use computer")');
        schedule();
        return;
      }
      if (!alive(entry)) { say("dead"); return; }
      closeStart(); closeDialog(); closeUrlSug();
      try { const sc = document.getElementById("scrollable-content"); if (sc) { sc.scrollTop = 0; } } catch (e) {}
      if (entry.kind === "site" && !entry.modal) { pushHist(entry.id); }
      say(entry.kind + " " + String(entry.id).replace(/^legacy_/, ""), "", entry.kind);
      if (entry.el) {
        /* a base or legacy control: the tray link does everything */
        if (!entry.modal) { state.current = entry; }
        try { entry.el.click(); } catch (e) {}
      } else {
        /* a registered entry: charge minutes, then open */
        if (entry.minutes > 0) {
          execute('(set:$computer_task_minutes to ' + Math.round(entry.minutes) + ')(display:"computer queue morning time")');
        }
        state.current = entry;
        if (entry.inline) {
          const target = pageHook();
          const H = getH();
          if (target && H && typeof H.displayPassage === "function") {
            try { H.displayPassage(entry.open, { target: target, append: "replace" }); } catch (e) { try { console.error("HCE inline open failed", e); } catch (e2) {} }
          }
        } else {
          execute('(cs:' + JSON.stringify(entry.open) + ')');
        }
      }
      schedule();
    }

    /* Home = the desktop. From a site the honest route is the same one every app's own Back
       takes: (cs:"use computer"), which re-runs the ledger and re-renders the desktop. */
    /* A program's own way out. The selector alone is not trusted: a newer build of the program
       may put other links in the same place (a Delete next to the close, say), so the control must
       also read as a close; anything else means "no exit found" and goHome takes the door itself. */
    function exitControl(cur) {
      if (!cur || !cur.exit) { return null; }
      const all = Array.from(document.querySelectorAll(cur.exit));
      if (!cur.exitText) { return all[0] || null; }
      return all.find(function (e) { return cur.exitText.test((e.textContent || "").trim()); }) || null;
    }
    function goHome() {
      if (state.view === "program" && !document.getElementById("hce-tray")) {
        /* a program's own exit is the way out; when we know where it is, press it for the player */
        const cur = state.current;
        const ex = exitControl(cur);
        if (ex) { fire(ex); }
        /* Eudora's own door is a one-shot (link:) that runs (cs:"use computer"); if it is gone
           (already consumed) or did not navigate, take that door ourselves rather than leave the
           player with a dead X (reported on 1.0.0) */
        if (cur && cur.exit) {
          setTimeout(function () {
            if (state.view === "program" && state.current === cur && !document.getElementById("hce-tray")) { execute('(cs:"use computer")'); schedule(); }
          }, ex ? 350 : 0);
        }
        return;
      }
      if (document.getElementById("hce-tray")) {
        state.current = null;
        state.view = "desktop";
        clearInline();
        render();
        return;
      }
      execute('(cs:"use computer")');
    }
    function clearInline() {
      const h = pageHook();
      if (h) { h.innerHTML = ""; }
    }
    function openBrowser() {
      state.current = null;
      state.view = "browser";
      pushHist("home");
      render();
    }

    /* ---------------- the browser's history and address bar ---------------- */
    function pushHist(key) {
      if (state.histNav) { return; }
      if (state.histPos >= 0 && state.hist[state.histPos] === key) { return; }
      state.hist = state.hist.slice(0, state.histPos + 1);
      state.hist.push(key);
      if (state.hist.length > 60) { state.hist.shift(); }
      state.histPos = state.hist.length - 1;
    }
    function histGo(pos) {
      const key = state.hist[pos];
      if (key === undefined) { return; }
      state.histPos = pos;
      state.histNav = true;
      try {
        if (key === "home") { openBrowser(); }
        else {
          const e = state.entries.find(function (x) { return x.id === key; });
          if (e && alive(e)) { launch(e); } else { openBrowser(); }
        }
      } finally { state.histNav = false; }
    }
    function histBack() {
      if (state.histPos > 0) { histGo(state.histPos - 1); return; }
      goHome();
    }
    function histForward() {
      if (state.histPos < state.hist.length - 1) { histGo(state.histPos + 1); }
    }
    /* the address bar: type a name or an address, matching sites drop down, Enter opens the top one */
    function urlMatches(q) {
      const t = String(q || "").trim().toLowerCase().replace(/^aph:\/\//, "");
      const list = state.entries.filter(function (e) { return e.kind === "site" && !e.modal && alive(e); });
      if (!t) { return list.slice(0, 12); }
      const scored = list.map(function (e) {
        const label = String(e.label || "").toLowerCase(), url = String(e.url || "").toLowerCase(), id = String(e.id || "").replace(/^legacy_/, "").toLowerCase();
        let sc = -1;
        if (url === t || label === t) { sc = 0; }
        else if (label.indexOf(t) === 0 || url.indexOf(t) === 0 || id.indexOf(t) === 0) { sc = 1; }
        else if (label.indexOf(t) >= 0 || url.indexOf(t) >= 0 || id.indexOf(t) >= 0) { sc = 2; }
        return { e: e, sc: sc };
      }).filter(function (x) { return x.sc >= 0; });
      scored.sort(function (a, b) { return a.sc - b.sc || a.e.label.localeCompare(b.e.label); });
      return scored.map(function (x) { return x.e; }).slice(0, 12);
    }
    function urlSugEl() { return document.getElementById("hce-urlsug"); }
    function closeUrlSug() {
      const sug = urlSugEl(); if (sug) { sug.classList.remove("open"); sug.innerHTML = ""; }
      const url = document.getElementById("hce-url");
      if (url && document.activeElement === url) { url.blur(); }
      syncUrl();
    }
    function syncUrl() {
      const url = document.getElementById("hce-url");
      if (!url || document.activeElement === url) { return; }
      const cur = state.current;
      url.value = (state.view === "browser" && cur) ? "aph://" + (cur.url || (cur.id + ".local")) : "aph://home";
    }
    function renderUrlSug(q) {
      const sug = urlSugEl(); if (!sug) { return; }
      const hits = urlMatches(q);
      sug.innerHTML = "";
      if (!hits.length) {
        const n = el("div", "none"); n.textContent = "No site at that address. Summer City is not that big."; sug.appendChild(n);
      }
      hits.forEach(function (e, i) {
        const row = el("div", "s" + (i === 0 ? " on" : "")); row.setAttribute("data-id", e.id);
        const ic = el("span", "i");
        if (/\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(String(e.icon || ""))) { const img = el("img"); img.src = e.icon; img.alt = ""; ic.appendChild(img); } else { ic.textContent = e.icon || "🌐"; }
        const b = el("b"); b.textContent = e.label;
        const u = el("span", "u"); u.textContent = "aph://" + (e.url || (e.id + ".local"));
        row.appendChild(ic); row.appendChild(b); row.appendChild(u);
        if (e.cost) { const c = el("small"); c.textContent = e.cost; row.appendChild(c); }
        /* pointerdown, not mousedown: on a touch screen the input's blur (which closes the list)
           would otherwise land before the synthesised mouse event */
        row.addEventListener("pointerdown", function (ev) { ev.preventDefault(); openFromUrl(e); });
        sug.appendChild(row);
      });
      sug.classList.add("open");
    }
    function openFromUrl(e) {
      closeUrlSug();
      if (state.view !== "browser") { state.view = "browser"; }
      launch(e);
    }
    function wireUrlBar() {
      const url = document.getElementById("hce-url"); if (!url) { return; }
      /* the game's hotkeys listen on the document; typing in the bar must not press them */
      ["keydown", "keyup", "keypress"].forEach(function (t) { url.addEventListener(t, function (ev) { ev.stopPropagation(); }); });
      url.addEventListener("focus", function () { state.lastActivity = Date.now(); url.select(); renderUrlSug(""); });
      url.addEventListener("input", function () { renderUrlSug(url.value); });
      url.addEventListener("keydown", function (ev) {
        const sug = urlSugEl(); const rows = sug ? Array.from(sug.querySelectorAll(".s")) : [];
        let on = rows.findIndex(function (r) { return r.classList.contains("on"); });
        if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
          ev.preventDefault(); if (!rows.length) { return; }
          on = (on + (ev.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
          rows.forEach(function (r, i) { r.classList.toggle("on", i === on); });
          rows[on].scrollIntoView({ block: "nearest" });
        } else if (ev.key === "Enter") {
          ev.preventDefault();
          const pick = rows[on >= 0 ? on : 0];
          if (!pick) { return; }
          const e = state.entries.find(function (x) { return x.id === pick.getAttribute("data-id"); });
          if (e) { openFromUrl(e); }
        } else if (ev.key === "Escape") { ev.preventDefault(); closeUrlSug(); }
      });
      url.addEventListener("blur", function () { setTimeout(function () { if (document.activeElement !== url) { const sug = urlSugEl(); if (sug) { sug.classList.remove("open"); } syncUrl(); } }, 120); });
    }
    function logOff() {
      if (!(state.back && document.contains(state.back))) { return; }
      const back = state.back;
      const go = function () { try { back.click(); } catch (e) {} };
      if (dget("boot", true) === true) {
        say("logoff");
        showBoot("SHUTTING DOWN", true);
        setTimeout(go, 900);
      } else { go(); }
    }
    function toggleStart() { const s = document.getElementById("hce-start"); if (s) { s.classList.toggle("open"); document.documentElement.classList.toggle("hce-start-open", s.classList.contains("open")); } }
    function closeStart() { const s = document.getElementById("hce-start"); if (s) { s.classList.remove("open"); } document.documentElement.classList.remove("hce-start-open"); }

    /* ---------------- tray info ---------------- */
    function fmtClock() {
      const morning = readVar("$morning_home_active", false) === true;
      if (morning) {
        let total = Number(readVar("$current_clock", 0));
        if (!(isFinite(total) && total > 0)) {
          const start = Number(readVar("$morning_clock_start", 420));
          total = (isFinite(start) ? start : 420) + (Number(readVar("$morning_clock", 0)) || 0);
        }
        const h24 = Math.floor(total / 60) % 24, mm = Math.floor(total % 60);
        return (h24 % 12 || 12) + ":" + (mm < 10 ? "0" : "") + mm + (h24 >= 12 ? " PM" : " AM");
      }
      return SLOT_NAMES[Number(readVar("$time", 4))] || "";
    }
    function money() {
      const c = readVar("$character", null);
      try { if (c && typeof c.get === "function") { return Number(c.get("money")) || 0; } } catch (e) {}
      return 0;
    }

    /* ---------------- rendering ---------------- */
    function applyTheme() {
      const root = document.documentElement;
      const t = tokens();
      root.style.setProperty("--hce-ground", t.ground);
      root.style.setProperty("--hce-ink", t.ink);
      root.style.setProperty("--hce-trim", t.trim);
      root.style.setProperty("--hce-glow", t.glow);
      root.style.setProperty("--hce-link", t.link);
      const style = dget("style", "bars") === "glass" ? "glass" : "bars";
      root.classList.toggle("hce-style-bars", style === "bars");
      root.classList.toggle("hce-style-glass", style === "glass");
      Array.from(root.classList).filter(function (c) { return c.indexOf("hce-look-") === 0; }).forEach(function (c) { root.classList.remove(c); });
      root.classList.add("hce-look-" + lookFor(style));
      root.classList.toggle("hce-scan", dget("scan", true) === true);
      applyZoom();
      applyWallpaper();
      mirror();
    }
    /* Zoom: the whole desktop, chrome, sites and programs, scaled like the browser's own zoom
       (root `zoom`, which shrinks the CSS viewport with it, so fixed chrome and vh sizes stay
       right). Only while AphOS is open; unmount clears it. For tired eyes (Athena, 1.0.4). */
    const ZOOMS = [100, 115, 130, 150, 175];
    function zoomLevel() { const z = Number(dget("zoom", 100)); return ZOOMS.indexOf(z) >= 0 ? z : 100; }
    function applyZoom() {
      const root = document.documentElement;
      const z = state.mounted ? zoomLevel() / 100 : 1;
      try {
        root.style.zoom = z !== 1 ? String(z) : "";
        /* vh and vw do not shrink with root zoom (measured: 100vh stayed the unzoomed height, so a
           centred dialog ran off the top and its close was unreachable) */
        if (z !== 1) {
          root.style.setProperty("--hce-vh", Math.round(root.clientHeight / z) + "px");
          root.style.setProperty("--hce-vw", Math.round(root.clientWidth / z) + "px");
        } else { root.style.removeProperty("--hce-vh"); root.style.removeProperty("--hce-vw"); }
        /* the phone and short-window layouts key on the ZOOMED size (media queries do not);
           hce-mobile.js emits its rules under these classes as well as its media queries */
        root.classList.toggle("hce-narrow", state.mounted && root.clientWidth / z <= 640);
        root.classList.toggle("hce-short", state.mounted && root.clientHeight / z <= 520);
      } catch (e) {}
    }
    window.addEventListener("resize", function () { if (state.mounted) { applyZoom(); } });
    /* the CSS background for a wallpaper id, or "" when it cannot paint here */
    function wallCss(id) {
      let bg = "";
      if (id === "custom") {
        let src = "";
        try { src = localStorage.getItem(LS_WALL) || ""; } catch (e) {}
        if (!src) { src = String(dget("custom url", "")); }
        bg = src ? 'url("' + src.replace(/"/g, "%22") + '")' : "";
      } else {
        let w = WALLPAPERS.concat(allMedia()).find(function (x) { return x.id === id; }) || WALLPAPERS[0];
        /* a save that chose a pack wallpaper on a machine without the pack falls back to the first
           built-in rather than painting a 404 */
        if (w.media && state.mediaPack === false) { w = WALLPAPERS[0]; }
        bg = w.css ? w.css : 'url("' + w.src.replace(/"/g, "%22") + '")';
      }
      return bg;
    }
    function applyWallpaper() {
      const wall = document.getElementById("hce-wall");
      if (!wall) { return; }
      const bg = wallCss(String(dget("wallpaper", "goddess")));
      if (wall.style.backgroundImage !== bg) { wall.style.backgroundImage = bg; }
    }
    /* ---------------- wallpaper slideshow ---------------- */
    const SHUFFLE_MIN = 5;
    function shuffleSecs() { const n = Number(dget("shuffle secs", 60)); return Math.max(SHUFFLE_MIN, isFinite(n) ? Math.round(n) : 60); }
    function shuffleSet() { const a = dget("shuffle set", null); return Array.isArray(a) ? a.map(String) : []; }
    function shuffleOn() { return dget("shuffle", false) === true && shuffleSet().length >= 2; }
    function setShuffleSet(list) { dset("shuffle set", list.slice()); }
    function toggleShuffleId(id) {
      const set = shuffleSet();
      const i = set.indexOf(id);
      if (i >= 0) { set.splice(i, 1); } else { set.push(id); }
      setShuffleSet(set);
    }
    /* fade the new image in over the old one rather than cutting */
    function crossfadeTo(id) {
      const wall = document.getElementById("hce-wall");
      if (!wall) { return; }
      const bg = wallCss(id);
      if (!bg) { return; }
      dset("wallpaper", id);
      const fade = el("div", "hce-wallfade");
      fade.style.backgroundImage = bg;
      wall.appendChild(fade);
      /* wait for the paint before starting the transition */
      requestAnimationFrame(function () { requestAnimationFrame(function () { fade.classList.add("in"); }); });
      setTimeout(function () { wall.style.backgroundImage = bg; fade.remove(); }, 900);
      const cur = document.querySelector("#hce-dlg .wall.on");
      if (cur && state.dlgOpen) { renderDialog(); }
    }
    function shuffleTick() {
      if (!state.mounted || !shuffleOn()) { stopShuffle(); return; }
      const set = shuffleSet();
      const cur = String(dget("wallpaper", ""));
      let bag = state.shuffleBag.filter(function (id) { return set.indexOf(id) >= 0 && id !== cur; });
      if (!bag.length) {
        bag = set.filter(function (id) { return id !== cur; });
        for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = bag[i]; bag[i] = bag[j]; bag[j] = t; }
      }
      const next = bag.shift();
      state.shuffleBag = bag;
      if (next) { crossfadeTo(next); }
    }
    function startShuffle() {
      stopShuffle();
      if (!state.mounted || !shuffleOn()) { return; }
      state.shuffleTimer = setInterval(shuffleTick, shuffleSecs() * 1000);
    }
    function stopShuffle() {
      if (state.shuffleTimer) { clearInterval(state.shuffleTimer); state.shuffleTimer = null; }
    }

    /* an icon is an emoji, or a path under img/ (a mod's own logo) that renders as an <img> */
    function isImgIcon(icon) { return typeof icon === "string" && /\.(png|svg|jpg|webp)$/i.test(icon); }
    function iconNode(icon, cls) {
      if (!isImgIcon(icon)) { return el(cls ? "i" : "span", cls || "", icon); }
      const wrap = el(cls ? "i" : "span", cls || "");
      const img = document.createElement("img"); img.className = "hce-icoimg"; img.alt = ""; img.src = icon;
      wrap.appendChild(img); return wrap;
    }
    function entryIcon(e) { return (isImgIcon(e.icon) ? "" : e.icon + " ") + e.label; }
    function entryLabel(e, tag, cls) {
      const n = el(tag || "span", cls || "");
      if (isImgIcon(e.icon)) { n.appendChild(iconNode(e.icon)); n.appendChild(document.createTextNode(" ")); }
      n.appendChild(document.createTextNode(entryIcon(e)));
      return n;
    }

    /* AphTube's clips ship in the same companion but a pack older than 0.5.0 lacks them, so it gets its
       own probe; the page renders either way and the frame flags it offline. */
    function tubeProbe() {
      if (state.tubePack !== null) { return; }
      try {
        const img = new Image();
        img.onload = function () { state.tubePack = true; schedule(); };
        img.onerror = function () { state.tubePack = false; schedule(); };
        img.src = "img/hce/aphtube/thumbs/vlog.jpg";
      } catch (e) { state.tubePack = false; }
    }

    /* Is the -Media companion installed? One image probe against document.baseURI, cached for the
       session; the loader serves mod images under img/ so a 404 here means the pack is absent. */
    function mediaProbe(cb) {
      if (state.mediaPack !== null) { if (cb) { cb(state.mediaPack); } return; }
      try {
        const img = new Image();
        img.onload = function () { state.mediaPack = true; if (cb) { cb(true); } };
        img.onerror = function () { state.mediaPack = false; render(); if (cb) { cb(false); } };
        img.src = MEDIA_DIR + "thumbs/skyline.jpg";
      } catch (e) { state.mediaPack = false; if (cb) { cb(false); } }
    }

    function render() {
      if (!state.mounted) { return; }
      const root = document.documentElement;
      applyTheme();
      const atHome = !!document.getElementById("hce-tray");
      const cur = state.current;
      /* view */
      let view = state.view;
      if (!atHome) { view = cur ? (cur.kind === "site" ? "browser" : "program") : "browser"; }
      else if (cur) { view = cur.kind === "site" ? "browser" : "program"; }
      else if (view === "program") { view = "desktop"; }
      /* the base Contacts dialog is modal over the page; while it is open the window is its */
      const modal = openModal();
      if (modal && !cur) { view = "program"; }
      state.view = view;
      root.classList.toggle("hce-view-desktop", view === "desktop");
      root.classList.toggle("hce-view-browser", view === "browser");
      root.classList.toggle("hce-view-program", view === "program");
      root.classList.toggle("hce-portal", view === "browser" && !cur);

      const title = document.getElementById("hce-title");
      const url = document.getElementById("hce-url");
      const tsk = document.getElementById("hce-tsk");
      if (title) { title.textContent = view === "program" ? (cur ? cur.label : (modal ? "Contacts" : "Program")) : ("Aphrodite Navigator" + (cur ? " · " + cur.label : "")); }
      if (url && document.activeElement !== url) { url.value = (view === "browser" && cur) ? "aph://" + (cur.url || (cur.id + ".local")) : "aph://home"; }
      if (tsk) {
        tsk.textContent = "";
        if (view !== "desktop" && cur) { tsk.appendChild(entryLabel(cur)); }
        else { tsk.textContent = (view === "desktop" || !modal) ? "🌐 Aphrodite Navigator" : "📇 Contacts"; }
        tsk.classList.toggle("on", view !== "desktop");
      }
      const back = document.getElementById("hce-back");
      const fwd = document.getElementById("hce-fwd");
      const close = document.getElementById("hce-close");
      const canLeave = view === "browser" || atHome || !!(cur && cur.exit);
      if (back) { back.classList.toggle("off", !canLeave && state.histPos <= 0); }
      if (fwd) { fwd.classList.toggle("off", !(view === "browser" && state.histPos < state.hist.length - 1)); }
      if (close) { close.classList.toggle("off", !canLeave); }

      renderBookmarks(cur);
      renderStart(atHome);
      renderIcons();
      renderPortal();

      const m = document.getElementById("hce-money");
      const ck = document.getElementById("hce-clock");
      if (m) { m.textContent = "$" + money().toLocaleString(); }
      if (ck) {
        /* the weekday sits in its own span so a phone can drop it (hce-mobile.js) */
        ck.textContent = "";
        const wd = el("span", "wd"); wd.textContent = String(readVar("$day_of_week", "")) + " · ";
        ck.appendChild(wd); ck.appendChild(document.createTextNode("Day " + String(readVar("$day", "")) + " · " + fmtClock()));
      }

      skinPage(view, cur);

      /* the right pane, as a side panel, only when the passage put something usable in its option
         hooks (NanoBots runs from there). ?rightscreen is base's persistent screen: the morning planner,
         the night menu, the clock. That never belongs inside the PC. */
      const tr = document.querySelector(".top_right");
      let hasSide = false;
      if (tr) {
        /* the morning hub writes its clock and "Do chores" / "End morning" into ?right_post_options
           (chores.twee, morning home sidebar); that is base's persistent screen for the morning and
           never belongs inside the PC either (reported on 1.0.0) */
        const morning = readVar("$morning_home_active", false) === true;
        ["rightoptions", "rightpreoptions", "rightpostoptions"].forEach(function (n) {
          if (morning && n === "rightpostoptions") { return; }
          const h = tr.querySelector('tw-hook[name="' + n + '"]');
          if (h && ((h.textContent || "").trim() || h.querySelector("tw-link, button"))) { hasSide = true; }
        });
      }
      if (state.skinTookSide) { hasSide = false; }
      root.classList.toggle("hce-side", hasSide);

      /* a refusal from a base body lands in ?computer_msgs; show it as a toast */
      const msgs = document.querySelector('#hce-page tw-hook[name="computermsgs"]');
      const text = msgs ? (msgs.textContent || "").trim() : "";
      if (text && text !== state.lastMsg) { state.lastMsg = text; if (!say("refusal", text)) { toast(text); } }
      if (!text) { state.lastMsg = ""; }
      /* minigame results she has an opinion on */
      const lpd = String(readVar("$last_passage_displayed", ""));
      if (/^masculinity restoration (lose|win)$/.test(lpd) && lpd !== state.saidResult) {
        state.saidResult = lpd;
        say(/lose$/.test(lpd) ? "roulette lose" : "roulette win");
      }
      root.classList.toggle("hce-aph", dget("assistant", true) === true && !state.booting);
    }

    function renderBookmarks(cur) {
      const bm = document.getElementById("hce-bm");
      if (!bm) { return; }
      bm.innerHTML = "";
      const sites = state.entries.filter(function (e) { return e.kind === "site"; });
      const inline = sites.filter(function (e) { return e.source !== "legacy"; });
      const legacy = sites.filter(function (e) { return e.source === "legacy"; });
      bm.appendChild(el("span", "lbl", "Sites"));
      inline.forEach(function (e) { bm.appendChild(bookmark(e, cur)); });
      if (legacy.length) {
        const fold = el("span", "b fold", "Mods");
        const dd = el("span", "dd");
        legacy.forEach(function (e) { dd.appendChild(bookmark(e, cur)); });
        fold.appendChild(dd);
        fold.addEventListener("click", function (ev) { if (ev.target === fold) { ev.stopPropagation(); fold.classList.toggle("open"); } });
        bm.appendChild(fold);
      }
    }
    function bookmark(e, cur) {
      const b = entryLabel(e, "span", "b" + (cur && cur.id === e.id ? " on" : "") + (alive(e) ? "" : " dead"));
      b.title = e.tooltip || e.url;
      b.addEventListener("click", function (ev) { ev.stopPropagation(); launch(e); });
      return b;
    }

    function renderStart(atHome) {
      const list = document.getElementById("hce-startlist");
      if (!list) { return; }
      list.innerHTML = "";
      list.appendChild(el("li", "hdr", "Programs"));
      const progs = state.entries.filter(function (e) { return e.kind === "program"; });
      const li0 = el("li", "");
      li0.appendChild(el("span", "", "🌐 Aphrodite Navigator"));
      li0.addEventListener("click", openBrowser);
      list.appendChild(li0);
      progs.forEach(function (e) {
        const li = el("li", alive(e) ? "" : "dead");
        li.appendChild(entryLabel(e));
        if (e.cost) { li.appendChild(el("small", "", e.cost)); }
        if (e.badge) { li.appendChild(el("b", "badge", e.badge)); }
        li.addEventListener("click", function () { launch(e); });
        list.appendChild(li);
      });
      list.appendChild(el("li", "sep"));
      const disp = el("li", "", "🖼️ Display Properties");
      disp.addEventListener("click", openDialog);
      list.appendChild(disp);
      list.appendChild(el("li", "sep"));
      const off = el("li", atHome ? "" : "dead", "⏻ Log Off");
      off.addEventListener("click", logOff);
      list.appendChild(off);
    }

    function renderIcons() {
      const box = document.getElementById("hce-icons");
      if (!box) { return; }
      box.innerHTML = "";
      const add = function (icon, label, fn, dead, sub, badge) {
        const d = el("div", "ico" + (dead ? " dead" : ""));
        d.appendChild(iconNode(icon, "i"));
        d.appendChild(el("span", "", label));
        if (sub) { d.appendChild(el("small", "", sub)); }
        if (badge) { d.appendChild(el("b", "badge", badge)); }
        d.addEventListener("click", fn);
        box.appendChild(d);
      };
      add("🌐", "Aphrodite Navigator", openBrowser, false);
      state.entries.filter(function (e) { return e.desktop; }).forEach(function (e) {
        add(e.icon, e.label, function () { launch(e); }, !alive(e), e.cost, e.badge);
      });
      add("🖼️", "Display Properties", openDialog, false);
    }

    function renderPortal() {
      const p = document.getElementById("hce-portal");
      if (!p) { return; }
      p.innerHTML = "";
      p.appendChild(el("div", "brand", "APHOS"));
      p.appendChild(el("div", "tag", "Summer City's own portal. Happy people don't start wars."));
      const search = el("div", "search");
      const inp = el("input"); inp.type = "text"; inp.placeholder = "Search the Summer City web..."; inp.readOnly = true;
      search.appendChild(inp);
      search.appendChild(el("span", "", "Search"));
      p.appendChild(search);
      const sites = state.entries.filter(function (e) { return e.kind === "site"; });
      const groups = [["Sites", sites.filter(function (e) { return e.source !== "legacy"; })], ["From your mods", sites.filter(function (e) { return e.source === "legacy"; })]];
      groups.forEach(function (g) {
        if (!g[1].length) { return; }
        p.appendChild(el("h3", "", g[0]));
        const tiles = el("div", "tiles");
        g[1].forEach(function (e) {
          const t = el("div", "tile" + (alive(e) ? "" : " dead"));
          t.appendChild(iconNode(e.icon, "i"));
          const txt = el("div");
          txt.appendChild(el("div", "", e.label));
          txt.appendChild(el("small", "", e.url));
          t.appendChild(txt);
          t.addEventListener("click", function () { launch(e); });
          tiles.appendChild(t);
        });
        p.appendChild(tiles);
      });
      p.appendChild(el("div", "strip", String(readVar("$day_of_week", "")) + ", day " + String(readVar("$day", "")) + " in Summer City. " + fmtClock() + "."));
    }

    let toastTimer = null;
    function toast(text) {
      const t = document.getElementById("hce-toast");
      if (!t) { return; }
      t.textContent = text;
      t.classList.add("show");
      if (toastTimer) { clearTimeout(toastTimer); }
      toastTimer = setTimeout(function () { t.classList.remove("show"); }, 6000);
    }

    /* ---------------- app skins ----------------
       Base programs and legacy sites render their own passage markup inside our window. The skins
       below dress that markup as AphOS apps without touching the underlying links: everything the
       player clicks is a proxy that fires the real Harlowe control, and every skin is idempotent so
       a re-render is free. Nothing here is state; it is re-derived from the DOM each render. */

    /* The porn clips ship with a Windows player and a CRT bezel baked into the frame. Both
       templates are 960x540 with a fixed picture box (measured across every clip by temporal
       variance); the skin crops the <video> to that box and draws its own player round it. */
    const PORN_CROPS = {
      mainstream: { x: 154, y: 44, w: 656, h: 347 },
      xchange:    { x: 148, y: 54, w: 634, h: 336 },
    };
    const SITE_SKINS = {
      frontpage: { icon: "💘", tag: "Swipe. Match. Meet.", accent: "#ff5c8a", bg: "linear-gradient(180deg,#2b0f22 0%,#160810 100%)", head: true },
      backpage:  { icon: "🌙", tag: "after dark", accent: "#a56bff", bg: "linear-gradient(180deg,#1a0b33 0%,#0b0416 100%)", head: false },
      xfans:     { icon: "📹", tag: "", accent: "#00aff0", bg: "linear-gradient(180deg,#071722 0%,#03090e 100%)", head: false },
      aphtube:   { icon: "▶️", tag: "", accent: "#ff2d6b", bg: "#0f0f12", head: false },
      pharmacy:  { icon: "💊", tag: "", accent: "#ff4fa3", bg: "#f4f5fa", head: false },
      bonwit:    { icon: "👗", tag: "", accent: "#1d2a4a", bg: "#f7f4ee", head: false },
      serendipity: { icon: "🃏", tag: "", accent: "#6a3fb5", bg: "#f5f2fb", head: false },
      neon:      { icon: "img/places/mall/neon desires/neon_desires.png", tag: "", accent: "#ff4fd8", bg: "#120c1c", head: false },
      scent:     { icon: "🧴", tag: "", accent: "#7a2a5a", bg: "#faf6f1", head: false },
      mindgames: { icon: "🕹️", tag: "", accent: "#7cff5a", bg: "#0f1730", head: false },
      xpress:    { icon: "🚚", tag: "", accent: "#ff5a1f", bg: "#f6f7f9", head: false },
      farms:     { icon: "🐄", tag: "", accent: "#6a8f3c", bg: "#fbf7ea", head: false },
      jobs:      { icon: "📌", tag: "", accent: "#e4433b", bg: "#c9a26b", head: false },
      shelter:   { icon: "🐾", tag: "", accent: "#2f8f7a", bg: "#eef6f4", head: false },
      stereo:    { icon: "📼", tag: "", accent: "#f28c28", bg: "#15130f", head: false },
      wiki:      { icon: "📖", tag: "", accent: "#0645ad", bg: "#f6f6f6", head: false },
      battles:   { icon: "🃏", tag: "", accent: "#c8102e", bg: "#0d0b12", head: false },
      bank:      { icon: "🏦", tag: "", accent: "#1fb3a5", bg: "#f2f5f8", head: false },
      blockbuster: { icon: "📼", tag: "", accent: "#f6c300", bg: "#0b1f5c", head: false },
      gazette:   { icon: "📰", tag: "", accent: "#8a2b2b", bg: "#efe9dc", head: false },
      xcorp:     { icon: "🏢", tag: "", accent: "#e4007c", bg: "#eef1f5", head: false },
      keyholder: { icon: "🔐", tag: "", accent: "#b08d3c", bg: "#111014", head: false },
    };

    function proxy(node, handler) {
      node.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); try { handler(); } catch (e) {} });
      return node;
    }
    function fire(link) { if (link && document.contains(link)) { try { link.click(); } catch (e) {} } }
    function screenHook() { return document.querySelector('#scrollable-content tw-hook[name="screen"]'); }
    /* the ?options hook the Media Player writes into: the page copy at home, the passage's own one
       while a clip plays */
    function optionsHook() {
      const all = document.querySelectorAll('#scrollable-content tw-hook[name="options"]');
      for (const h of all) { if (!h.closest("#hce-tray")) { return h; } }
      return null;
    }
    function fmtTime(s) {
      if (!isFinite(s) || s < 0) { s = 0; }
      const m = Math.floor(s / 60), r = Math.floor(s % 60);
      return m + ":" + (r < 10 ? "0" : "") + r;
    }
    function sceneTitle(src) {
      const sel = String(readVar("$scene_select", ""));
      try {
        const scenes = readVar("$porn_scenes", []);
        for (const s of (scenes || [])) {
          if (s && typeof s.get === "function" && s.get("img") === sel) { return String(s.get("name")); }
        }
      } catch (e) {}
      const m = String(src || "").match(/([^\/]+)\.mp4$/i);
      return m ? decodeURIComponent(m[1]) : "Scene";
    }
    function diskTitle() {
      const sel = String(readVar("$select", ""));
      try {
        const list = readVar("$porn_list", []);
        for (const d of (list || [])) {
          if (d && typeof d.get === "function" && d.get("name") === sel) { return String(d.get("option")).replace(/`/g, ""); }
        }
      } catch (e) {}
      return sel ? sel.toUpperCase().replace(/\s+/g, "_") + ".EXE" : "";
    }

    /* Rebuild a skin next to its source hook only when the hook's content changed. The source hook
       stays in the DOM (hidden) so the real links keep working; the skin is a sibling before it. */
    function skinFor(hook, cls, sig, build) {
      const prev = hook.previousElementSibling;
      const have = prev && prev.classList.contains(cls) ? prev : null;
      if (have && have.dataset.hceSig === sig) { return have; }
      if (have) { have.remove(); }
      const skin = el("div", cls);
      skin.dataset.hceSig = sig;
      build(skin);
      hook.parentNode.insertBefore(skin, hook);
      hook.classList.add("hce-src-hidden");
      const sc = hook.closest(".xcl-scroll-content") || document.getElementById("scrollable-content");
      if (sc && !hook.closest(".hce-player ~ *")) { try { sc.scrollTop = 0; } catch (e) {} }
      return skin;
    }
    function unskin(hook, cls) {
      if (!hook) { return; }
      const prev = hook.previousElementSibling;
      if (prev && prev.classList.contains(cls)) { prev.remove(); }
      hook.classList.remove("hce-src-hidden");
    }

    /* ---- Media Player: a file browser over the disk and scene lists, a player round the clip ---- */
    function skinMedia(active) {
      const hook = optionsHook();
      const video = document.querySelector('#scrollable-content video[src*="scenes/home/porn/"]');
      if (!active && !video) { if (hook) { unskin(hook, "hce-fb"); } return; }
      if (video) { skinPlayer(video); }
      if (!hook || hook.closest("#hce-tray")) { return; }
      const links = Array.from(hook.querySelectorAll("tw-link"));
      if (!links.length) { unskin(hook, "hce-fb"); return; }
      const back = links.find(function (l) { return /^back$/i.test((l.textContent || "").trim()); }) || null;
      const items = links.filter(function (l) { return l !== back; });
      const marks = Array.from(hook.querySelectorAll("mark"));
      const isDisks = items.some(function (l) { return /\.EXE$/i.test((l.textContent || "").trim()); });
      const isScenes = !isDisks && items.length > 0 && !marks.length && !items.some(function (l) { return /watch it/i.test(l.textContent || ""); });
      const sig = (isDisks ? "d" : isScenes ? "s" : "t") + ":" + (hook.textContent || "").trim() + ":" + links.length + ":" + String(readVar("$scene_select", ""));
      /* a list under a playing clip: shrink the player to a now-playing strip so the list is seen */
      const wrap = video ? video.closest(".hce-player") : null;
      if (wrap) { wrap.classList.toggle("mini", isDisks || isScenes); }
      skinFor(hook, "hce-fb", sig, function (skin) {
        if (isDisks) { buildDisks(skin, hook, items, back); }
        else if (isScenes) { buildScenes(skin, items, back, !!video); }
        else { buildToolbar(skin, marks, items, back); }
      });
    }
    function buildBar(skin, crumbs, count) {
      const bar = el("div", "bar");
      const crumb = el("div", "crumb");
      crumb.appendChild(el("span", "", "💽"));
      crumbs.forEach(function (c, i) {
        if (i) { crumb.appendChild(el("span", "sep", "›")); }
        crumb.appendChild(el(i === crumbs.length - 1 ? "b" : "span", "", c));
      });
      bar.appendChild(crumb);
      if (count != null) { bar.appendChild(el("span", "cnt", count + (count === 1 ? " item" : " items"))); }
      skin.appendChild(bar);
      return bar;
    }
    function buildFoot(skin, back, hint) {
      const foot = el("div", "foot");
      if (back) { foot.appendChild(proxy(el("span", "hce-btn", "◀ Back"), function () { fire(back); })); }
      foot.appendChild(el("span", "sp"));
      foot.appendChild(el("span", "", hint || ""));
      skin.appendChild(foot);
    }
    function buildDisks(skin, hook, items, back) {
      /* groups are the bare "<Type> Porn:" text nodes between the links */
      const groups = [];
      let cur = null;
      hook.childNodes.forEach(function (n) {
        if (n.nodeType === 3) {
          const m = n.textContent.match(/(\S[^:]*?)\s*Porn:/i);
          if (m) { cur = { label: m[1].trim(), links: [] }; groups.push(cur); }
        } else if (n.nodeType === 1) {
          n.querySelectorAll("tw-link").forEach(function (l) {
            if (items.indexOf(l) >= 0) { if (!cur) { cur = { label: "Disks", links: [] }; groups.push(cur); } cur.links.push(l); }
          });
        }
      });
      if (!groups.length) { groups.push({ label: "Disks", links: items }); }
      buildBar(skin, ["Media"], items.length);
      const body = el("div", "body");
      const side = el("div", "side");
      side.appendChild(el("h4", "", "Folders"));
      const main = el("div", "main");
      groups.forEach(function (g, i) {
        const f = el("div", "f" + (i === 0 ? " on" : ""));
        f.appendChild(el("span", "", "📁"));
        f.appendChild(el("span", "", g.label));
        f.appendChild(el("small", "", String(g.links.length)));
        const h = el("h3", "", g.label);
        f.addEventListener("click", function () {
          side.querySelectorAll(".f").forEach(function (x) { x.classList.remove("on"); });
          f.classList.add("on");
          h.scrollIntoView({ block: "start", behavior: "smooth" });
        });
        side.appendChild(f);
        main.appendChild(h);
        const grid = el("div", "grid");
        g.links.forEach(function (l) {
          const label = (l.textContent || "").trim();
          const it = proxy(el("div", "it"), function () { fire(l); });
          it.appendChild(el("i", "", "💽"));
          it.appendChild(el("b", "", label));
          it.appendChild(el("small", "", g.label + " disk"));
          grid.appendChild(it);
        });
        main.appendChild(grid);
      });
      body.appendChild(side);
      body.appendChild(main);
      skin.appendChild(body);
      buildFoot(skin, back, "Click a disk to load it.");
    }
    function buildScenes(skin, items, back, playing) {
      const disk = diskTitle();
      const now = playing ? String(readVar("$scene_select", "")) : "";
      buildBar(skin, ["Media", disk || "Disk"], items.length);
      const body = el("div", "body");
      const main = el("div", "main");
      main.appendChild(el("h3", "", "Scenes"));
      const list = el("div", "list");
      const head = el("div", "row hd");
      head.appendChild(el("span", "", ""));
      head.appendChild(el("span", "", "Name"));
      head.appendChild(el("span", "", "Type"));
      list.appendChild(head);
      items.forEach(function (l) {
        const label = (l.textContent || "").trim();
        const row = proxy(el("div", "row"), function () { fire(l); });
        const file = label.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "_") + ".mp4";
        row.appendChild(el("span", "", "🎬"));
        const nm = el("span", "nm");
        nm.appendChild(el("b", "", label));
        nm.appendChild(el("small", "", file));
        row.appendChild(nm);
        row.appendChild(el("span", "", "MP4 video"));
        list.appendChild(row);
      });
      main.appendChild(list);
      body.appendChild(main);
      skin.appendChild(body);
      buildFoot(skin, back, now ? "Now playing: " + sceneTitle(now) : "Pick a scene");
    }
    function buildToolbar(skin, marks, items, back) {
      skin.classList.add("tb");
      const st = el("div", "st");
      marks.forEach(function (m) { st.appendChild(el("p", "", (m.textContent || "").trim())); });
      if (!marks.length) { st.appendChild(el("p", "", "Now playing: " + sceneTitle(readVar("$scene_select", "")))); }
      const row = el("div", "btns");
      items.forEach(function (l) {
        const label = (l.textContent || "").trim();
        row.appendChild(proxy(el("span", "hce-btn pri", (/watch/i.test(label) ? "🍆 " : "") + label), function () { fire(l); }));
      });
      if (back) { row.appendChild(proxy(el("span", "hce-btn", "◀ Back to scenes"), function () { fire(back); })); }
      skin.appendChild(row);
      skin.appendChild(st);
    }
    function skinPlayer(video) {
      if (video.closest(".hce-player")) { return; }
      const src = video.getAttribute("src") || "";
      const crop = /\/xchange\//i.test(src) ? PORN_CROPS.xchange : PORN_CROPS.mainstream;
      const wrap = el("div", "hce-player");
      wrap.style.setProperty("--cx", crop.x); wrap.style.setProperty("--cy", crop.y);
      wrap.style.setProperty("--cw", crop.w); wrap.style.setProperty("--ch", crop.h);
      const pt = el("div", "pt");
      pt.appendChild(el("span", "", "🎞"));
      pt.appendChild(el("b", "", sceneTitle(src)));
      pt.appendChild(el("small", "", diskTitle() + " · " + (/\/xchange\//i.test(src) ? "X-Change" : "Mainstream")));
      wrap.appendChild(pt);
      const stage = el("div", "stage");
      const view = el("div", "view");
      stage.appendChild(view);
      wrap.appendChild(stage);
      /* the wrapper is connected before the clip moves into it, so the media element is never
         detached; base's audio manager releases (blanks) any <video> it finds detached on render */
      video.parentNode.insertBefore(wrap, video);
      view.appendChild(video);
      setTimeout(function () {
        if (document.contains(video) && (video.error || video.networkState === 3)) { video.setAttribute("src", src); }
      }, 250);
      const ctl = el("div", "ctl");
      const play = el("span", "pb", "⏸");
      const seek = document.createElement("input");
      seek.type = "range"; seek.min = "0"; seek.max = "1000"; seek.value = "0";
      const tm = el("span", "tm", "0:00 / 0:00");
      const mute = el("span", "pb", video.muted ? "🔇" : "🔊");
      const full = el("span", "pb", "⛶");
      ctl.appendChild(play); ctl.appendChild(mute); ctl.appendChild(full); ctl.appendChild(seek); ctl.appendChild(tm);
      wrap.appendChild(ctl);
      play.addEventListener("click", function () { if (video.paused) { video.play(); } else { video.pause(); } });
      video.addEventListener("play", function () { play.textContent = "⏸"; });
      video.addEventListener("pause", function () { play.textContent = "▶"; });
      video.addEventListener("timeupdate", function () {
        if (video.duration) { seek.value = String(Math.round(video.currentTime / video.duration * 1000)); }
        tm.textContent = fmtTime(video.currentTime) + " / " + fmtTime(video.duration);
      });
      seek.addEventListener("input", function () { if (video.duration) { video.currentTime = Number(seek.value) / 1000 * video.duration; } });
      mute.addEventListener("click", function () { video.muted = !video.muted; mute.textContent = video.muted ? "🔇" : "🔊"; });
      full.addEventListener("click", function () {
        try {
          if (document.fullscreenElement) { document.exitFullscreen(); }
          else if (stage.requestFullscreen) { stage.requestFullscreen(); }
        } catch (e) {}
      });
      view.addEventListener("click", function () { play.click(); });
    }

    /* ---- Cock Roulette: the lobby centred as an app screen; the round itself keeps its layout ---- */
    function skinRoulette() {
      const win = document.querySelector("#scrollable-content .code-window-no-overflow");
      if (!win) { return; }
      win.classList.toggle("hce-lobby", !win.querySelector(".top_left_pic, video"));
    }

    /* ---- NanoBots: the practice-run prompt as a defence-grid console ---- */
    function skinNano() {
      const screen = screenHook();
      if (!screen) { return; }
      if (screen.querySelector(".hce-nano")) { state.skinTookSide = !!screen.querySelector(".hce-nano .hce-btn.pri:not(.dead)"); return; }
      const cyc = screen.querySelector("tw-interaction tw-link");
      const cancel = Array.from(screen.querySelectorAll("tw-link")).find(function (l) { return /^cancel$/i.test((l.textContent || "").trim()); });
      if (!cyc || !cancel) { return; }
      const marks = Array.from(screen.querySelectorAll("mark")).map(function (m) { return (m.textContent || "").trim(); });
      const engage = document.querySelector(".top_right .ge-nano-action-link tw-link");
      /* park the passage's own markup, hidden, inside the hook so a (replace:?screen) still clears it */
      const src = el("div", "hce-src-hidden");
      while (screen.firstChild) { src.appendChild(screen.firstChild); }
      screen.appendChild(src);
      const con = el("div", "hce-nano");
      const term = el("div", "term");
      const th = el("div", "th");
      th.appendChild(el("span", "dot"));
      th.appendChild(el("span", "", "Nanobot defense grid · simulation"));
      term.appendChild(th);
      const log = el("div", "log");
      log.appendChild(el("p", "", "Uplink to reproductive tract nanobots: OK"));
      log.appendChild(el("p", "", "Activations used today: " + (Number(readVar("$nanobots_activations_today", 0)) || 0) + " (a practice run spends one)"));
      marks.forEach(function (t, i) { log.appendChild(el("p", i === 0 ? "warn" : "", t)); });
      term.appendChild(log);
      const row = el("div", "row");
      row.appendChild(el("span", "", "Simulated cum spurts"));
      /* the cycling link may be re-rendered on each click, so look it up fresh every time */
      const getCyc = function () { return screen.querySelector(".hce-src-hidden tw-interaction tw-link"); };
      const val = proxy(el("span", "val", (cyc.textContent || "").trim() + " ▸"), function () {
        fire(getCyc());
        setTimeout(function () { const c = getCyc(); if (c) { val.textContent = (c.textContent || "").trim() + " ▸"; } }, 30);
      });
      row.appendChild(val);
      row.appendChild(el("span", "hint", "click to cycle"));
      term.appendChild(row);
      const btns = el("div", "btns");
      const go = proxy(el("span", "hce-btn pri" + (engage ? "" : " dead"), "▶ Engage simulation"), function () { fire(engage); });
      btns.appendChild(go);
      btns.appendChild(proxy(el("span", "hce-btn", "Cancel"), function () { fire(cancel); }));
      term.appendChild(btns);
      con.appendChild(term);
      screen.appendChild(con);
      state.skinTookSide = !!engage;
    }

    /* ---- legacy sites: a masthead and a page background so a mod passage reads as a website ---- */
    function skinSite(cur) {
      const screen = screenHook();
      if (!screen) { return; }
      const key = String(cur.id).replace(/^legacy_/, "");
      const skin = SITE_SKINS[key] || { icon: cur.icon || "🌐", tag: "", accent: "", bg: "", head: true };
      const sc = document.getElementById("scrollable-content");
      if (sc) {
        sc.style.setProperty("--hce-site-bg", skin.bg || "color-mix(in srgb,var(--hce-ground) 70%,#000)");
        sc.style.setProperty("--hce-site-accent", skin.accent || "var(--hce-trim)");
      }
      /* a site with its own header (X-Fans, Backpage) keeps its width and chrome; a plain passage
         gets a page column and a masthead */
      const own = !!screen.querySelector('[class*="appbar"], .xcl-fin-root, .bp-head');
      if (sc) { sc.toggleAttribute("data-hce-site-plain", !own); }
      if (key === "aphtube") {
        if (sc) { sc.setAttribute("data-hce-tube", state.tubePack === false ? "off" : "on"); }
        /* the whole card opens the video; the card's own play link is what actually runs */
        screen.querySelectorAll(".hce-yt-card:not([data-hce-wired])").forEach(function (card) {
          card.setAttribute("data-hce-wired", "1");
          card.addEventListener("click", function (ev) {
            if (ev.target.closest("tw-link")) { return; }
            fire(card.querySelector("tw-link"));
          });
        });
      }
      if (!skin.head || own || screen.querySelector(".hce-site-head")) { return; }
      const head = el("div", "hce-site-head");
      const brand = el("div", "brand");
      brand.appendChild(isImgIcon(skin.icon) ? iconNode(skin.icon, "i") : el("i", "", skin.icon));
      brand.appendChild(el("b", "", cur.label));
      head.appendChild(brand);
      if (skin.tag) { head.appendChild(el("span", "tag", skin.tag)); }
      head.appendChild(el("span", "url", "https://" + (cur.url || "")));
      screen.insertBefore(head, screen.firstChild);
    }

    function openModal() { return document.querySelector("dialog.xcl-sbo-modal[open]"); }

    function skinPage(view, cur) {
      state.skinTookSide = false;
      const sc = document.getElementById("scrollable-content");
      if (!sc) { return; }
      const app = view === "program" && cur ? String(cur.id) : (openModal() ? "contacts" : "");
      const site = view === "browser" && cur && cur.source !== "base" ? String(cur.id).replace(/^legacy_/, "") : "";
      if (app) { sc.setAttribute("data-hce-app", app); } else { sc.removeAttribute("data-hce-app"); }
      if (site) { sc.setAttribute("data-hce-site", site); } else { sc.removeAttribute("data-hce-site"); sc.removeAttribute("data-hce-site-plain"); sc.removeAttribute("data-hce-tube"); sc.style.removeProperty("--hce-site-bg"); sc.style.removeProperty("--hce-site-accent"); }
      try {
        skinMedia(app === "media");
        if (app === "roulette") { skinRoulette(); }
        if (app === "nanobots") { skinNano(); }
        if (site) { skinSite(cur); }
      } catch (e) { try { console.error("HCE skin failed", e); } catch (e2) {} }
    }

    /* ---------------- Display Properties ---------------- */
    function openDialog() {
      closeStart();
      const d = document.getElementById("hce-dlg");
      if (!d) { return; }
      renderDialog();
      d.classList.add("open");
      state.dlgOpen = true;
      document.documentElement.classList.add("hce-dlg-open");
      if (state.mediaPack === null) { mediaProbe(function () { if (state.dlgOpen) { renderDialog(); } }); }
    }
    function closeDialog() {
      const d = document.getElementById("hce-dlg");
      if (d) { d.classList.remove("open"); }
      state.dlgOpen = false;
      document.documentElement.classList.remove("hce-dlg-open");
    }
    function renderDialog() {
      const body = document.getElementById("hce-dlg-body");
      if (!body) { return; }
      body.innerHTML = "";
      const h = function (t) { body.appendChild(el("h3", "", t)); };
      const rerender = function () { render(); renderDialog(); };

      h("Chrome style");
      const row1 = el("div", "row");
      [["bars", "Retro bars"], ["glass", "Holographic glass"]].forEach(function (o) {
        const b = el("span", "opt" + (dget("style", "bars") === o[0] ? " on" : ""), o[1]);
        b.addEventListener("click", function () { dset("style", o[0]); rerender(); });
        row1.appendChild(b);
      });
      const check = function (key, label, after) {
        const chk = el("label", "chk");
        const cb = el("input"); cb.type = "checkbox"; cb.checked = dget(key, true) === true;
        cb.addEventListener("change", function () { dset(key, cb.checked); render(); if (after) { after(cb.checked); } });
        chk.appendChild(cb); chk.appendChild(el("span", "", label));
        return chk;
      };
      row1.appendChild(check("scan", "CRT scanlines"));
      body.appendChild(row1);
      h("App look");
      const rowL = el("div", "row");
      const curStyle = dget("style", "bars") === "glass" ? "glass" : "bars";
      (LOOKS[curStyle] || []).forEach(function (o) {
        const b = el("span", "opt" + (lookFor(curStyle) === o[0] ? " on" : ""), o[1]);
        b.addEventListener("click", function () { dset("look " + curStyle, o[0]); rerender(); });
        rowL.appendChild(b);
      });
      rowL.appendChild(el("span", "hint", curStyle === "glass" ? "how the sites and programs dress under the glass" : "how the sites and programs dress under the bars"));
      body.appendChild(rowL);
      h("Zoom");
      const rowZ = el("div", "row");
      ZOOMS.forEach(function (z) {
        const b = el("span", "opt" + (zoomLevel() === z ? " on" : ""), z + "%");
        b.addEventListener("click", function () { dset("zoom", z); rerender(); });
        rowZ.appendChild(b);
      });
      rowZ.appendChild(el("span", "hint", "the whole desktop, sites and programs included; saved with the game and on this device"));
      body.appendChild(rowZ);
      h("Aphrodite");
      const row0 = el("div", "row");
      row0.appendChild(check("assistant", "Assistant on the desktop", function (on) { if (on) { say("boot"); } }));
      row0.appendChild(check("boot", "Boot and shutdown screens"));
      body.appendChild(row0);

      h("Colour theme");
      const row2 = el("div", "row");
      Object.keys(THEMES).forEach(function (k) {
        const t = THEMES[k];
        const b = el("span", "opt sw" + (dget("theme", "aphrodite") === k ? " on" : ""));
        const dot = el("i"); dot.style.background = "linear-gradient(135deg," + t.trim + "," + t.glow + ")";
        b.appendChild(dot); b.appendChild(el("span", "", t.label));
        b.addEventListener("click", function () { dset("theme", k); rerender(); });
        row2.appendChild(b);
      });
      const custom = el("span", "opt sw" + (dget("theme", "aphrodite") === "custom" ? " on" : ""));
      const cdot = el("i"); const ct = customTokens(); cdot.style.background = "linear-gradient(135deg," + ct.trim + "," + ct.glow + ")";
      custom.appendChild(cdot); custom.appendChild(el("span", "", "Custom"));
      custom.addEventListener("click", function () { dset("theme", "custom"); rerender(); });
      row2.appendChild(custom);
      body.appendChild(row2);
      const picker = el("div", "picker");
      [["ground", "Ground"], ["ink", "Text"], ["trim", "Trim"], ["glow", "Glow"], ["link", "Links"]].forEach(function (k) {
        const lab = el("label", "", k[1]);
        const inp = el("input"); inp.type = "color"; inp.value = ct[k[0]];
        inp.addEventListener("input", function () { setCustomToken(k[0], inp.value); if (dget("theme", "") !== "custom") { dset("theme", "custom"); } render(); });
        lab.appendChild(inp);
        picker.appendChild(lab);
      });
      body.appendChild(picker);
      body.appendChild(el("div", "note", "Pick a colour and the theme switches to Custom. Both chrome styles use the same five colours."));

      h("Wallpaper");
      const curWall = String(dget("wallpaper", "goddess"));
      /* slideshow: the switch, the seconds, and once it is on a tick box on every tile */
      const shuffling = dget("shuffle", false) === true;
      const sset = shuffleSet();
      const ss = el("div", "slideshow");
      const swLab = el("label", "chk");
      const sw = el("input"); sw.type = "checkbox"; sw.checked = shuffling;
      sw.addEventListener("change", function () {
        dset("shuffle", sw.checked);
        if (sw.checked && sset.length < 2) { toast("Tick at least two wallpapers below to start the slideshow."); }
        else if (sw.checked) { say("shuffle"); }
        startShuffle();
        rerender();
      });
      swLab.appendChild(sw); swLab.appendChild(el("span", "", "Slideshow"));
      ss.appendChild(swLab);
      const secLab = el("label", "", "every ");
      const sec = el("input"); sec.type = "number"; sec.min = String(SHUFFLE_MIN); sec.step = "1"; sec.value = String(shuffleSecs());
      sec.addEventListener("change", function () { dset("shuffle secs", Math.max(SHUFFLE_MIN, Math.round(Number(sec.value) || 60))); sec.value = String(shuffleSecs()); startShuffle(); });
      secLab.appendChild(sec); secLab.appendChild(document.createTextNode(" seconds"));
      ss.appendChild(secLab);
      ss.appendChild(el("span", "note", shuffling ? (sset.length + " ticked. Tick the corner of a wallpaper to add it; tiles still set the wallpaper when clicked.") : "Switch it on to pick which wallpapers take turns while the desktop is open."));
      body.appendChild(ss);
      const groupBar = function (list) {
        if (!shuffling) { return; }
        const bar = el("div", "groupbar");
        const ids = list.map(function (w) { return w.id; });
        const all = el("span", "opt", "All"), none = el("span", "opt", "None");
        all.addEventListener("click", function () { const set = shuffleSet(); ids.forEach(function (id) { if (set.indexOf(id) < 0) { set.push(id); } }); setShuffleSet(set); startShuffle(); rerender(); });
        none.addEventListener("click", function () { setShuffleSet(shuffleSet().filter(function (id) { return ids.indexOf(id) < 0; })); startShuffle(); rerender(); });
        bar.appendChild(el("span", "", "Slideshow:")); bar.appendChild(all); bar.appendChild(none);
        body.appendChild(bar);
      };
      const wallGrid = function (list) {
        const grid = el("div", "walls");
        list.forEach(function (w) {
          const t = el("div", "wall" + (curWall === w.id ? " on" : ""));
          if (shuffling) {
            const tick = el("b", "tick" + (sset.indexOf(w.id) >= 0 ? " on" : ""), sset.indexOf(w.id) >= 0 ? "✓" : "");
            tick.addEventListener("click", function (ev) { ev.stopPropagation(); toggleShuffleId(w.id); startShuffle(); rerender(); });
            t.appendChild(tick);
          }
          t.style.backgroundImage = w.css ? w.css : 'url("' + (w.thumb || w.src).replace(/"/g, "%22") + '")';
          if (w.thumb) {
            /* a pack older than the catalogue lacks the newer sets: drop the tile rather than show a broken one */
            const probe = new Image();
            probe.onerror = function () { t.remove(); };
            probe.src = w.thumb;
          }
          t.appendChild(el("span", "", w.label));
          t.addEventListener("click", function () { dset("wallpaper", w.id); rerender(); say(w.nsfw ? "wallpaper explicit" : "wallpaper"); });
          grid.appendChild(t);
        });
        return grid;
      };
      groupBar(WALLPAPERS);
      body.appendChild(wallGrid(WALLPAPERS));
      if (state.mediaPack === true) {
        MEDIA_GROUPS.forEach(function (g) {
          const list = MEDIA.filter(function (w) { return w.group === g[0]; });
          if (!list.length) { return; }
          h(g[1]);
          groupBar(list);
          body.appendChild(wallGrid(list));
        });
        /* the community section: one group per creator, credited by name */
        const cm = community();
        if (cm.length) {
          h("Community · 18+");
          body.appendChild(el("div", "note", "Wallpapers sent in by players and creators, credited by name. Ask the creator before using one anywhere else."));
          communityGroups().forEach(function (g) {
            const list = cm.filter(function (w) { return w.group === g[0]; });
            h(g[1]);
            groupBar(list);
            body.appendChild(wallGrid(list));
          });
        }
      } else {
        body.appendChild(el("div", "note", state.mediaPack === false
          ? "Install the Home Computer Expanded-Media companion for the full wallpaper set: Summer City, the 18+ sets and the pill sets."
          : "Checking for the wallpaper pack..."));
      }
      h("Custom wallpaper");
      const cw = el("div", "custom");
      let hasFile = false;
      try { hasFile = !!localStorage.getItem(LS_WALL); } catch (e) {}
      const useCustom = el("span", "opt" + (curWall === "custom" ? " on" : ""), hasFile || dget("custom url", "") ? "Use custom" : "Use custom (none set)");
      useCustom.addEventListener("click", function () { dset("wallpaper", "custom"); rerender(); });
      cw.appendChild(useCustom);
      if (shuffling && (hasFile || dget("custom url", ""))) {
        const inSet = sset.indexOf("custom") >= 0;
        const ct = el("span", "opt" + (inSet ? " on" : ""), inSet ? "✓ In the slideshow" : "Add to slideshow");
        ct.addEventListener("click", function () { toggleShuffleId("custom"); startShuffle(); rerender(); });
        cw.appendChild(ct);
      }
      const file = el("input"); file.type = "file"; file.accept = "image/*";
      file.addEventListener("change", function () {
        const f = file.files && file.files[0];
        if (!f) { return; }
        downscale(f, 1600, 0.82, function (dataUrl) {
          try { localStorage.setItem(LS_WALL, dataUrl); } catch (e) { toast("That picture is too large to keep on this device. Try a smaller one."); return; }
          dset("wallpaper", "custom");
          rerender();
        });
      });
      cw.appendChild(file);
      body.appendChild(cw);
      const cw2 = el("div", "custom");
      const urlIn = el("input"); urlIn.type = "text"; urlIn.placeholder = "or a path (img/...) or URL, saved with the game"; urlIn.value = String(dget("custom url", ""));
      const apply = el("span", "opt", "Apply");
      apply.addEventListener("click", function () { dset("custom url", urlIn.value.trim()); dset("wallpaper", "custom"); rerender(); });
      cw2.appendChild(urlIn); cw2.appendChild(apply);
      body.appendChild(cw2);
      body.appendChild(el("div", "note", "A picked file stays on this device (not in the save) and follows every save here. The path or URL is saved with the game."));
      h("About AphOS");
      body.appendChild(el("div", "note", "Home Computer Expanded " + VERSION + " by Athena. AphTube was created by Chloeana for Morning Makeover and lives on here with her blessing." + (state.mediaPack === false ? " The -Media companion (wallpapers and AphTube's clips) is not installed." : "")));
    }

    function downscale(file, maxPx, quality, cb) {
      try {
        const img = new Image();
        const reader = new FileReader();
        reader.onload = function () {
          img.onload = function () {
            const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
            const c = document.createElement("canvas");
            c.width = Math.max(1, Math.round(img.width * scale));
            c.height = Math.max(1, Math.round(img.height * scale));
            c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
            cb(c.toDataURL("image/jpeg", quality));
          };
          img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      } catch (e) { try { console.error("HCE wallpaper", e); } catch (e2) {} }
    }

    /* ---------------- Aphrodite ---------------- */
    /* Ask the twee banks for a line. trigger is e.g. "site foam"; fallback ("site"/"program") is
       tried when the specific bank is empty. Returns true when she said something. */
    function say(trigger, arg, fallback) {
      if (!state.mounted || dget("assistant", true) !== true) { return false; }
      const H = getH();
      if (!H) { return false; }
      const ask = function (tr) {
        try {
          H.variable("$hce_aph_trigger", String(tr));
          H.variable("$hce_aph_arg", String(arg || ""));
          execute('(display:"hce aph say")');
          return String(H.variable("$hce_aph_line") || "");
        } catch (e) { return ""; }
      };
      let line = ask(trigger);
      if (!line && fallback) { line = ask(fallback); }
      if (!line) { return false; }
      bubble(line);
      return true;
    }
    function bubble(line) {
      const b = document.getElementById("hce-bub");
      if (!b) { return; }
      if (state.typeTimer) { clearInterval(state.typeTimer); }
      if (state.bubbleTimer) { clearTimeout(state.bubbleTimer); }
      b.textContent = "";
      b.classList.add("show");
      let i = 0;
      state.typeTimer = setInterval(function () {
        i += 2;
        b.textContent = line.slice(0, i);
        if (i >= line.length) { clearInterval(state.typeTimer); state.typeTimer = null; }
      }, 18);
      state.bubbleTimer = setTimeout(function () { b.classList.remove("show"); }, 7000 + line.length * 40);
    }
    function idleTick() {
      if (!state.mounted || state.booting || dget("assistant", true) !== true) { return; }
      if (state.view === "program" || !document.getElementById("hce-tray")) { return; }
      const quiet = Date.now() - state.lastActivity;
      if (quiet > IDLE_MIN_MS + Math.random() * IDLE_JITTER_MS) {
        state.lastActivity = Date.now();
        say("idle");
      }
    }

    /* ---------------- boot / shutdown ---------------- */
    function showBoot(subText, off) {
      const b = document.getElementById("hce-boot");
      if (!b) { return; }
      const sub = document.getElementById("hce-boot-sub");
      if (sub) { sub.textContent = subText; }
      b.classList.toggle("off", !!off);
      b.classList.remove("fade");
      b.classList.add("show");
    }
    function finishBoot() {
      const b = document.getElementById("hce-boot");
      if (!b || !state.booting) { return; }
      state.booting = false;
      b.classList.add("fade");
      setTimeout(function () { b.classList.remove("show", "fade"); }, 450);
      greet();
    }
    function greet() {
      if (dget("assistant", true) !== true) { render(); return; }
      execute('(play:"sound","hce hello mortal")');
      render();
      const parcels = readVar("$hce_parcels", []);
      const nParcels = parcels && typeof parcels.length === "number" ? parcels.length : 0;
      const mail = state.entries.find(function (e) { return e.id === "eudora" && e.badge; });
      if (nParcels > 0 && say("parcel", String(nParcels))) { execute('(display:"hce parcels seen")'); }
      else if (!(mail && say("mail", mail.badge))) { say("boot"); }
    }
    function coldBoot() {
      /* $hce_cold is stamped by the advice: true only when entering from Night or the morning hub */
      if (readVar("$hce_cold", false) !== true) { return; }
      try { getH().variable("$hce_cold", false); } catch (e) {}
      state.lastActivity = Date.now();
      if (dget("boot", true) === true) {
        state.booting = true;
        render();
        showBoot("APHRODITE OPERATING SYSTEM · SUMMER CITY BUILD", false);
        setTimeout(finishBoot, 1700);
      } else {
        greet();
      }
    }

    /* ---------------- lifecycle ---------------- */
    function mount() {
      injectStyle();
      buildDesk();
      document.documentElement.classList.add("hce-open");
      state.mounted = true;
      seedFromDevice();
      onHome();
      render();
      coldBoot();
      mediaProbe(null);
      tubeProbe();
      if (!state.idleTimer) { state.idleTimer = setInterval(idleTick, 15000); }
      startShuffle();
      if (!state.dlgObs) {
        try {
          state.dlgObs = new MutationObserver(schedule);
          state.dlgObs.observe(document.body, { attributes: true, attributeFilter: ["open"], subtree: true });
        } catch (e) { state.dlgObs = null; }
      }
    }
    function onHome() {
      const tray = document.getElementById("hce-tray");
      if (tray && tray !== state.trayEl) {
        state.trayEl = tray;
        scanTray();
        state.current = null;
        state.view = "desktop";
        state.lastMsg = "";
        if (state.pendingLaunch) {
          /* a program launched from a site page: finish it now that the tray and page hook exist */
          const pend = state.pendingLaunch; state.pendingLaunch = null;
          const e = state.entries.find(function (x) { return x.id === pend; });
          if (e) { launch(e); }
        }
      }
    }
    function unmount() {
      const root = document.documentElement;
      ["hce-open", "hce-side", "hce-scan", "hce-aph", "hce-start-open", "hce-dlg-open", "hce-view-desktop", "hce-view-browser", "hce-view-program", "hce-portal", "hce-style-bars", "hce-style-glass"].forEach(function (c) { root.classList.remove(c); });
      Array.from(root.classList).filter(function (c) { return c.indexOf("hce-look-") === 0; }).forEach(function (c) { root.classList.remove(c); });
      ["--hce-ground", "--hce-ink", "--hce-trim", "--hce-glow", "--hce-link"].forEach(function (p) { root.style.removeProperty(p); });
      try { root.style.zoom = ""; root.style.removeProperty("--hce-vh"); root.style.removeProperty("--hce-vw"); root.classList.remove("hce-narrow", "hce-short"); } catch (e) {}
      removeDesk();
      if (state.idleTimer) { clearInterval(state.idleTimer); state.idleTimer = null; }
      stopShuffle();
      if (state.dlgObs) { try { state.dlgObs.disconnect(); } catch (e) {} state.dlgObs = null; }
      if (state.typeTimer) { clearInterval(state.typeTimer); state.typeTimer = null; }
      if (state.bubbleTimer) { clearTimeout(state.bubbleTimer); state.bubbleTimer = null; }
      state.booting = false;
      state.saidResult = "";
      state.hist = []; state.histPos = -1; state.histNav = false;
      state.mounted = false;
      state.trayEl = null;
      state.entries = [];
      state.back = null;
      state.current = null;
      state.view = "desktop";
    }
    function sync() {
      try {
        if (isOpen()) {
          if (!state.mounted) { mount(); return; }
          const tray = document.getElementById("hce-tray");
          if (tray) {
            if (tray !== state.trayEl) { onHome(); coldBoot(); }
            else if (state.current && state.current.inline) {
              /* Media Player replaced ?options in the page; stay in its window while that holds */
              const opts = document.querySelector('#hce-page tw-hook[name="options"]');
              const inl = pageHook();
              if (!((opts && (opts.textContent || "").trim()) || (inl && inl.children.length))) { state.current = null; }
            } else if (state.current && state.current.el && !state.current.open) {
              /* a base/legacy link that did not navigate away (a refusal): back to the desktop */
              state.current = null;
            }
          } else {
            state.trayEl = null;
          }
          render();
        } else if (state.mounted) {
          unmount();
        }
      } catch (e) { try { console.error("HCE sync failed", e); } catch (e2) {} }
    }
    function schedule() {
      if (state.scheduled) { return; }
      state.scheduled = true;
      setTimeout(function () { state.scheduled = false; sync(); }, 0);
    }

    function install() {
      const H = getH();
      if (!H) { return false; }
      if (typeof H.onRender === "function") { H.onRender(schedule); }
      document.addEventListener("xlowe:render", schedule);
      return true;
    }
    if (!install()) {
      let tries = 0;
      const timer = setInterval(function () { if (install() || ++tries > 120) { clearInterval(timer); } }, 250);
    }

    window.HCE = Object.freeze({
      __version: VERSION,
      mount: function () { if (isOpen()) { mount(); } },
      unmount: unmount,
      refresh: schedule,
      state: state,
      themes: THEMES,
      wallpapers: WALLPAPERS,
      media: MEDIA,
      community: community,
      /* Register an app from JS: same fields as the [hce_apps] span. Re-scanned on the next render. */
      register: function (entry) {
        if (!entry || !entry.id || !entry.open) { return false; }
        state.registered = state.registered.filter(function (e) { return e.id !== entry.id; });
        state.registered.push(entry);
        if (document.getElementById("hce-tray")) { scanTray(); }
        schedule();
        return true;
      },
      unregister: function (id) {
        state.registered = state.registered.filter(function (e) { return e.id !== id; });
        if (document.getElementById("hce-tray")) { scanTray(); }
        schedule();
      },
      open: function (id) { const e = state.entries.find(function (x) { return x.id === id; }); if (e) { launch(e); return true; } return false; },
      /* Set the desktop wallpaper by catalogue id (a site can offer its own pictures). Crossfades when
         the desktop is up, else just records the choice. False for an unknown id or a pack picture
         without the pack. */
      setWallpaper: function (id) {
        const w = WALLPAPERS.concat(allMedia()).find(function (x) { return x.id === id; });
        if (!w) { return false; }
        if (w.media && state.mediaPack === false) { return false; }
        if (state.mounted && document.getElementById("hce-wall")) { crossfadeTo(id); } else { dset("wallpaper", id); }
        return true;
      },
      wallpaper: function () { return String(dget("wallpaper", "")); },
      look: function () { return lookFor(dget("style", "bars") === "glass" ? "glass" : "bars"); },
      looks: LOOKS,
      say: function (line) { if (!say("custom", String(line || ""))) { toast(String(line || "")); } },
    });
  } catch (e) {
    try { console.error("HCE frame failed to load", e); } catch (e2) {}
  }
})();
