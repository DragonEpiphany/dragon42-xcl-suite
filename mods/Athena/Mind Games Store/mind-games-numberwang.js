/* Numberwang - the Mind Games quiz minigame.
 *
 * Rules only. The screen frame, the skip links, the state bridge and the win / lose hand-back live
 * in the arcade harness (mind-games-arcade.js + .twee), which loads before this file.
 *
 * Turn-based on purpose: there is no animation loop and no timing window, so it needs no rAF
 * lifecycle guard and it plays identically with "Real Time Minigames: Disabled". That is most of
 * why it was chosen as the first bespoke game.
 *
 * The joke is that the rules are never explained. The honest design underneath is that each round
 * DOES have a real, checkable predicate; the player can often deduce it, intellect sometimes hands
 * over the category, and the visible scoreboard is deliberate nonsense that has nothing to do with
 * the player's actual progress.
 */
;(function () {
  "use strict";
  try {
    if (!window.GE || !window.GE.mgArcade) return;

    window.GE.mgArcade.register("numberwang", function (A) {

      /* ---- number predicates ---------------------------------------------
       * hint is what a revealed category says. Every one is genuinely checkable, so a player who
       * works it out is right, which is what stops this being a coin flip.
       */
      function digits(n) { return String(n).split("").map(Number); }
      function digitSum(n) { return digits(n).reduce(function (a, b) { return a + b; }, 0); }
      function isPrime(n) {
        if (n < 2) return false;
        for (var i = 2; i * i <= n; i++) if (n % i === 0) return false;
        return true;
      }

      var PREDICATES = [
        { id: "even",     hint: "numbers that split cleanly",            test: function (n) { return n % 2 === 0; } },
        { id: "odd",      hint: "numbers that refuse to share",          test: function (n) { return n % 2 === 1; } },
        { id: "prime",    hint: "the indivisibles",                      test: isPrime },
        { id: "mult3",    hint: "the threefold path",                    test: function (n) { return n % 3 === 0; } },
        { id: "mult5",    hint: "the handful numbers",                   test: function (n) { return n % 5 === 0; } },
        { id: "has7",     hint: "anything a bit sevenish",               test: function (n) { return String(n).indexOf("7") >= 0; } },
        { id: "has3",     hint: "anything a bit threeish",               test: function (n) { return String(n).indexOf("3") >= 0; } },
        { id: "heavy",    hint: "the heavy ones",                        test: function (n) { return digitSum(n) > 10; } },
        { id: "palin",    hint: "numbers that read the same backwards",  test: function (n) { var s = String(n); return s === s.split("").reverse().join(""); } },
        { id: "upper",    hint: "the upper register",                    test: function (n) { return n > 50; } },
        { id: "modest",   hint: "the modest numbers",                    test: function (n) { return n < 25; } },
        { id: "square",   hint: "the squares",                           test: function (n) { var r = Math.sqrt(n); return r === Math.floor(r); } },
        { id: "stutter",  hint: "numbers that stutter",                  test: function (n) { var d = digits(n); return d.length > 1 && d[0] === d[1]; } }
      ];

      var HOST_YES = [
        "THAT'S NUMBERWANG!",
        "That's Numberwang!",
        "Numberwang!",
        "Ohhh, that IS Numberwang."
      ];
      var HOST_NO = [
        "That's not Numberwang.",
        "No. Not even slightly Numberwang.",
        "I'm afraid that is the opposite of Numberwang.",
        "Bold. Wrong, but bold."
      ];
      var HOST_IDLE = [
        "Let's play Numberwang!",
        "The board is live.",
        "Numbers, please.",
        "And we continue!"
      ];
      var CONTESTANTS = ["Julie", "Simon"];

      var S = null;   /* live game state, or null when torn down */

      /* Build a board where between 1 and 3 of the six tiles satisfy the predicate, so a round is
       * never impossible and never a free point. */
      function makeBoard(pred, invert) {
        var want = 1 + Math.floor(Math.random() * 3);
        var yes = [], no = [], guard = 0;
        while ((yes.length < want || no.length < 6 - want) && guard++ < 4000) {
          var n = A.rnd(1, 99);
          var ok = pred.test(n);
          if (invert) ok = !ok;
          if (ok && yes.length < want && yes.indexOf(n) < 0 && no.indexOf(n) < 0) yes.push(n);
          if (!ok && no.length < 6 - want && no.indexOf(n) < 0 && yes.indexOf(n) < 0) no.push(n);
        }
        return A.shuffle(yes.concat(no));
      }

      function newRound(keepPredicate) {
        if (!keepPredicate) {
          S.pred = A.pick(PREDICATES);
          S.invert = false;
          /* Wangernum: the round is inverted, and it is announced, because the sketch announces it. */
          if (S.round > 1 && Math.random() < 0.18) S.invert = true;
        }
        S.board = makeBoard(S.pred, S.invert);
        S.hint = null;
        /* Intellect quietly buys hints. This is the skill check actually mattering.

           The curve used to be 0.06 * intellect with no floor, which gave an ordinary character
           (intellect 3) a hint in under a fifth of rounds. Measured against a solver that really
           does deduce the rule, that is about 40% of rounds answered correctly - and six right
           before three wrong at 40% is a win roughly one game in twenty. The game was not hard, it
           was unwinnable, and the lever meant to rescue it was too small to reach.

           The floor makes deduction pay at any intellect while the slope keeps intellect worth
           having: about a third of rounds hinted at intellect 3, three fifths at 7, and the cap at
           10 or above. */
        var chance = Math.min(0.75, 0.18 + 0.06 * S.intellect);
        if (Math.random() < chance) S.hint = S.pred.hint;
        render();
      }

      function fakeScore() {
        /* Deliberate nonsense, unrelated to the player's real progress. */
        var a = Math.floor(Math.random() * 400);
        var b = Math.floor(Math.random() * 400);
        var half = Math.random() < 0.3 ? "½" : "";
        return CONTESTANTS[0] + " " + a + half + " – " + CONTESTANTS[1] + " " + b;
      }

      function hostSrc(kind) {
        return A.asset("img/mindgames/numberwang/" +
          ((kind === "yes") ? "host_yes.jpg" : "host_normal.jpg"));
      }

      function render() {
        var root = S && S.root;
        if (!A.alive(root)) return;
        root.innerHTML = "";

        var host = A.el("div", "mgnw-host");
        var img = document.createElement("img");
        img.className = "mgnw-hostimg";
        img.alt = "";
        img.src = hostSrc(S.bannerKind === "yes" ? "yes" : "normal");
        host.appendChild(img);
        root.appendChild(host);

        var scoreRow = A.el("div", "mgnw-scorebar");
        scoreRow.appendChild(A.el("span", "mgnw-fake", S.fake));
        scoreRow.appendChild(A.el("span", "mgnw-real",
          "Numberwang: " + S.won + "/" + S.target + "   Misses: " + S.strikes + "/" + S.maxStrikes));
        root.appendChild(scoreRow);

        root.appendChild(A.el("div", "mgnw-banner" + (S.bannerKind ? " mgnw-" + S.bannerKind : ""), S.banner));

        if (S.invert) root.appendChild(A.el("div", "mgnw-wangernum", "WANGERNUM! Pick one that is NOT."));
        if (S.hint) root.appendChild(A.el("div", "mgnw-hint", "You get the feeling he wants " + S.hint + "."));

        var grid = A.el("div", "mgnw-grid");
        S.board.forEach(function (n) {
          var b = A.el("button", "mgnw-tile", String(n));
          b.type = "button";
          /* Once the game is over the final board is a scoreboard, not a control. choose() already
             refuses, but a live-looking tile invites a dead click and reads as a link. */
          if (S.over) b.disabled = true;
          else b.addEventListener("click", function () { choose(n, b); });
          grid.appendChild(b);
        });
        root.appendChild(grid);
      }

      function finish(won) {
        S.over = true;
        S.banner = won ? "THAT'S NUMBERWANG!" : "That's the end of the round.";
        S.bannerKind = won ? "yes" : "no";
        render();
        if (won) A.won(); else A.lost();
      }

      function choose(n, node) {
        if (!S || S.over) return;
        var ok = S.pred.test(n);
        if (S.invert) ok = !ok;

        Array.prototype.forEach.call(node.parentNode.children, function (c) { c.disabled = true; });
        node.classList.add(ok ? "mgnw-right" : "mgnw-wrong");

        if (ok) { S.won++; S.banner = A.pick(HOST_YES); S.bannerKind = "yes"; }
        else { S.strikes++; S.banner = A.pick(HOST_NO); S.bannerKind = "no"; }

        S.fake = fakeScore();
        S.round++;

        if (S.won >= S.target) { setTimeout(function () { if (S) finish(true); }, 700); return; }
        if (S.strikes >= S.maxStrikes) { setTimeout(function () { if (S) finish(false); }, 700); return; }

        /* "Let's rotate the board!" keeps the predicate and reshuffles, which is the sketch's own
         * non-event: it looks like something happened and nothing did. */
        var rotate = Math.random() < 0.22;
        setTimeout(function () {
          if (!S || S.over) return;
          if (rotate) {
            S.banner = "LET'S ROTATE THE BOARD!";
            S.bannerKind = "rotate";
            S.board = A.shuffle(S.board.slice());
            render();
            setTimeout(function () { if (S && !S.over) { S.banner = A.pick(HOST_IDLE); S.bannerKind = ""; newRound(true); } }, 900);
          } else {
            S.banner = A.pick(HOST_IDLE);
            S.bannerKind = "";
            newRound(false);
          }
        }, 700);
      }

      return {
        start: function (root) {
          var read = A.reader(A.getVar("$mg_nw_config", null));
          S = {
            root: root,
            target: Number(read("target", 5)) || 5,
            maxStrikes: Number(read("strikes", 3)) || 3,
            intellect: Number(read("intellect", 4)) || 4,
            won: 0, strikes: 0, round: 1, over: false,
            banner: "Let's play Numberwang!", bannerKind: "",
            fake: fakeScore(), hint: null, invert: false, pred: null, board: []
          };
          newRound(false);
        },
        destroy: function () { S = null; }
      };
    });
  } catch (e) {
    try { console.error("Mind Games: Numberwang failed to initialise", e); } catch (_) {}
  }
})();
