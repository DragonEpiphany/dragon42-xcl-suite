/* ============================================================================
   Backpage — escort skill registration + small helpers.

   Registers a first-class "escort" XP skill through the base 0.25 stat system
   (window.GE.stats), which auto-creates the (get_escort:) / (set_escort:) /
   (gain_escort:) / (gainxp:"escort") macros and the $escort_talent var + widget,
   with no base-game edits. Mirrors the proven registration in
   mods/lesbianed/lesbianed macros.js.

   The Twee side gates on (backpage_has_escort:) before calling the skill macros,
   so the mod stays safe if it's ever loaded on a build without GE.stats.
   ============================================================================ */
/* Self-contained styling (own bp- classes, so Backpage never depends on X-Fans' CSS).
   Injected from JS rather than a Twee <style> because CSS { } braces collide with
   Harlowe's collapse markup. */
/* ============================================================================
   HARLOWE READINESS. Every macro-registering block below used to open with
       if (!window.Harlowe || typeof window.Harlowe.macro !== "function") return;
   which is a PERMANENT bail: if the mod's JS ran before Harlowe existed, nothing
   registered and the player got "I can't run the macro 'bp_dosed' because it
   doesn't exist" on every screen that used one. That is exactly what 0.25.1 did -
   mod scripts now evaluate before Harlowe is on window - and because the guard
   returned silently there was no console error to point at it.

   __bpWhenHarlowe runs its callback immediately if Harlowe is already up, and
   otherwise waits for it. Registration is late rather than lost.

   NOTE for the Lesbianed mod, which has an unexplained failure on the same
   version: it calls Harlowe.macro(...) with no guard at all, so the same load
   order would make it THROW rather than silently do nothing. Same root cause,
   louder symptom.
   ============================================================================ */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var waiting = [];
  var timer = null;
  function ready() {
    return !!(window.Harlowe && typeof window.Harlowe.macro === "function");
  }
  function flush() {
    if (!ready()) return false;
    if (timer) { clearInterval(timer); timer = null; }
    var q = waiting.splice(0, waiting.length);
    for (var i = 0; i < q.length; i++) {
      try { q[i](); } catch (e) { console.warn("[Backpage] deferred init failed:", e); }
    }
    return true;
  }
  window.__bpWhenHarlowe = function (fn) {
    if (typeof fn !== "function") return;
    waiting.push(fn);
    if (flush()) return;
    if (!timer) {
      var tries = 0;
      timer = setInterval(function () {
        /* ~30s of patience, then stop burning a timer forever on a build that
           genuinely has no Harlowe. */
        if (flush() || ++tries > 600) { if (timer) { clearInterval(timer); timer = null; } }
      }, 50);
    }
  };
  if (document && document.addEventListener) {
    document.addEventListener("DOMContentLoaded", flush);
  }
})();

(function () {
  "use strict";
  if (typeof document === "undefined") return;
  var css =
    /* ---- app shell -------------------------------------------------------- */
    ".bp-app{max-width:660px;margin:0.3em auto;color:#f2ecff;}" +
    ".bp-head{position:relative;overflow:hidden;background:linear-gradient(135deg,#210d47 0%,#431b7a 55%,#7b3ff2 100%);border:1px solid rgba(200,150,255,0.35);border-radius:14px;padding:0.75em 1em;margin:0 0 0.8em;box-shadow:0 5px 16px rgba(24,8,58,0.55),inset 0 1px 0 rgba(255,255,255,0.16);}" +
    ".bp-head::after{content:'\\1F319';position:absolute;right:0.5em;top:50%;transform:translateY(-50%);font-size:2.6rem;opacity:0.18;pointer-events:none;}" +
    ".bp-title{margin:0;font-size:1.3rem;font-weight:800;color:#fff;letter-spacing:0.02em;text-shadow:0 0 12px rgba(157,78,255,0.8);}" +
    ".bp-title small{font-weight:600;opacity:0.75;font-size:0.62em;letter-spacing:0.06em;text-transform:uppercase;}" +
    ".bp-sub{margin-top:0.15em;font-size:0.82rem;color:#e6d8ff;opacity:0.9;}" +
    ".bp-stats{display:flex;flex-wrap:wrap;gap:0.35em;margin-top:0.55em;}" +
    ".bp-pill{background:rgba(0,0,0,0.3);border:1px solid rgba(200,150,255,0.32);border-radius:999px;padding:0.12em 0.62em;font-size:0.76rem;color:#f0e6ff;white-space:nowrap;}" +
    ".bp-pill b{color:#ffcaf0;font-weight:700;}" +
    /* ---- cards ------------------------------------------------------------- */
    ".bp-card{display:grid;gap:0.3em;border-left:3px solid #8a5cff;background:linear-gradient(180deg,rgba(123,63,242,0.10),rgba(255,255,255,0.03));padding:0.5em 0.8em;border-radius:8px;margin:0.4em 0;font-size:0.95rem;line-height:1.38;transition:background 0.15s ease,transform 0.08s ease;}" +
    ".bp-card:hover{background:linear-gradient(180deg,rgba(123,63,242,0.18),rgba(255,255,255,0.05));}" +
    ".bp-card--req{border-left-color:#ff2d6b;}" +
    ".bp-card-h{font-weight:700;color:#ff8ac0;font-size:1.02rem;}" +
    ".bp-card-x{font-size:0.85rem;opacity:0.92;}" +
    /* ---- inline badges ----------------------------------------------------- */
    ".bp-badge{display:inline-block;font-size:0.72rem;padding:0.05em 0.55em;border-radius:999px;background:rgba(123,63,242,0.25);border:1px solid rgba(160,110,255,0.42);color:#ecdfff;margin:0 0.15em;vertical-align:middle;}" +
    ".bp-badge--warn{background:rgba(255,138,92,0.22);border-color:rgba(255,138,92,0.5);color:#ffd8c8;}" +
    ".bp-badge--cash{background:rgba(45,220,130,0.16);border-color:rgba(45,220,130,0.5);color:#c8ffe0;}" +
    ".bp-empty{display:block;text-align:center;opacity:0.7;padding:1.1em 0.5em;font-style:italic;}" +
    /* ---- program button — neon violet on midnight (its own identity) -------
       Double-class selector (.xcl-prog-btn.xcl-prog-btn--backpage) so this beats the base
       grey `.xcl-prog-btn tw-link` on specificity, not just source order. */
    ".xcl-prog-btn.xcl-prog-btn--backpage tw-link,button.xcl-prog-btn.xcl-prog-btn--backpage{background:linear-gradient(180deg,#7b3ff2 0%,#1e0a44 100%);border-color:#caa8ff;border-style:ridge;color:#fff;text-shadow:1px 1px 0 #0d0524,0 0 8px rgba(157,78,255,0.7);box-shadow:0 3px 0 rgba(15,4,40,0.5),0 5px 14px rgba(90,30,190,0.5),inset 0 1px 0 rgba(220,200,255,0.55),inset 0 0 0 1px rgba(160,110,255,0.4);}" +
    ".xcl-prog-btn.xcl-prog-btn--backpage tw-link::before,button.xcl-prog-btn.xcl-prog-btn--backpage::before{background:linear-gradient(180deg,rgba(200,150,255,0.4) 0%,rgba(40,10,90,0) 100%);}" +
    ".xcl-prog-btn.xcl-prog-btn--backpage tw-link:hover,button.xcl-prog-btn.xcl-prog-btn--backpage:hover{filter:brightness(1.14) saturate(1.18);}" +
    /* ---- Downtown map shell (Phase 1) — bg image drops in later via --bg ------ */
    ".bp-map{position:relative;width:100%;max-width:720px;aspect-ratio:16/10;margin:0.5em auto;border-radius:14px;overflow:hidden;border:1px solid rgba(200,150,255,0.3);box-shadow:inset 0 0 70px rgba(0,0,0,0.55);background:linear-gradient(160deg,#241049 0%,#100722 72%);}" +
    ".bp-map--day{background:linear-gradient(160deg,#7385bd 0%,#c8b6e2 72%);}" +
    ".bp-map[style*='--bg']{background-image:var(--bg);background-size:cover;background-position:center;}" +
    ".bp-hotspot{position:absolute;transform:translate(-50%,-50%);z-index:1;}" +
    ".bp-hotspot tw-link,.bp-hotspot a{display:inline-block;font-size:0.78rem;font-weight:600;padding:0.22em 0.62em;border-radius:999px;background:rgba(18,7,36,0.86);border:1px solid rgba(200,150,255,0.5);color:#f0e6ff;white-space:nowrap;text-decoration:none;box-shadow:0 2px 7px rgba(0,0,0,0.5);}" +
    ".bp-hotspot tw-link:hover,.bp-hotspot a:hover{background:rgba(123,63,242,0.92);border-color:#e6d8ff;}" +
    ".bp-hotspot--locked tw-link,.bp-hotspot--locked a{opacity:0.4;}" +
    ".bp-hotspot--hunt tw-link,.bp-hotspot--hunt a{border-color:#ff8ac0;box-shadow:0 0 8px rgba(255,45,107,0.5),0 2px 7px rgba(0,0,0,0.5);}" +
    /* ---- reputation cells injected into the base .stats-grid (Street Cred + Exposure) ---- */
    ".stats-grid .bp-rep-stat .bp-rep-icon{font-size:1.2rem;line-height:1.15;display:block;text-align:center;}" +
    /* ---- Phase 2 — screening tells list ---- */
    ".bp-tells{margin:0.4em 0 0.15em;padding-left:1.15em;}" +
    ".bp-tells li{margin:0.22em 0;color:#e8dcff;}" +
    /* ---- Phase 5 - Aphrodite Plaza shrine wall ---- */
    ".bp-shrine{margin:0.55em 0;padding:0.5em 0.75em;border-left:3px solid #8a5cff;background:rgba(123,63,242,0.10);border-radius:7px;font-size:0.85rem;}" +
    ".bp-shrine b{color:#ff8ac0;}" +
    ".bp-shrine ul{margin:0.3em 0 0;padding-left:1.1em;}" +
    ".bp-shrine li{margin:0.28em 0;font-style:italic;color:#e8dcff;}";
  try {
    /* Find-or-create + always update, so a hot script reload refreshes the CSS instead of
       being skipped (an old style tag used to block the new rules from ever applying). */
    var st = document.getElementById("backpage-style");
    if (!st) {
      st = document.createElement("style");
      st.id = "backpage-style";
      (document.head || document.documentElement).appendChild(st);
    }
    st.textContent = css;
  } catch (e) {}
})();

