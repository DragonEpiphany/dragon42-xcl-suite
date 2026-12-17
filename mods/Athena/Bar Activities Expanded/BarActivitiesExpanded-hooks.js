/* Bar Activities Expanded — runtime hooks.
   Ships as mod JS because [script]-tagged mod passages are inert in the loader
   (verified in-engine 2026-08-13: the passage stays in PASSAGES with its tag
   unconsumed, and never executes).

   All jobs are cosmetic text work, deliberately non-destructive: no base
   passage is copied or overwritten, and if a base update rewords a line, the
   affected swap simply stops matching and the original text shows.

   1. While in the Broken Drum (game not yet chosen, so neutral wording is
      always right): de-card the bet negotiation banks, Dredd's greeting, the
      bartender's Dredd intro, Bruce's two card-flavored pill-offer lines, and
      rename the hardcoded "Play cards" menu link to "Play a game".
   2. When the game that reached Bruce's forced-pill payoff was darts: reflavor
      the card-specific sentences in that passage and the Bree arc that
      follows, and patch the stored mood cause ("beat Bruce at cards") in
      state, because that string outlives the scene by days.

   A MutationObserver backs up onRender so partial hook re-renders are caught. */
(function () {
  "use strict";
  try {
    var LINK_FROM = "Play cards";
    var LINK_TO = "Play a game";

    // Applied whenever $current_location is the Broken Drum.
    var BAR_SWAPS = [
      // bet negotiation (bar play cards / bar accept bet / nevermind)
      ["She shuffles the deck like she's done it a thousand times.",
       "She sets her drink down and cracks her knuckles like it's a ritual."],
      ["\"Mm. Cards.\" She arches an eyebrow.",
       "\"Mm. A game.\" She arches an eyebrow."],
      ["\"Blackjack?\" She's already cutting the deck.",
       "\"A wager?\" She's already sizing you up."],
      ["She drums her fingers on the felt.",
       "She drums her fingers on the tabletop."],
      ["She licks her thumb and starts dealing.",
       "She licks her thumb like she means business."],
      ["\"Done.\" She pats the deck.",
       "\"Done.\" She raps the table twice."],
      ["\"Maybe later, then.\" She leaves the deck on the table.",
       "\"Maybe later, then.\" She waves it off."],
      ["Backing out before the first hand? Tragic.",
       "Backing out before it even starts? Tragic."],
      ["No cards? Your loss.\" She gives the deck one last neat tap.",
       "No game? Your loss.\" She taps the table and lets it go."],
      ["She tucks the cards away.",
       "She turns back to her drink."],
      // Dredd's greeting (bar chat guy greeting)
      ["Up for a game of blackjack?",
       "Up for a game?"],
      ["Up for a high stakes card game?",
       "Up for a high stakes game?"],
      // the bartender's Dredd intro (bar chat)
      ["plays high-stakes blackjack.",
       "plays high-stakes bar games."],
      // Bruce's pill-offer bank (bar play cards bruce)
      ["Let's make this card game one to remember",
       "Let's make this game one to remember"],
      ["High stakes poker? Nah",
       "High stakes gambling? Nah"],
      ["You lose this hand, and I'm changing your life",
       "You lose this one, and I'm changing your life"]
    ];

    // Applied per chosen game: the forced-pill payoff and the Bree arc it
    // opens are written for blackjack.
    var GAME_SWAPS = {
      darts: [
        ["the final card seals his fate", "your last dart seals his fate"],
        ["gonna win that blackjack game", "gonna win that darts game"],
        ["Stupid blackjack,", "Stupid darts,"],
        ["wanted to beat you in blackjack and", "wanted to beat you at darts and"],
        ["Blackjack wrap-up:", "Darts wrap-up:"]
      ],
      pool: [
        ["the final card seals his fate", "the eight ball dropping seals his fate"],
        ["gonna win that blackjack game", "gonna win that pool game"],
        ["Stupid blackjack,", "Stupid pool,"],
        ["wanted to beat you in blackjack and", "wanted to beat you at pool and"],
        ["Blackjack wrap-up:", "Pool wrap-up:"]
      ],
      pong: [
        ["the final card seals his fate", "the last cup dropping seals his fate"],
        ["gonna win that blackjack game", "gonna win that beer pong game"],
        ["Stupid blackjack,", "Stupid beer pong,"],
        ["wanted to beat you in blackjack and", "wanted to beat you at beer pong and"],
        ["Blackjack wrap-up:", "Beer pong wrap-up:"]
      ],
      bowling: [
        ["the final card seals his fate", "the last frame seals his fate"],
        ["gonna win that blackjack game", "gonna win that bowling game"],
        ["Stupid blackjack,", "Stupid bowling,"],
        ["wanted to beat you in blackjack and", "wanted to beat you at bowling and"],
        ["Blackjack wrap-up:", "Bowling wrap-up:"]
      ],
      hockey: [
        ["the final card seals his fate", "the fifth goal seals his fate"],
        ["gonna win that blackjack game", "gonna win that air hockey game"],
        ["Stupid blackjack,", "Stupid air hockey,"],
        ["wanted to beat you in blackjack and", "wanted to beat you at air hockey and"],
        ["Blackjack wrap-up:", "Air hockey wrap-up:"]
      ]
    };

    var MOOD_CAUSE_FROM = "beat Bruce at cards";
    var MOOD_CAUSE_TO = {
      darts: "beat Bruce at darts",
      pool: "beat Bruce at pool",
      pong: "beat Bruce at beer pong",
      bowling: "beat Bruce at bowling",
      hockey: "beat Bruce at air hockey"
    };

    function getH() {
      var H = window.XLowe || window.Harlowe;
      if (!H || typeof H.variable !== "function") { return null; }
      return H;
    }

    function readVar(H, name) {
      try { return String(H.variable(name) || ""); } catch (e) { return ""; }
    }

    function swapInTextNodes(rootEl, from, to) {
      try {
        if (String(rootEl.textContent).indexOf(from) < 0) { return; }
        var walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null);
        var node = walker.nextNode();
        while (node) {
          if (node.nodeValue && node.nodeValue.indexOf(from) >= 0) {
            node.nodeValue = node.nodeValue.replace(from, to);
            return;
          }
          node = walker.nextNode();
        }
      } catch (e) {}
    }

    function patchMoodCause(H, game) {
      // The Vanquished Vixens mood stores its cause string in state, where it
      // outlives the scene; fix the stored copy, not just the pixels.
      try {
        var to = MOOD_CAUSE_TO[game];
        if (!to) { return; }
        var names = ["$mood", "$new_mood"];
        for (var i = 0; i < names.length; i++) {
          var m = H.variable(names[i]);
          if (m && typeof m.get === "function" && typeof m.set === "function") {
            var cause = m.get("cause");
            if (typeof cause === "string" && cause.indexOf(MOOD_CAUSE_FROM) >= 0) {
              m.set("cause", cause.replace(MOOD_CAUSE_FROM, to));
            }
          }
        }
      } catch (e) {}
    }

    function runJobsInner() {
      var H = getH();
      if (!H) { return; }
      var rootEl = document.querySelector("tw-story") || document.body;
      if (!rootEl) { return; }
      var s;

      var game = readVar(H, "$bae_game");
      if (GAME_SWAPS[game]) {
        var gs = GAME_SWAPS[game];
        for (s = 0; s < gs.length; s++) {
          swapInTextNodes(rootEl, gs[s][0], gs[s][1]);
        }
        patchMoodCause(H, game);
      }

      if (readVar(H, "$current_location") === "The Broken Drum") {
        for (s = 0; s < BAR_SWAPS.length; s++) {
          swapInTextNodes(rootEl, BAR_SWAPS[s][0], BAR_SWAPS[s][1]);
        }
        var links = document.querySelectorAll("tw-link");
        for (var i = 0; i < links.length; i++) {
          if ((links[i].textContent || "").trim() === LINK_FROM) {
            links[i].textContent = LINK_TO;
          }
        }
      }
    }

    var scheduled = false;
    function scheduleJobs() {
      if (scheduled) { return; }
      scheduled = true;
      setTimeout(function () {
        scheduled = false;
        try { runJobsInner(); } catch (e) {}
      }, 0);
    }

    function install() {
      try {
        if (window.__baeHooksInstalled) { return true; }
        var H = getH();
        if (!H) { return false; }
        window.__baeHooksInstalled = true;

        if (typeof H.onRender === "function") {
          H.onRender(scheduleJobs);
        }

        var target = document.querySelector("tw-story") || document.body;
        var mo = new MutationObserver(function (muts) {
          for (var i = 0; i < muts.length; i++) {
            if (muts[i].addedNodes && muts[i].addedNodes.length) { scheduleJobs(); return; }
          }
        });
        mo.observe(target, { childList: true, subtree: true });
        return true;
      } catch (e) {
        return false;
      }
    }

    // The loader may run mod JS before the story format exposes its globals.
    if (!install()) {
      var tries = 0;
      var timer = setInterval(function () {
        if (install() || ++tries > 120) { clearInterval(timer); }
      }, 250);
    }
  } catch (e) {
    try { console.error("bae runtime hooks failed to install", e); } catch (e2) {}
  }
})();
