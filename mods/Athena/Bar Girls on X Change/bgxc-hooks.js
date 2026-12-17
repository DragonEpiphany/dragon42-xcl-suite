/* Bar Girls on X Change - runtime text hooks.
 *
 * Ships as mod JS because [script]-tagged mod passages are inert in the loader.
 * Pattern lifted from Bar Activities Expanded's hooks file.
 *
 * THREE JOBS.
 *
 * ONE. Base's "pill" conversation bank is written for a woman on birth control, and five of its
 * ten male-route lines and five of its forty-one girl-talk lines say "birth control" in so many
 * words. For a girl this mod has put on X-Change that is simply the wrong noun, and it flatly
 * contradicts the hint the mod prints underneath it about her having said "pill" and left it there.
 *
 * The alternative was to gate the hint on what base happened to print, which means reading rendered
 * output and guessing - fragile, and it would leave the contradiction on screen half the time
 * anyway. Rewriting the noun fixes it at the source and the hint always lands.
 *
 * Deliberately non-destructive: no base passage is copied or overwritten, every swap is a plain
 * string match, and if a base update rewords a line the swap simply stops matching and the original
 * text shows. The guard is the loaded girl's own traits, so a girl who really is on birth control is
 * never touched.
 *
 * TWO. A Breeder's demand over the cum options is lifted out of the option grid and dropped at
 * the end of the prose above it. See liftCumDemand.
 *
 * THREE. The standing "Ask about her pill" link is moved INTO the bar conversation's option block,
 * which [around] advice cannot render into. See placeChatAsk.
 */