/* Street Cred / Corruption / Exposure inside the base stat grid, UNDER the player's balance:
   Street Cred and Corruption sit side by side (half cells, like fitness/intellect), then Exposure
   gets a full-width row of its own (the base marks full rows with `var-col-item`, same as the money
   and identity cells). The base "stats table view" passage has no mod hook, so we insert into its
   DOM instead. Called each turn from the [mod_status] passage via (backpage_inject_rep:); a
   setTimeout(0) waits for the sidebar (incl. .stats-grid) to finish rendering before we touch it. */
(function () {
  "use strict";
  /* Deferred, not bailed. See __bpWhenHarlowe above. */
  var __run = function () {

  /* The base grid positions its cells with CSS `order` (identity 5, fitness 6, ..., money 8), NOT
     DOM order — an unordered insert (order 0) jumps to the top of the grid no matter where the node
     sits. So each cell carries an explicit order: 9/9 puts cred+corr on the row under the balance
     (ties resolve by DOM order, cred first = left), 10 gives Exposure its own full row after. */
  function cell(cls, icon, val, label, fullRow, ord) {
    var d = document.createElement("div");
    d.className = "stat-item border " + (fullRow ? "var-col-item " : "") + "bp-rep-stat " + cls;
    d.title = label;
    d.style.order = String(ord);
    d.innerHTML = '<span class="bp-rep-icon">' + icon + '</span>' +
                  '<div class="stat-value">' + val + '</div>';
    return d;
  }

  window.Harlowe.macro("backpage_inject_rep", function (show, cred, exp, corr) {
    var s = !!show, c = (cred == null ? 0 : cred), e = (exp == null ? 0 : exp), k = (corr == null ? 0 : corr);
    setTimeout(function () {
      try {
        var grid = document.querySelector(".stats-grid");
        if (!grid) return;
        var old = grid.querySelectorAll(".bp-rep-stat");      // clear any stale cells first
        for (var i = 0; i < old.length; i++) old[i].remove();
        if (!s) return;
        var a = cell("bp-cred-stat", "💋", c, "Street Cred", false, 9);   // half, left
        var g = cell("bp-corr-stat", "😈", k, "Corruption", false, 9);    // half, right
        var b = cell("bp-exp-stat", "🕵️", e, "Exposure", true, 10);      // full row of its own
        var money = grid.querySelector(".money-stat");
        var anchor = money ? money.nextSibling : null;
        if (money) {
          grid.insertBefore(a, anchor);
          grid.insertBefore(g, anchor);
          grid.insertBefore(b, anchor);
        } else {
          grid.appendChild(a); grid.appendChild(g); grid.appendChild(b);
        }
      } catch (err) {}
    }, 0);
    return "";
  });
  };
  window.__bpWhenHarlowe(__run);
})();

/* Corruption tier helpers (the payoff layer). Pure lookups — they take the 0–100 corruption value
   as an argument and never touch $backpage, so the JS/Twee state boundary stays clean. */
