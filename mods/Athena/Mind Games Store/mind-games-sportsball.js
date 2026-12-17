/* Sportsball - the Mind Games timing bar, and the first REAL-TIME bespoke game.
 *
 * Rules only. The frame, skip links, keyboard, the rAF loop lifetime and the "Real Time Minigames:
 * Disabled" fallback all come from the arcade harness. Notably this file starts no timers of its
 * own: A.loop owns the frame callback, checks every frame that the board is still in the document,
 * and is stopped by the harness on teardown. That is the bug this mod family has already had once,
 * and it should now be impossible to reintroduce per game.
 *
 * The record's joke is that the game has no idea what sport it is - "sports points" on the
 * "sportsfield" against "the other sports team" - so the commentary never once names a rule.
 *
 * A needle sweeps a bar. Stop it in the green for a sports point, the gold for two, miss and the
 * other sports team scores. The call is announced a beat ahead of the sweep, because the three
 * calls have very different bands and speeds, and knowing which is coming is the skill:
 *
 *   PASS    wide and slow      the one you can afford to be casual about
 *   SHOOT   narrow and fast    worth the same, much easier to lose
 *   TACKLE  medium, drifting   the band itself moves while the needle sweeps
 *
 * Fitness widens the green band. It is the declared skill check, and unlike the other four games
 * this one is not intellect, because a sports game gated on book learning would be strange.
 */