(function () {
  "use strict";
  try {
    /* Base line -> X-Change-neutral rewrite. She still says "the pill"; she just stops calling it
       birth control, which is the whole joke the mod is built on. */
    var PILL_SWAPS = [
      // bar girl chat personality, the "pill" topic (male route)
      [
        "She seems quite open to telling you that she takes birth control.",
        "She seems quite open to telling you that she is on a pill.",
      ],
      [
        "Somehow it comes up in conversation that she takes birth control.",
        "Somehow it comes up in conversation that she is on something.",
      ],
      [
        "You note that she mentions she's taking birth control.",
        "You note that she mentions she's taking something daily.",
      ],
      [
        "You make note of the fact that she says she's taking birth control.",
        "You make note of the fact that she says she never misses a dose.",
      ],
      [
        "She rummages in her purse, pulls out a pill case, and pops one in front of you. 'Birth control. Never miss a day.'",
        "She rummages in her purse, pulls out a pill case, and pops one in front of you. 'Never miss a day.'",
      ],

      // bar girl chat girl talk, the "pill" topic (female route)
      [
        "It's just so hard remembering when to take those little pills. I wish MEN could get birth control instead, haha.",
        "It's just so hard remembering when to take those little pills. Honestly, half the men in this city are worse at it than I am.",
      ],
      [
        "Supposedly, taking birth control affects your hormones. But I don't really notice it honestly.",
        "Supposedly, what I take plays absolute havoc with your hormones. But I don't really notice it honestly.",
      ],
      [
        "Birth control? Yeah, I've been riding that hormone rollercoaster for a while now. Makes my boobs feel like a pair of water balloons, though.",
        "Oh, I've been riding that hormone rollercoaster for a while now. Makes my boobs feel like a pair of water balloons, though.",
      ],
      [
        "I like to think of my birth control pills as my little daily candy. Sugar-free, of course.",
        "I like to think of my little pink pills as daily candy. Sugar-free, of course.",
      ],
      [
        "Every time I pop my birth control pill, it's like telling my ovaries to take a nap. Sleep tight, girls.",
        "Every time I pop one, it's like telling my whole body to take the night off. Sleep tight, girls.",
      ],
    ];

    function getH() {
      var H = window.XLowe || window.Harlowe;
      if (!H || typeof H.variable !== "function") return null;
      return H;
    }

    /* Only rewrite for a girl this mod has actually flagged. Everyone else is talking about real
       birth control and base's wording is correct for them. */
    function currentGirlIsXChange(H) {
      try {
        var npc = H.variable("$npc");
        if (!npc || typeof npc.get !== "function") return false;
        var traits = npc.get("traits");
        return Array.isArray(traits) && traits.indexOf("xchange") >= 0;
      } catch (e) {
        return false;
      }
    }

    function swapInTextNodes(rootEl, from, to) {
      try {
        if (String(rootEl.textContent).indexOf(from) < 0) return;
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

    /* JOB TWO. Base fires ($passage_tags:"girl_cum_options") BETWEEN its cum links and the
       "Hold it in!" link, and the option block is inline flow, so a Breeder's demand renders
       inside the grid on the same row as a button and splits the options in half.

       Harlowe cannot fix it from there. `?options` and `?screen` are named hooks but nothing
       names the prose, so there is no hook to (append:) to and no macro that inserts before a
       hook. The Twee prints her line wrapped in a marker div; this lifts the marker out of the
       option block and drops it immediately above, which is the end of the prose.

       Idempotent for free: once lifted the marker is no longer inside div.options, so the next
       pass skips it. If this file ever fails to load, the marker is still a block element, so
       the line lands on its own row inside the grid rather than glued to a button. */
    function liftCumDemand() {
      try {
        var marks = document.querySelectorAll("div.bgxc-cum-demand");
        for (var i = 0; i < marks.length; i++) {
          var mark = marks[i];
          if (!mark.closest) continue;
          var opts = mark.closest("div.options");
          if (!opts || !opts.parentNode) continue;
          opts.parentNode.insertBefore(mark, opts);
        }
      } catch (e) {}
    }

    /* JOB THREE. The standing "Ask about her pill" option.

       `bar chat girl options` has no ($passage_tags:) in its option list and no named hook around
       it, so [around] advice can only render AFTER the whole <div class='options'> block. The Twee
       prints the link wrapped in a marker; this moves the marker inside the option block it was
       rendered after, so it sits with the other conversation options instead of orphaned below them.

       Moving a node within the same document keeps its listeners, and Harlowe resolves (cs:) and
       hook names document-wide rather than by tree position, so the link still works where it lands.

       Idempotent for free, the same way liftCumDemand is: once moved, the marker's previous sibling
       is no longer the option block, so the next pass finds nothing to do. */
    function placeChatAsk() {
      try {
        var marks = document.querySelectorAll("div.bgxc-chat-ask");
        for (var i = 0; i < marks.length; i++) {
          var mark = marks[i];
          if (mark.closest && mark.closest("div.options")) continue;
          var prev = mark.previousElementSibling;
          while (prev && !(prev.classList && prev.classList.contains("options"))) {
            prev = prev.previousElementSibling;
          }
          if (prev) prev.appendChild(mark);
        }
      } catch (e) {}
    }

    function runJobsInner() {
      var H = getH();
      if (!H) return;
      if (!currentGirlIsXChange(H)) return;
      var rootEl = document.querySelector("tw-story") || document.body;
      if (!rootEl) return;
      for (var i = 0; i < PILL_SWAPS.length; i++) {
        swapInTextNodes(rootEl, PILL_SWAPS[i][0], PILL_SWAPS[i][1]);
      }
      liftCumDemand();
      placeChatAsk();
    }

    var scheduled = false;
    function scheduleJobs() {
      if (scheduled) return;
      scheduled = true;
      setTimeout(function () {
        scheduled = false;
        try { runJobsInner(); } catch (e) {}
      }, 0);
    }

    function install() {
      try {
        if (window.__bgxcHooksInstalled) return true;
        var H = getH();
        if (!H) return false;
        window.__bgxcHooksInstalled = true;

        if (typeof H.onRender === "function") H.onRender(scheduleJobs);

        /* A MutationObserver backs up onRender, because the chat beats land through
           (replace:) into an existing screen rather than a fresh passage render. */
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

    /* The loader may run mod JS before the story format exposes its globals. */
    if (!install()) {
      var tries = 0;
      var timer = setInterval(function () {
        if (install() || ++tries > 120) clearInterval(timer);
      }, 250);
    }
  } catch (e) {
    try { console.error("Bar Girls on X Change: runtime hooks failed to install", e); } catch (e2) {}
  }
})();