(function () {
  "use strict";
  /* Deferred, not bailed. See __bpWhenHarlowe above. */
  var __run = function () {
  if (window.GE && window.GE.__backpageCorr === "1.0.0") return;
  window.GE = window.GE || {};
  window.GE.__backpageCorr = "1.0.0";

  function tier(n) {
    n = Number(n) || 0;
    if (n >= 80) return 4;
    if (n >= 60) return 3;
    if (n >= 40) return 2;
    if (n >= 20) return 1;
    return 0;
  }
  var LABELS = ["Composed", "Loosening", "Jaded", "Hardened", "Depraved"];
  var LINES = {
    arrival: [
      "You still feel the eyes on you out here, and part of you shrinks from them.",
      "The strip doesn't rattle you the way it used to. You're learning its rhythm.",
      "You walk the strip like you belong to it now. The shame wore off a while back.",
      "The dark, the money, the men, it's just work now, and you're good at it.",
      "There's nothing out here that can touch you anymore. You stopped keeping score."
    ],
    clockout: [
      "You scrub your hands twice and still feel it. You weren't built for this.",
      "A shift's a shift. You're getting used to what they think they can get away with.",
      "You pocket the tips and don't waste a second on how you earned them.",
      "Hands, comments, whatever, it barely lands now. It all spends the same.",
      "You'd have been disgusted, once. Now you just count it."
    ],
    hole: [
      "Your stomach turns as you kneel. God, the things rent makes you do.",
      "You tell yourself it's just a wall and a mouth. It's getting easier to believe.",
      "No faces, no names, no feelings. Just fast, filthy money, and you don't flinch.",
      "You've done this enough that there's a rhythm to it. You barely think anymore.",
      "The wall, the dark, the strangers, none of it means a thing. You're past shame."
    ]
  };
  window.Harlowe.macro("backpage_corr_tier", function (n) { return tier(n); });
  window.Harlowe.macro("backpage_corr_label", function (n) { return LABELS[tier(n)]; });
  window.Harlowe.macro("backpage_corr_line", function (ctx, n) {
    var arr = LINES[String(ctx)] || LINES.arrival;
    return arr[tier(n)] || arr[0];
  });
  };
  window.__bpWhenHarlowe(__run);
})();