;(function () {
  "use strict";
  try {
    if (!window.GE || !window.GE.mgArcade) return;

    window.GE.mgArcade.register("sportsball", function (A) {

      var CALLS = {
        pass:   { label: "PASS",   green: 0.30, gold: 0.10, speed: 0.75, drift: 0 },
        shoot:  { label: "SHOOT",  green: 0.16, gold: 0.05, speed: 1.35, drift: 0 },
        tackle: { label: "TACKLE", green: 0.22, gold: 0.07, speed: 1.00, drift: 0.35 }
      };
      var ORDER = ["pass", "shoot", "tackle"];

      var GOOD = [
        "That is a sports play.",
        "The sports crowd is on their feet.",
        "Textbook. Whatever the text is.",
        "The commentators agree that was good.",
        "You are doing the sport correctly."
      ];
      var PERFECT = [
        "PERFECT SPORTS!",
        "That is the best kind of sports point.",
        "They will show that one again later.",
        "Nobody in the arena knows what just happened, but it was excellent."
      ];
      var BAD = [
        "The other sports team capitalises.",
        "That was not the sport.",
        "The sports crowd goes quiet.",
        "A coach somewhere puts his head in his hands.",
        "You have given away a sports point."
      ];

      var S = null;

      function say(text, cls) { S.verdict = { t: text, c: cls || "" }; }

      function nextCall() {
        S.call = CALLS[A.pick(ORDER)];
        /* Fitness buys a wider green band. It is the declared check, so it has to matter to play. */
        S.green = Math.min(0.5, S.call.green + S.fitness * 0.006);
        S.gold = S.call.gold;
        /* Bands sit somewhere it is not always the middle, or the game becomes muscle memory. */
        S.bandAt = A.rnd(12, 88) / 100;
        S.pos = 0;
        S.dir = 1;
        S.armed = true;
        S.phase = "call";
        S.phaseLeft = 900;              /* the beat before the sweep, so the call can be read */
        render();
      }

      function speed() {
        /* Ramps across the match: the last plays of a game are quicker than the first. */
        var through = S.play / Math.max(1, S.plays);
        return S.call.speed * (0.85 + through * 0.55);
      }

      function stop() {
        if (!S || S.over || !S.armed || S.phase !== "sweep") return;
        S.armed = false;

        var lo = S.bandAt - S.green / 2, hi = S.bandAt + S.green / 2;
        var glo = S.bandAt - S.gold / 2, ghi = S.bandAt + S.gold / 2;

        if (S.pos >= glo && S.pos <= ghi) {
          S.you += 2;
          say(A.pick(PERFECT), "mgsb-perf");
          S.flash = "mgsb-hit";
        } else if (S.pos >= lo && S.pos <= hi) {
          S.you += 1;
          say(A.pick(GOOD), "mgsb-good");
          S.flash = "mgsb-hit";
        } else {
          S.them += 1;
          say(A.pick(BAD), "mgsb-bad");
          S.flash = "mgsb-miss";
        }

        S.phase = "verdict";
        S.phaseLeft = 850;
        render();
      }

      function advance() {
        S.play++;
        if (S.play > S.plays) { finish(S.you > S.them); return; }
        S.flash = "";
        nextCall();
      }

      function finish(won) {
        S.over = true;
        S.armed = false;
        if (S.stopLoop) { try { S.stopLoop(); } catch (e) {} S.stopLoop = null; }
        if (S.unkey) { try { S.unkey(); } catch (e) {} S.unkey = null; }
        say(won ? "Full time. You have more sports points."
                : "Full time. The other sports team has more sports points.",
            won ? "mgsb-good" : "mgsb-bad");
        render();
        if (won) A.won(); else A.lost();
      }

      /* ---- the frame ------------------------------------------------------- */
      function tick(dt) {
        if (!S || S.over) return;

        if (S.phase === "call" || S.phase === "verdict") {
          S.phaseLeft -= dt;
          if (S.phaseLeft <= 0) {
            if (S.phase === "call") { S.phase = "sweep"; render(); }
            else advance();
          }
          return;
        }

        /* sweep: the needle bounces, and on a TACKLE the band slides under it as well */
        S.pos += S.dir * speed() * (dt / 1000);
        if (S.pos > 1) { S.pos = 1; S.dir = -1; }
        if (S.pos < 0) { S.pos = 0; S.dir = 1; }

        if (S.call.drift) {
          S.bandAt += S.bandDir * S.call.drift * (dt / 1000);
          if (S.bandAt > 0.88) { S.bandAt = 0.88; S.bandDir = -1; }
          if (S.bandAt < 0.12) { S.bandAt = 0.12; S.bandDir = 1; }
        }
        paint();
      }

      /* ---- rendering -------------------------------------------------------
         render() rebuilds the board; paint() only moves the needle and band, because rebuilding a
         DOM tree sixty times a second would be daft. */
      function paint() {
        if (!S || !S.needle) return;
        S.needle.style.left = (S.pos * 100) + "%";
        if (S.bandEl) {
          S.bandEl.style.left = ((S.bandAt - S.green / 2) * 100) + "%";
          S.bandEl.style.width = (S.green * 100) + "%";
        }
        if (S.goldEl) {
          S.goldEl.style.left = ((S.bandAt - S.gold / 2) * 100) + "%";
          S.goldEl.style.width = (S.gold * 100) + "%";
        }
      }

      function render() {
        var root = S && S.root;
        if (!A.alive(root)) return;
        root.innerHTML = "";

        var score = A.el("div", "mgsb-scoreboard");
        score.appendChild(A.el("span", "mgsb-you", "YOU " + S.you));
        score.appendChild(A.el("span", "mgsb-plays",
          S.over ? "FULL TIME" : ("SPORTS PLAY " + Math.min(S.play, S.plays) + " OF " + S.plays)));
        score.appendChild(A.el("span", "mgsb-them", S.them + " THEM"));
        root.appendChild(score);

        root.appendChild(A.el("div", "mgsb-call",
          S.over ? "" : (S.phase === "call" ? S.call.label + "!" : S.call.label)));

        var bar = A.el("div", "mgsb-bar" + (S.flash ? " " + S.flash : ""));
        S.bandEl = A.el("div", "mgsb-band");
        S.goldEl = A.el("div", "mgsb-perfect");
        S.needle = A.el("div", "mgsb-needle");
        bar.appendChild(S.bandEl);
        bar.appendChild(S.goldEl);
        bar.appendChild(S.needle);
        if (!S.over) bar.addEventListener("click", stop);
        root.appendChild(bar);
        paint();

        var v = A.el("div", "mgsb-verdict " + (S.verdict ? S.verdict.c : ""),
          S.verdict ? S.verdict.t : "");
        root.appendChild(v);

        root.appendChild(A.el("div", "mgsb-commentary",
          S.over ? "" : (S.phase === "call" ? "Here comes the sports." : "")));

        var row = A.el("div", "mgsb-btnrow");
        var b = A.el("button", "mgsb-btn", S.phase === "sweep" ? "STOP IT" : "...");
        b.type = "button";
        if (S.over || S.phase !== "sweep") b.disabled = true;
        else b.addEventListener("click", stop);
        row.appendChild(b);
        root.appendChild(row);

        root.appendChild(A.el("div", "mgsb-keyhint", "Space or click to stop the needle"));
      }

      return {
        start: function (root) {
          var read = A.reader(A.getVar("$mg_sb_config", null));
          S = {
            root: root,
            plays: Number(read("plays", 10)) || 10,
            fitness: Number(read("fitness", 5)) || 5,
            you: 0, them: 0, play: 1,
            call: CALLS.pass, green: 0.3, gold: 0.1, bandAt: 0.5, bandDir: 1,
            pos: 0, dir: 1, armed: false, phase: "call", phaseLeft: 900,
            verdict: null, flash: "", over: false,
            needle: null, bandEl: null, goldEl: null
          };
          nextCall();
          S.stopLoop = A.loop(root, tick);
          S.unkey = A.keys(root, { " ": stop, Enter: stop });
        },
        destroy: function () {
          if (S) {
            if (S.stopLoop) { try { S.stopLoop(); } catch (e) {} }
            if (S.unkey) { try { S.unkey(); } catch (e) {} }
          }
          S = null;
        }
      };
    });
  } catch (e) {
    try { console.error("Mind Games: Sportsball failed to initialise", e); } catch (_) {}
  }
})();