(function () {
  "use strict";
  /* Deferred, not bailed. See __bpWhenHarlowe above. */
  var __run = function () {
  if (window.GE && window.GE.__backpageSkill === "1.0.0") return;
  window.GE = window.GE || {};
  window.GE.__backpageSkill = "1.0.0";

  // Standard XP-to-level curve (same shape LESBIANED uses).
  var XP_STANDARD = new Map([
    [0, 0], [1, 15], [2, 65], [3, 175], [4, 360],
    [5, 580], [6, 850], [7, 1150], [8, 1500], [9, 1900]
  ]);

  var ESCORT_SKILL = {
    name: "escort",
    id: "escort_talent",
    label: "Escort",
    emoji: "💋",
    initialLevel: 1,
    daysBeforeDecay: 14
  };

  var _statsApi = (window.GE && window.GE.stats) || null;
  var _useBaseStats = !!(_statsApi &&
    typeof _statsApi.register === "function" &&
    typeof _statsApi.registerXpCurve === "function");

  if (_useBaseStats) {
    try { _statsApi.registerXpCurve("backpage_standard", XP_STANDARD); }
    catch (e) { console.warn("[Backpage] registerXpCurve failed:", e); }
    try {
      _statsApi.register({
        name: ESCORT_SKILL.name,
        id: ESCORT_SKILL.id,
        xpCurve: "backpage_standard",
        initialLevel: ESCORT_SKILL.initialLevel,
        daysBeforeDecay: ESCORT_SKILL.daysBeforeDecay,
        emoji: ESCORT_SKILL.emoji,
        label: ESCORT_SKILL.label,
        // $skill_check labels the payout may feed to (gainxp:), mapped to the skill.
        aliases: ["escort", "escorting", ESCORT_SKILL.label]
      });
    } catch (e) {
      console.warn("[Backpage] GE.stats.register failed for escort:", e);
    }
  }

  /* Lets the Twee side check whether the escort skill macros are available before
     calling (gain_escort:)/(get_escort:). True on base 0.25+. */
  window.Harlowe.macro("backpage_has_escort", function () { return _useBaseStats; });

  /* True when the player is currently presenting as a transformed woman. This is the mod's RELIABLE
     signal for every "female content" gate (dosing, escort work, Frontpage dating). We deliberately do
     NOT use the base (is_fem:): its determineGender falls back to the masculinity stat when the gender
     fields are unset (macros.js), so a reverted male with low masculinity (masc < 30) is mis-read as
     FEMALE. We read $character's "gender" DIRECTLY — the pill system sets it "female" on take
     (pills/take pill.twee) and "male" on expiry (pills/duration.twee), with no masculinity fallback and
     no staleness (it flips both ways). Fall back to $pill_taken only if the field is somehow unset. */
  window.Harlowe.macro("bp_dosed", function () {
    try {
      var ch = window.Harlowe.variable("$character");
      var g = (ch && typeof ch.get === "function") ? ch.get("gender") : null;
      /* ONLY an explicit "female" counts as dosed. "male" (or anything unreadable) → false, so we block
         female-only work + offer the pill. We deliberately DON'T fall back to $pill_taken: it can go stale
         at a pill id after a revert (confirmed on a save whose $character's "gender" was "male" but whose
         $pill_taken still held a pill), which let a male player keep working. The gender field flips both
         ways (female on take, male on expiry) so it's the authoritative signal. */
      return typeof g === "string" && g.toLowerCase() === "female";
    } catch (e) {
      return false;
    }
  });

  /* ------------------------------------------------------------------
     Small pure-lookup macros used by the Twee UI. Side-effect free (they
     never touch $backpage), so JS is safe here — all state writes stay in
     Twee to avoid the dual-writer datamap corruption X-Fans hit. Returned
     strings are markup-free (emoji + words only) so (print:) can't misparse.
   * ------------------------------------------------------------------ */
  function H(x) { return (x == null) ? "" : String(x); }

  window.Harlowe.macro("backpage_act_label", function (act) {
    var a = H(act);
    return a === "bj" ? "💋 Blowjob" : a === "sex" ? "🛏️ Sex" : a === "gfe" ? "🌹 GFE" : "Booking";
  });

  window.Harlowe.macro("backpage_slot_label", function (slot) {
    var s = H(slot);
    return s === "morning" ? "Morning" : s === "daytime" ? "Daytime" : s === "evening" ? "Evening" : s;
  });

  /* Relative-day label, e.g. "(tomorrow)". (day, currentDay). Parens are literal here —
     Harlowe only treats "(name:" as a macro, so "(today)" prints as text. */
  window.Harlowe.macro("backpage_when", function (day, curday) {
    var d = Number(day) - Number(curday);
    if (!isFinite(d)) return "";
    if (d < 0) return "(overdue)";
    if (d === 0) return "(today)";
    if (d === 1) return "(tomorrow)";
    return "(in " + d + " days)";
  });

  window.Harlowe.macro("backpage_arch_generosity", function (arch) {
    var g = { gentleman: 1.3, sugar_daddy: 1.8, chad: 0.9, fuckboy: 0.7, nerd: 1.1, dom: 1.0 };
    var v = g[H(arch)];
    return (typeof v === "number") ? v : 1.0;
  });

  window.Harlowe.macro("backpage_arch_offermult", function (arch) {
    var o = { gentleman: 1.05, sugar_daddy: 1.25, chad: 0.9, fuckboy: 0.8, nerd: 1.0, dom: 1.0 };
    var v = o[H(arch)];
    return (typeof v === "number") ? v : 1.0;
  });

  /* ------------------------------------------------------------------
     SLOT-AWARE TIME WORDS. A booking is daytime OR evening, so any line that
     names the time of day has to ask instead of assuming. Everything below
     that mentions a time reads its word from here.
     Every consumer takes the slot as a trailing, OPTIONAL argument and falls
     back to the evening wording, so a caller that doesn't pass one (the street
     night gigs, which are always after dark) behaves exactly as it always has.
   * ------------------------------------------------------------------ */
  function bpTime(slot) {
    var day = H(slot) === "daytime";
    return {
      /* "the whole ___", "close the ___", "your date for the ___" */
      span: day ? "afternoon" : "evening",
      /* "the start of the ___", "the ___ finds its rhythm", "the ___ is far from over" */
      period: day ? "afternoon" : "night",
      /* "pampered ___", "you understand what ___ is" */
      when: day ? "today" : "tonight",
      /* the air he walks you out into */
      air: day ? "warm afternoon air" : "cool night air"
    };
  }

  /* One-line, in-character request blurb. arch-flavoured, lightly act-aware,
     and slot-aware so a daytime booking never advertises an evening.
     Kept free of () [] {} * _ ` so it renders safely inside (print:). */
  window.Harlowe.macro("backpage_arch_blurb", function (arch, act, slot) {
    var a = H(arch), k = H(act), T = bpTime(slot);
    var want = k === "bj" ? "just need that mouth of yours" : k === "sex" ? "want you in my bed" : "want the whole " + T.span + " with you";
    var banks = {
      gentleman: ["Saw your profile, you seem lovely. I'd treat you right, I promise.", "Looking for good company and a good time. I " + want + "."],
      chad: ["heard you're the best in town. prove it 😏", "you're hot. i " + want + ", let's not overthink it."],
      fuckboy: ["yo you free? tryna keep it quick and cheap ngl", "hmu, i " + want + " but i'm not tryna break the bank"],
      nerd: ["um hi, i've never done this before... you seem really nice though.", "i saved up for this. i " + want + ", if that's okay."],
      sugar_daddy: ["Money's no object, sweetheart. Show me a good time and I'll make it worth every minute.", "I spoil the girls who spoil me. I " + want + "."],
      dom: ["You'll do as you're told and you'll like it. I " + want + ".", "I run the show. Behave and there's a fat tip in it."]
    };
    var list = banks[a] || ["Interested in booking you. I " + want + "."];
    // Vary without breaking determinism concerns — this is generated once and stored.
    var i = Math.floor(Math.random() * list.length);
    return list[i] || list[0];
  });

  /* Intro-scene greeting when the player arrives, per archetype. Markup-free. */
  window.Harlowe.macro("backpage_intro_greeting", function (arch, slot) {
    var T = bpTime(slot);
    var banks = {
      gentleman: [
        "He stands the moment you walk in, offering a warm, slightly nervous smile. \"You look stunning. Thank you for coming, really.\"",
        "He crosses to meet you, taking your coat like a gentleman. \"I'm so glad you're here. Can I get you anything?\"",
        "He rises with an old-fashioned little bow of the head. \"There you are. You're even lovelier in person.\""
      ],
      chad: [
        "He looks you up and down and smirks. \"Damn. Yeah, you'll do just fine.\"",
        "He's shirtless, mid-pushup show-off, and grins as you enter. \"Right on time. Lock the door, babe.\"",
        "He tosses his phone aside and spreads his arms across the headboard. \"Finally. C'mere and let me get a proper look.\""
      ],
      fuckboy: [
        "He barely glances up from his phone. \"Sup. Let's make this quick, yeah?\"",
        "He's sprawled on the bed, one arm behind his head. \"You're hot, cool. Get over here.\"",
        "He gives you a lazy once-over and a smirk. \"Not bad. Alright, clothes off. Let's go.\""
      ],
      nerd: [
        "He fidgets, cheeks going red. \"H-hi. Wow. You're... you're even prettier than your photos.\"",
        "He nearly knocks over the lamp scrambling to his feet. \"Sorry! Hi. God, sorry. You're really here.\"",
        "He wipes his palms on his jeans before offering a hand, then thinks better of it. \"Um. Hi. I'm really glad you came.\""
      ],
      sugar_daddy: [
        "He swirls a glass of something expensive. \"There she is. Come here, let me look at you, gorgeous.\"",
        "He doesn't get up, just gestures grandly at the suite. \"Make yourself comfortable, darling. The " + T.period + "'s already paid for.\"",
        "He smiles like he owns the room, because he does. \"Beautiful. Absolutely worth every cent. Sit with me a moment.\""
      ],
      dom: [
        "He watches you cross the room, unhurried. \"Good. You're on time. I like that.\"",
        "He's seated, composed, and lets the silence stretch before he speaks. \"Close the door. Come stand where I can see you.\"",
        "He looks up slowly from the chair, gaze steady. \"On time and dressed as asked. We'll get along.\""
      ]
    };
    var list = banks[String(arch)] || ["He looks up as you arrive and gives an appreciative nod."];
    return list[Math.floor(Math.random() * list.length)] || list[0];
  });

  /* What he's in the mood for, a line of anticipation. Act-aware and slot-aware. Markup-free. */
  window.Harlowe.macro("backpage_intro_mood", function (arch, act, slot) {
    var isBj = String(act) === "bj", T = bpTime(slot);
    var banks = {
      gentleman: isBj
        ? "\"I've thought about this all week,\" he admits, a little shy. \"I just need to feel wanted for a while.\""
        : "\"I don't want it rushed,\" he says softly. \"I want to take our time. Is that alright?\"",
      chad: isBj
        ? "\"Get on your knees and show me what that mouth does,\" he says, already unbuckling. \"I've got high standards.\""
        : "\"I'm gonna wreck you, just so you know,\" he grins, cracking his neck. \"Hope you can keep up.\"",
      fuckboy: isBj
        ? "\"Just need to bust real quick,\" he says, thumbing his waistband. \"Use your mouth, don't overthink it.\""
        : "\"Bed. Now. I'm already hard,\" he says flatly, kicking off his shoes.",
      nerd: isBj
        ? "\"I, um... I've never had someone do that,\" he confesses, ears burning. \"You'll go easy? Please?\""
        : "\"I don't really know what I'm doing,\" he blurts, then winces. \"Will you... will you show me?\"",
      sugar_daddy: isBj
        ? "\"Come warm me up, sweetheart,\" he says, patting his thigh. \"Slow. Let an old man enjoy the view.\""
        : "\"I want to be pampered " + T.when + ",\" he says, loosening his tie. \"Make me feel like a king and there's extra in it.\"",
      dom: isBj
        ? "\"You'll take it at my pace, hands behind your back,\" he says evenly. \"Look up at me the whole time.\""
        : "\"You do as you're told " + T.when + ",\" he says, unhurried. \"Follow my lead and you'll enjoy yourself. Fight it and you won't.\""
    };
    return banks[String(arch)] || (isBj ? "He makes it clear what he wants from your mouth." : "He makes it clear he wants you in that bed.");
  });

  /* A short bit of small talk if the player chooses to chat first. Markup-free. */
  window.Harlowe.macro("backpage_intro_chat", function (arch, slot) {
    var day = H(slot) === "daytime";
    var banks = {
      gentleman: [
        "You make easy conversation. He's genuinely charming, and whatever nerves he had melt away.",
        "He asks about your " + (day ? "day" : "evening") + " and actually listens to the answer. It's oddly sweet for what this is."
      ],
      chad: [
        "He brags about his car, his gym numbers, himself. You nod along and let him feel like a king.",
        "You laugh at the right beats and stroke his ego, and he preens, thoroughly warmed up."
      ],
      fuckboy: [
        "He's not much for talk, but a little attention has him grinning despite himself.",
        "You tease him and he perks up, deciding maybe you're worth slowing down for. A little."
      ],
      nerd: [
        "A few kind words and he opens right up, hanging on your every reply. He's sweet, really.",
        "You put him at ease and the shaking in his hands settles. He beams at you, disarmed."
      ],
      sugar_daddy: [
        "He tells stories over his drink and slips you a compliment with every one. He loves being listened to.",
        "You ask about his work and he glows, topping up your glass, thoroughly charmed by your attention."
      ],
      dom: [
        "He asks pointed questions and watches how you answer. You get the sense you just passed a test.",
        "You hold his gaze and answer plainly. A flicker of approval crosses his face. Good."
      ]
    };
    var list = banks[String(arch)] || ["You chat for a bit and warm him up."];
    return list[Math.floor(Math.random() * list.length)] || list[0];
  });

  /* A flirtier warm-up beat — the player leans into the tension before starting. Markup-free. */
  window.Harlowe.macro("backpage_intro_tease", function (arch) {
    var banks = {
      gentleman: ["You step in close and let your fingers trail his collar. He swallows hard, the gentleman in him warring with the want."],
      chad: ["You bite your lip and let your eyes drop, feeding his ego. \"Yeah,\" he breathes, \"you know exactly what you're doing.\""],
      fuckboy: ["You lean in until your lips almost brush his ear, then pull back with a smirk. For once, he's the one chasing."],
      nerd: ["You take his trembling hand and press it to your hip. He makes a small, strangled sound, utterly undone."],
      sugar_daddy: ["You perch on the arm of his chair and let the moment simmer. \"Oh, you're trouble,\" he chuckles, delighted."],
      dom: ["You lower your eyes and wait, letting him set the pace. His mouth curves. \"...Good. You learn fast.\""]
    };
    var list = banks[String(arch)] || ["You let the tension build, and he leans in, wanting."];
    return list[Math.floor(Math.random() * list.length)] || list[0];
  });

  /* ---------------------------------------------------------------------
     GFE (girlfriend-experience) date. Each date approach maps to a "trait";
     each archetype likes/dislikes certain traits, so reading the man is the
     game. Fit (+2 liked / +1 neutral / -1 disliked) accrues into rapport,
     which boosts the final payout. Reaction lines + stage narration are
     per-archetype. All strings are markup-free (quotes render fine via print).
   * --------------------------------------------------------------------- */
  var GFE = {
    gentleman: {
      likes: ["attentive", "sweet"], dislikes: ["forward", "confident"],
      good: [
        "He leans in, hanging on your words. \"I could listen to you all {SPAN},\" he says, and means it.",
        "His whole face warms. \"You're easy to talk to. I hadn't realised how much I needed a{PERIOD_ARTICLE} {PERIOD} like this.\"",
        "He covers your hand with his for just a second, courtly and sincere. You've genuinely charmed him."
      ],
      bad: [
        "He keeps his courteous smile, but you feel the warmth cool a degree.",
        "That lands wrong; he sits back, a little more reserved, and reaches for his water.",
        "\"...Ah,\" he says politely, and something gentle in him closes off."
      ],
      ok: [
        "He nods along, clearly enjoying your company.",
        "\"This is nice,\" he says softly, and lets a comfortable quiet settle."
      ]
    },
    chad: {
      likes: ["flirty", "confident"], dislikes: ["sweet", "deferential"],
      good: [
        "He grins, delighted you can keep up. \"Okay, I actually like you.\"",
        "He laughs, loud and real, eyes lighting up. You're matching his energy shot for shot.",
        "\"Damn, you've got a mouth on you,\" he says, thoroughly into it. \"I'm into it.\""
      ],
      bad: [
        "His eyes drift to the room; you're losing him.",
        "He smirks, unimpressed (too soft for his taste), and checks who else is at the bar.",
        "\"Cute,\" he says flatly, already half-bored."
      ],
      ok: [
        "He shrugs, into it enough, and orders another round.",
        "He talks over you a little, but he's enjoying himself."
      ]
    },
    fuckboy: {
      likes: ["flirty", "forward"], dislikes: ["attentive", "sweet"],
      good: [
        "He smirks, openly turned on. \"Damn, you don't waste time.\"",
        "He leans in fast, hand finding your knee, hooked and impatient for more.",
        "\"Okay, yeah,\" he breathes, grinning. \"You get it. Finally, someone who gets it.\""
      ],
      bad: [
        "He fidgets, already bored of the talking, and cranes to watch the game on the TV.",
        "He checks his phone; you're moving way too slow for him.",
        "\"Uh huh,\" he says, not listening, thumbing through his notifications."
      ],
      ok: [
        "He plays along, half-interested, eyes flicking to your mouth.",
        "\"Sure, sure,\" he says, mostly waiting for the part he actually paid for."
      ]
    },
    nerd: {
      likes: ["sweet", "attentive"], dislikes: ["confident", "forward"],
      good: [
        "He blushes to his ears. \"Wow, um... thank you, really. Nobody ever asks me that.\"",
        "He relaxes and opens right up, rambling happily, glowing under your warmth.",
        "\"I, uh... I'm having the best {PERIOD},\" he admits, and can't stop smiling at the table."
      ],
      bad: [
        "He flusters and clams up, overwhelmed, and stares hard at his drink.",
        "He goes quiet, plainly intimidated (too much, too fast), and shrinks in his seat.",
        "\"Oh... okay, um...\" He loses his thread completely, mortified."
      ],
      ok: [
        "He smiles nervously, having a lovely time in his own shy way.",
        "He laughs at his own joke, then apologises for it, endearingly."
      ]
    },
    sugar_daddy: {
      likes: ["attentive", "deferential"], dislikes: ["forward"],
      good: [
        "He preens, waving for another bottle of something expensive. \"Now THIS is a{SPAN_ARTICLE} {SPAN}.\"",
        "He beams at being listened to and slides his card to the waiter without a glance at the bill.",
        "\"Good girl,\" he chuckles, patting the seat beside him. \"You know exactly how to treat a man.\""
      ],
      bad: [
        "He raises an eyebrow, expecting to be catered to a touch more than that.",
        "He seems faintly put out. He prefers to lead, and to be admired for it.",
        "\"Mm,\" he says, cooling, and lets a silence stretch that you're clearly meant to fill."
      ],
      ok: [
        "He tells another story about a deal he closed, thoroughly content with his audience.",
        "He swirls his glass, pleased enough, and orders you something you didn't ask for."
      ]
    },
    dom: {
      likes: ["deferential", "sweet"], dislikes: ["confident", "forward"],
      good: [
        "He watches you with quiet approval. \"Good. I like how you carry yourself.\"",
        "A slow, pleased smile spreads across his face. You're playing this exactly how he likes.",
        "\"There it is,\" he murmurs, gaze steady on you. \"You understand what {WHEN} is.\""
      ],
      bad: [
        "His jaw tightens a fraction. He doesn't love being challenged.",
        "He gives you a long, flat look, unmoved by the front you're putting up.",
        "\"Careful,\" he says quietly, and the temperature at the table drops."
      ],
      ok: [
        "He nods, measuring you, satisfied enough for now.",
        "He lets you talk, watchful, filing away every answer."
      ]
    }
  };

  function gfeFit(arch, trait) {
    var a = GFE[arch] || {};
    if ((a.likes || []).indexOf(trait) >= 0) return 2;
    if ((a.dislikes || []).indexOf(trait) >= 0) return -1;
    return 1;
  }
  /* Fit → chemistry swing. Liked +14, neutral +5, disliked −12. Start is 50; three misreads
     drop you under the 15 fail line, three good reads push you toward a high-satisfaction start. */
  function chemDelta(arch, trait) {
    var f = gfeFit(arch, trait);
    return f >= 2 ? 14 : (f < 0 ? -12 : 5);
  }
  window.Harlowe.macro("backpage_gfe_fit", function (arch, trait) { return gfeFit(String(arch), String(trait)); });
  window.Harlowe.macro("backpage_gfe_chem_delta", function (arch, trait) { return chemDelta(String(arch), String(trait)); });
  /* The GFE reaction banks are a static object built once at load, so their time-of-day
     words can't be interpolated at definition time. They carry {SPAN}/{PERIOD}/{WHEN}
     tokens instead, resolved against the booking's slot on the way out. */
  function bpResolveTime(str, slot) {
    var T = bpTime(slot);
    /* *_ARTICLE tokens sit right after a bare "a", so "a{PERIOD_ARTICLE} {PERIOD}"
       renders "a night" but "an afternoon". */
    return H(str)
      .replace(/\{SPAN_ARTICLE\}/g, /^[aeiou]/i.test(T.span) ? "n" : "")
      .replace(/\{PERIOD_ARTICLE\}/g, /^[aeiou]/i.test(T.period) ? "n" : "")
      .replace(/\{SPAN\}/g, T.span)
      .replace(/\{PERIOD\}/g, T.period)
      .replace(/\{WHEN\}/g, T.when)
      .replace(/\{AIR\}/g, T.air);
  }

  window.Harlowe.macro("backpage_gfe_line", function (arch, trait, slot) {
    var a = GFE[String(arch)] || {}; var f = gfeFit(String(arch), String(trait));
    var bank = f >= 2 ? a.good : (f < 0 ? a.bad : a.ok);
    bank = (bank && bank.length) ? bank : ["He seems into it."];
    return bpResolveTime(bank[Math.floor(Math.random() * bank.length)] || bank[0], slot);
  });

  function gfeVenue(arch) {
    return ({
      gentleman: "a quiet, candlelit restaurant", chad: "a buzzing rooftop bar",
      fuckboy: "a loud dive bar", nerd: "a cozy little cafe",
      sugar_daddy: "the best table in an exclusive restaurant", dom: "an intimate, low-lit lounge"
    })[arch] || "a nice little bar";
  }
  window.Harlowe.macro("backpage_gfe_venue", function (arch) { return gfeVenue(String(arch)); });

  /* Centre background image for the date, per venue — the mod's own art under
     img/scenes/backpage/dates/ (paths are relative to img/, same convention as base `places/…`). */
  function gfeVenueImg(arch) {
    return ({
      gentleman: "scenes/backpage/dates/restaurant_fine.jpg",   // quiet, candlelit
      chad: "scenes/backpage/dates/bar_rooftop.jpg",            // buzzing rooftop bar
      fuckboy: "scenes/backpage/dates/bar_dive.jpg",            // loud dive bar
      nerd: "scenes/backpage/dates/cafe_cozy.jpg",              // cozy cafe
      sugar_daddy: "scenes/backpage/dates/restaurant_lux.jpg",  // exclusive restaurant
      dom: "scenes/backpage/dates/lounge_dim.jpg"               // intimate, low-lit lounge
    })[arch] || "scenes/backpage/dates/bar_rooftop.jpg";
  }
  window.Harlowe.macro("backpage_gfe_venue_img", function (arch) { return gfeVenueImg(String(arch)); });

  window.Harlowe.macro("backpage_gfe_narration", function (arch, stage, slot) {
    var a = String(arch), s = Number(stage), v = gfeVenue(a), T = bpTime(slot);
    if (s === 1) {
      var arrive = ({
        gentleman: "He stands as you arrive and pulls out your chair, warm and attentive.",
        chad: "He's already got a drink going and looks you over with an approving grin.",
        fuckboy: "He barely glances up from his phone at first, then does a double-take.",
        nerd: "He shoots to his feet, nearly knocking his glass over, cheeks going pink.",
        sugar_daddy: "He rises with easy, moneyed confidence and kisses the back of your hand.",
        dom: "He watches you cross the room without getting up, gaze steady and unhurried."
      })[a] || "He waves you over to the table.";
      return "He's booked the whole " + T.span + " with you and taken you to " + v + ". " + arrive + " How do you play the start of the " + T.period + "?";
    }
    if (s === 2) {
      var mid = ({
        gentleman: "He's a genuine, easy conversationalist, plainly enjoying your company.",
        chad: "He talks himself up between sips, testing whether you can volley it back.",
        fuckboy: "He keeps steering things toward what happens later, impatient.",
        nerd: "He gets adorably animated once he relaxes, rambling about the things he loves.",
        sugar_daddy: "He holds court over the wine list, loving an audience for his stories.",
        dom: "He asks pointed, unhurried questions and watches exactly how you answer."
      })[a] || "The conversation ebbs and flows.";
      return "Drinks arrive and the " + T.period + " finds its rhythm. " + mid + " How do you handle him over drinks?";
    }
    var late = ({
      gentleman: "He walks you out into the " + T.air + ", a hand resting lightly at your back.",
      chad: "He's covered the tab and is already grinning like he knows how this ends.",
      fuckboy: "He's counting the minutes now, hand creeping toward your thigh.",
      nerd: "He works up the nerve to tell you it's the best " + T.period + " he's had in ages.",
      sugar_daddy: "He murmurs that the " + T.span + " needn't end here, if you're willing.",
      dom: "He leans in close, voice low, and tells you the " + T.period + " is far from over."
    })[a] || "The " + T.period + " winds down, the tension unmistakable.";
    return late + " He suggests heading back to his place. How do you close the " + T.span + "?";
  });

  /* ---------------------------------------------------------------------
     THE SIGNATURE MOMENT (beat 3). One archetype-defining set piece where the
     right read banks a big chemistry swing plus a bonus — cash, a gift, or him
     asking to see you again (a regular). Three approaches map to a hidden tier
     (win/ok/fail); the slot→tier order varies per archetype so the winning line
     isn't always in the same place. All strings markup-free.
   * --------------------------------------------------------------------- */
  var SIG = {
    gentleman: {
      intro: "Over dessert he sets down his fork. \"I should be honest,\" he says quietly. \"I don't usually do this. It's been a lonely stretch, and {WHEN} has meant more to me than I expected.\" He searches your face, suddenly unguarded.",
      slots: [
        { label: "Listen kindly and tell him it's alright", tier: "ok" },
        { label: "Meet his honesty with open, real warmth", tier: "win" },
        { label: "Lighten the heavy moment with a joke", tier: "fail" }
      ],
      lines: {
        win: "You meet his honesty with real tenderness, and something in him lets go. \"...Thank you,\" he breathes. \"I didn't expect to feel this {WHEN}.\" He looks at you like you've hung the moon.",
        ok: "You listen kindly and say the gentle, right things. He smiles, grateful, though the moment stays soft and careful.",
        fail: "You laugh it off to lift the mood, but you've misread him. He nods and retreats, politely, back behind his manners. The warmth is gone."
      },
      bonus: 40, regular: true
    },
    chad: {
      intro: "He leans back, cocky grin spreading. \"Real talk: I don't think you can actually keep up with me. Go on. Prove me wrong, right here.\" His eyes glint; it's a dare, and he's loving it.",
      slots: [
        { label: "Go soft and demure, let him win", tier: "fail" },
        { label: "Banter back, hold your own", tier: "ok" },
        { label: "Fire it right back and one-up him", tier: "win" }
      ],
      lines: {
        win: "You throw it right back, sharper than he saw coming, and he barks a delighted laugh. \"Okay. OKAY. Damn, I LIKE you.\" He's completely hooked now.",
        ok: "You banter back, holding your own. He nods, entertained, still keeping score.",
        fail: "You go soft and demure, and his grin flickers. \"...Huh. Thought you had more fight in you.\" He's cooling off fast."
      },
      bonus: 50, regular: false
    },
    fuckboy: {
      intro: "He drops his voice, hand sliding onto your thigh under the table. \"Screw the drinks. There's a bathroom right there. You and me, five minutes. You game or not?\" His grin is pure trouble.",
      slots: [
        { label: "Lean in and promise him 'later'", tier: "ok" },
        { label: "Try to slow him right down", tier: "fail" },
        { label: "Grab him and lead the way yourself", tier: "win" }
      ],
      lines: {
        win: "You grab a fistful of his shirt and pull, leading HIM, not the other way around. His eyes go wide. \"Oh, fuck yeah.\" He's obsessed, trailing after you like a dog.",
        ok: "You lean in close and breathe \"...patience,\" letting the promise hang. He groans, wound up, but grinning.",
        fail: "You try to slow him down and watch him deflate, attention already drifting. \"...Right. Whatever.\" You're losing him."
      },
      bonus: 30, regular: false
    },
    nerd: {
      intro: "He fumbles in his jacket and slides a small, clumsily wrapped box across the table, not quite meeting your eyes. \"I, um... I saw this and thought of you. It's dumb, probably. You don't have to...\" He trails off, ears burning.",
      slots: [
        { label: "Open it with real care and thank him softly", tier: "win" },
        { label: "Thank him warmly and set it aside", tier: "ok" },
        { label: "Tease him for being such a softie", tier: "fail" }
      ],
      lines: {
        win: "You open it with real care and let him see it land. When you thank him, soft and genuine, he lights up like you've made his whole year. \"You... you like it? Really?\" He's yours.",
        ok: "You thank him warmly and he beams, thrilled you accepted it at all.",
        fail: "You tease him about the gift and watch him wilt, mortified, mumbling it was a stupid idea. The {SPAN}'s little magic dims."
      },
      bonus: 45, regular: true
    },
    sugar_daddy: {
      intro: "He signals, and a velvet tray of glittering options appears at the table. \"Pick something,\" he says, waving a lazy hand. \"Anything that catches your eye. Humor an old man. Spoiling beautiful company is the whole point.\"",
      slots: [
        { label: "Wave it off — you don't need anything", tier: "fail" },
        { label: "Let him spoil you, gracious and delighted", tier: "win" },
        { label: "Choose something small and modest", tier: "ok" }
      ],
      lines: {
        win: "You let him spoil you, gracious, delighted, never grabby, and he positively glows. \"There. Perfect. THAT'S how it's done.\" Being generous for you is his favourite thing in the world.",
        ok: "You choose something modest, and he chuckles at your restraint, pleased enough to indulge you anyway.",
        fail: "You wave the gift away, insisting you don't need anything, and you've fumbled his entire love language. \"...Suit yourself,\" he says, visibly deflated."
      },
      bonus: 120, regular: true
    },
    dom: {
      intro: "He catches your wrist as you reach for your glass. \"New rule,\" he says, calm and certain. \"You don't drink until I say so. Let's see if you can follow a simple instruction.\" He sits back and watches, waiting.",
      slots: [
        { label: "Comply, a little shy", tier: "ok" },
        { label: "Set your hand in your lap and hold his gaze", tier: "win" },
        { label: "Roll your eyes and drink anyway", tier: "fail" }
      ],
      lines: {
        win: "You set your hand back in your lap and hold his gaze, obedient and composed. Slow approval spreads across his face. \"Good girl. Very good.\" He's thoroughly, quietly pleased.",
        ok: "You comply, a little shy, and he nods, satisfied you know your place in the game.",
        fail: "You roll your eyes and drink anyway. His expression goes flat and cold. \"...I see.\" You've failed the one test that mattered to him."
      },
      bonus: 70, regular: false
    }
  };
  function sigOf(arch) { return SIG[arch] || SIG.gentleman; }
  function sigSlot(arch, slot) {
    var s = sigOf(arch).slots; var i = (Number(slot) || 1) - 1;
    return s[i] || s[0];
  }
  /* NOTE: sig_label / sig_tier take `slot` meaning the CHOICE index (1-3), which is a
     different thing entirely from the booking's time-of-day slot. The two prose macros
     below take the time slot as `tslot` so the two can never be mistaken for each other. */
  window.Harlowe.macro("backpage_gfe_sig_intro", function (arch, tslot) { return bpResolveTime(sigOf(String(arch)).intro, tslot); });
  window.Harlowe.macro("backpage_gfe_sig_label", function (arch, slot) { return sigSlot(String(arch), slot).label; });
  window.Harlowe.macro("backpage_gfe_sig_tier", function (arch, slot) { return sigSlot(String(arch), slot).tier; });
  window.Harlowe.macro("backpage_gfe_sig_line", function (arch, tier, tslot) {
    var L = sigOf(String(arch)).lines || {}; return bpResolveTime(L[String(tier)] || L.ok || "", tslot);
  });
  window.Harlowe.macro("backpage_gfe_sig_bonus", function (arch) { return sigOf(String(arch)).bonus || 0; });
  window.Harlowe.macro("backpage_gfe_sig_regular", function (arch) { return !!sigOf(String(arch)).regular; });

  /* Date collapses (chemistry ≤ 15). He gives up on the night — archetype-flavoured. */
  window.Harlowe.macro("backpage_gfe_fail_line", function (arch, slot) {
    var banks = {
      gentleman: "He sets down his napkin with a sad, courteous finality. \"I think this was a lovely idea that simply isn't working. Forgive me.\" He quietly signals for the bill, his alone.",
      chad: "He's already standing, pulling on his jacket. \"Yeah, this ain't it. No offense. Actually, some offense.\" He's gone before you finish your sentence.",
      fuckboy: "\"Nah, I'm good,\" he says, tossing cash down for his own drink. \"This is boring. Catch you never.\" He's out the door, thumbing his phone.",
      nerd: "He's gone very quiet and small. \"I, um... I think I should go. Sorry. This was a mistake.\" He won't look at you as he shuffles out.",
      sugar_daddy: "He checks his watch pointedly. \"You're not quite what I was after, sweetheart.\" He stands, buttons his jacket, and leaves you at the table.",
      dom: "\"We're done,\" he says simply, rising. No heat, no argument, just a man who's lost interest. \"You can see yourself out.\""
    };
    return banks[String(arch)] || "He makes a flat excuse, settles his own tab, and leaves. The " + bpTime(slot).period + "'s over.";
  });
  };
  window.__bpWhenHarlowe(__run);
})();

/* Phase 1 — The Look. Reads the equipped outfit's sluttiness into a tier (1 classy / 2 mid /
   3 trashy), used to match clientele to a venue and to scale exposure gain. Read-only — never
   writes Harlowe vars (avoids the JS/Twee dual-writer trap). */
(function () {
  "use strict";
  /* Deferred, not bailed. See __bpWhenHarlowe above. */
  var __run = function () {
  if (window.GE && window.GE.__backpagePhase1) return;
  window.GE = window.GE || {};
  window.GE.__backpagePhase1 = "1";
  window.Harlowe.macro("backpage_look_tier", function () {
    try {
      var o = window.Harlowe.variable("$outfit");
      var slut = (o instanceof Map && typeof o.get("sluttiness") === "number") ? o.get("sluttiness") : 5;
      return slut >= 7 ? 3 : (slut >= 4 ? 2 : 1);
    } catch (e) { return 2; }
  });
  };
  window.__bpWhenHarlowe(__run);
})();

/* Phase 2 — night-loop client screening.
   danger() = a bad-client propensity per archetype. tells() = the read the player gets, built once
   at roll time as a <ul> string. Escort skill scales how many of the hidden cop/bad "tells" surface
   (low skill -> you miss them and walk into the trap). Read-only — no Harlowe var writes. */
(function () {
  "use strict";
  /* Deferred, not bailed. See __bpWhenHarlowe above. */
  var __run = function () {
  if (window.GE && window.GE.__backpagePhase2) return;
  window.GE = window.GE || {};
  window.GE.__backpagePhase2 = "1";
  function H(x) { return x == null ? "" : String(x); }

  window.Harlowe.macro("backpage_client_danger", function (arch) {
    var d = { gentleman: 0, nerd: 0, sugar_daddy: 1, dom: 2, chad: 2, fuckboy: 3 };
    var v = d[H(arch)];
    return (typeof v === "number") ? v : 1;
  });

  var VIBE = {
    gentleman:  ["Well-dressed, easy smile, meets your eye.", "Polite and a little shy, keeps a respectful distance."],
    chad:       ["Cocky grin, gym build, already sizing you up.", "Loud and confident, name-drops his car."],
    fuckboy:    ["Hood up, phone out, barely looks at you.", "Restless, wants it quick, keeps checking the street."],
    nerd:       ["Nervous, won't quite meet your eye, fidgets with his sleeve.", "Sweet and awkward, clearly new to this."],
    sugar_daddy:["Expensive watch, unhurried, used to getting his way.", "Calm and moneyed, treats it like a deal he enjoys."],
    dom:        ["Still and watchful, expects you to come to him.", "Controlled and clipped, used to being obeyed."]
  };
  var COP = [
    "His shoes and haircut are a little too clean for this corner.",
    "He keeps nudging you to name a price out loud.",
    "He asks, a touch too casually, whether you're 'working tonight'.",
    "There's a weight at his hip that sits like a badge, not a wallet."
  ];
  var BAD = [
    "He's slurring, and his eyes won't quite focus on you.",
    "His knuckles are scraped and he crowds into your space, fast.",
    "A flash of temper crossed his face when you paused to think.",
    "He keeps one hand buried in his jacket pocket the whole time."
  ];

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  window.Harlowe.macro("backpage_client_tells", function (arch, isCop, isBad, skill) {
    var a = H(arch), sk = Number(skill) || 0;
    var vlist = (VIBE[a] || ["He gives you a slow once-over and waits."]).slice();
    shuffle(vlist);
    var out = vlist.slice(0, Math.min(2, vlist.length));
    var reveal = 0.3 + sk * 0.07; if (reveal > 1) reveal = 1;   // higher escort skill -> more risk tells surface
    function maybe(list) { for (var i = 0; i < list.length; i++) { if (Math.random() < reveal) out.push(list[i]); } }
    if (isCop) maybe(COP);
    if (isBad) maybe(BAD);
    shuffle(out);
    var li = out.map(function (t) { return "<li>" + t + "</li>"; }).join("");
    return "<ul class='bp-tells'>" + li + "</ul>";
  });

  /* Phase 5 - the plaza shrine wall: three random notes/graffiti/RIPs left by the working girls. */
  var SHRINE = [
    "Stay sharp, stay paid. She's watching. 💋",
    "RIP Sunny. Went home with the wrong Monarch regular and never came back. Miss you, girl.",
    "New girl reading this: never the ones who won't say the price out loud. That's a badge talking.",
    "Aphrodite gave me one good year. That's more than the straight world ever did.",
    "Trust the twist in your gut. That's her, warning you.",
    "Two taps on the stall wall means a bad one's working the corner. Pass it on.",
    "Raven got out. Made it legit. So can you. Leave a note when you do.",
    "She isn't the goddess of love. She's the goddess of getting home safe.",
    "Left my old lipstick and my old name at her feet. Both suited someone else.",
    "For every john who thinks he owns us: the goddess remembers your face.",
    "Rent's due, the goddess isn't. Light a candle and get to work."
  ];
  window.Harlowe.macro("backpage_shrine_wall", function () {
    var pool = SHRINE.slice();
    shuffle(pool);
    var li = pool.slice(0, 3).map(function (s) { return "<li>" + s + "</li>"; }).join("");
    return "<div class='bp-shrine'><b>The shrine wall</b><ul>" + li + "</ul></div>";
  });
  };
  window.__bpWhenHarlowe(__run);
})();

/* ============================================================================
   Frontpage move-in — hide the family "household contributions" block (stepdad
   rent tracker + Alexia allowance) once you've moved in with a partner. The base
   night bedroom and the day planner both render it unconditionally, and it's a
   family-home mechanic that makes no sense at his place.

   Done in JS (not a Twee <style>) because the selector's [ ] and { } collide with
   Harlowe hook/collapse markup. Targeted + observer-driven, so it survives every
   re-render (e.g. returning from the computer) and works on every screen. Only
   acts when residence != "home", so non-moved-in players keep the base feature.
   ============================================================================ */
(function () {
  "use strict";
  if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;

  function movedIn() {
    try {
      var f = window.Harlowe && window.Harlowe.variable("$frontpage");
      if (!f) return false;
      var r = typeof f.get === "function" ? f.get("residence") : f.residence;
      return !!r && r !== "home";
    } catch (e) { return false; }
  }

  function hideRentIfAway() {
    if (!movedIn()) return;
    var hooks = document.querySelectorAll('tw-hook[name="rent"]');
    for (var i = 0; i < hooks.length; i++) {
      var block = hooks[i].closest ? hooks[i].closest(".options") : null;
      if (block) block.style.display = "none";
    }
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    (window.requestAnimationFrame || window.setTimeout)(function () {
      scheduled = false;
      hideRentIfAway();
    }, 0);
  }

  function start() {
    hideRentIfAway();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  }

  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
