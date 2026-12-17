/* Extreme Ironing - a heat-management game.
 *
 * Rules only. Frame, skip links, rAF lifetime, held-key input and the accessibility fallback come
 * from the arcade harness.
 *
 * The record supplies the mechanic in one of its own interrupt lines: "Don't burn a hole through the
 * clothing!" So this is not a timing bar, it is HEAT. The iron presses whatever is under it, and the
 * longer it sits on one square the hotter that square gets. Cover the whole garment before the
 * clock, never dwell: two demands pulling against each other, which is the game.
 *
 * The record also supplies three settings, randomised per play by its own $mg_random, each with its
 * own laundry thief - skydive and birds, the seabed, the summit and goats. Those arrive as hazards,
 * along with the other two interrupt lines: the iron slipping, and being too distracted to think.
 */
;(function () {
  "use strict";
  try {
    if (!window.GE || !window.GE.mgArcade) return;
    window.GE.mgArcade.register("ironing", function (A) {

      var W = 880, H = 560;
      var COLS = 7, ROWS = 5;
      /* Derived so the garment always FITS. Hard-coded at 90/150/96 it came to 630px tall on a
         560px canvas, so the bottom row of the shirt was drawn off the screen entirely and the
         player was asked to iron squares they could not see. Reserve the top for the HUD and the
         bottom for the message line, then size the squares to whatever is left. */
      /* MSG_BOTTOM has to clear the message line AND the board's 14px backing, or the prompt
         is drawn across the bottom row of the shirt. */
      var HUD_TOP = 96, MSG_BOTTOM = 64;
      var CELL = Math.floor((H - HUD_TOP - MSG_BOTTOM) / ROWS);
      var BOARD_X = Math.round((W - COLS * CELL) / 2);
      var BOARD_Y = HUD_TOP;
      var IRON_SPEED = 300;
      var SMOOTH = 2.4;             /* crease removed per second under the iron */
      /* These three are the whole balance, and the ratio that matters is HEAT_UP to SMOOTH: it is
         how much heat a square takes to press flat while you sit on it. At 150 to 2.4 a resting
         iron banks about 62 heat per unit of crease, so any square creased worse than about 1.6
         scorches before it comes clean and parking is simply not a strategy. Moving costs 22% of
         that, which is survivable indefinitely - so "keep it moving" is not advice, it is the rule.
         First tuning had SMOOTH at 1.7 against a 35-square board and a 58 second clock, which no
         style could finish: the sweeper ran the clock out with 17 squares still creased. */
      var HEAT_UP = 150, HEAT_DOWN = 45, BURN = 100;
      var MOVING_HEAT = 0.22;

      var SETTINGS = {
        1: { name: "SKYDIVE", thief: "A gull has your sock", art: "skydive", sky: "#7fc4ff" },
        2: { name: "SEABED",  thief: "Something took a towel", art: "underwater", sky: "#1c6fa8" },
        3: { name: "SUMMIT",  thief: "A goat is eating a shirt", art: "mountain", sky: "#bfe4ff" }
      };

      var S = null;

      function say(t) { S.msg = t; S.msgLeft = 1600; }

      function cellAt(x, y) {
        var c = Math.floor((x - BOARD_X) / CELL), r = Math.floor((y - BOARD_Y) / CELL);
        if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return null;
        return { c: c, r: r, i: r * COLS + c };
      }

      function creasesLeft() {
        var n = 0;
        for (var i = 0; i < S.crease.length; i++) if (S.crease[i] > 0.02) n++;
        return n;
      }

      function hazard() {
        var pick = Math.random();
        if (pick < 0.42) {
          var i = Math.floor(Math.random() * S.crease.length);
          S.crease[i] = Math.max(S.crease[i], 1.8);
          say(S.set.thief + ".");
        } else if (pick < 0.75) {
          S.ironX += (Math.random() - 0.5) * 260;
          S.ironY += (Math.random() - 0.5) * 180;
          say("The iron slips out of line.");
        } else {
          S.confused = 1600;
          say("You lose track of which way is which.");
        }
        S.hazardIn = 4200 + Math.random() * 3600;
      }

      function tick(dt) {
        if (!S || S.over) return;
        var s = dt / 1000;
        if (S.msgLeft > 0) S.msgLeft -= dt;
        if (S.confused > 0) S.confused -= dt;

        var k = S.keys, flip = S.confused > 0 ? -1 : 1;
        var dx = (k.any("ArrowRight", "d", "D") ? 1 : 0) - (k.any("ArrowLeft", "a", "A") ? 1 : 0);
        var dy = (k.any("ArrowDown", "s", "S") ? 1 : 0) - (k.any("ArrowUp", "w", "W") ? 1 : 0);

        /* The iron is cold until it is first moved. It used to start hot and stationary, which
           spends the whole heat budget on one square before the player has touched a key - about a
           second and a half from the board appearing to a scorched hole, lost to nothing the player
           did. The clock waits with it, so the grace is not paid for out of the time limit. */
        if (!S.started) {
          if (dx === 0 && dy === 0) { draw(); return; }
          S.started = true;
        }

        S.clock -= dt;
        if (S.clock <= 0) { finish(false, "time"); return; }

        S.hazardIn -= dt;
        if (S.hazardIn <= 0) hazard();
        S.ironX += dx * flip * IRON_SPEED * s;
        S.ironY += dy * flip * IRON_SPEED * s;
        S.ironX = Math.max(BOARD_X - 20, Math.min(BOARD_X + COLS * CELL + 20, S.ironX));
        S.ironY = Math.max(BOARD_Y - 20, Math.min(BOARD_Y + ROWS * CELL + 20, S.ironY));
        var moving = (dx !== 0 || dy !== 0);

        var cell = cellAt(S.ironX, S.ironY);
        /* Heat is per-square, so parking anywhere is punished rather than one unlucky spot. */
        for (var i = 0; i < S.heat.length; i++) {
          if (cell && i === cell.i) continue;
          S.heat[i] = Math.max(0, S.heat[i] - HEAT_DOWN * s);
        }
        if (cell) {
          S.crease[cell.i] = Math.max(0, S.crease[cell.i] - SMOOTH * s);
          /* Moving still presses. It just does not cook the same square. */
          S.heat[cell.i] += (moving ? HEAT_UP * MOVING_HEAT : HEAT_UP) * s;
          if (S.heat[cell.i] >= BURN) { finish(false, "burn"); return; }
        }

        if (creasesLeft() === 0) { finish(true, "done"); return; }
        draw();
      }

      /* Burning the shirt and running out of clock are not the same failure. */
      var LOSE = {
        "burn": "scorch a hole clean through it",
        "time": "run out of time with the shirt still creased"
      };

      function finish(won, why) {
        S.over = true; S.why = why;
        if (S.stopLoop) { try { S.stopLoop(); } catch (e) {} S.stopLoop = null; }
        if (S.keys) { try { S.keys.release(); } catch (e) {} }
        draw();
        if (won) A.won(); else A.lost(LOSE[why] || "");
      }

      function draw() {
        if (!S || !S.ctx || !A.alive(S.root)) return;
        var c = S.ctx;
        c.clearRect(0, 0, W, H);
        c.fillStyle = S.set.sky; c.fillRect(0, 0, W, H);
        if (S.bg && S.bgOk) { try { c.drawImage(S.bg, 0, 0, W, H); } catch (e) { S.bgOk = false; } }
        c.fillStyle = "rgba(0,0,0,0.32)"; c.fillRect(0, 0, W, H);

        c.fillStyle = "#e8e4dc";
        c.fillRect(BOARD_X - 14, BOARD_Y - 14, COLS * CELL + 28, ROWS * CELL + 28);

        for (var r = 0; r < ROWS; r++) {
          for (var col = 0; col < COLS; col++) {
            var i = r * COLS + col, x = BOARD_X + col * CELL, y = BOARD_Y + r * CELL;
            var cr = S.crease[i], ht = S.heat[i];
            c.fillStyle = "rgb(" + Math.round(248 - ht * 1.5) + "," +
                          Math.round(244 - ht * 2.0 - cr * 14) + "," +
                          Math.round(236 - ht * 2.2 - cr * 18) + ")";
            c.fillRect(x, y, CELL - 3, CELL - 3);
            /* Same threshold the win check uses. They used to differ - drawn above 0.05, counted
               above 0.02 - which let the shirt LOOK finished while two squares still counted, and
               the only feedback was a clock that ran out on a board with nothing left to iron. */
            if (cr > 0.02) {
              c.strokeStyle = "rgba(120,110,100," + Math.min(0.85, cr * 0.34) + ")";
              c.lineWidth = 2;
              for (var q = 0; q < 3; q++) {
                c.beginPath();
                c.moveTo(x + 8, y + 20 + q * 24);
                c.bezierCurveTo(x + 30, y + 8 + q * 24, x + 56, y + 34 + q * 24,
                                x + CELL - 12, y + 18 + q * 24);
                c.stroke();
              }
            }
            if (ht > 55) {
              c.fillStyle = "rgba(90,40,10," + ((ht - 55) / 45 * 0.5) + ")";
              c.fillRect(x, y, CELL - 3, CELL - 3);
            }
          }
        }

        c.save();
        c.translate(S.ironX, S.ironY);
        c.fillStyle = "#d8d8e0";
        c.beginPath();
        c.moveTo(-26, 16); c.lineTo(26, 8); c.lineTo(20, -14); c.lineTo(-22, -14);
        c.closePath(); c.fill();
        c.fillStyle = "#2c2c34"; c.fillRect(-18, -26, 34, 12);
        c.restore();

        c.fillStyle = "#fff"; c.font = "bold 18px sans-serif"; c.textAlign = "left";
        c.fillText(S.set.name, 22, 34);
        c.fillText("CREASES " + creasesLeft(), 22, 58);
        c.textAlign = "right";
        c.fillText(Math.max(0, Math.ceil(S.clock / 1000)) + "s", W - 22, 34);
        var cur = cellAt(S.ironX, S.ironY);
        var ht2 = cur ? S.heat[cur.i] : 0;
        c.fillText("HEAT " + Math.round(ht2) + "%", W - 22, 58);
        if (ht2 > 70) {
          c.textAlign = "center"; c.font = "bold 22px sans-serif"; c.fillStyle = "#ff9a5a";
          c.fillText("KEEP MOVING", W / 2, 44);
        }
        if (!S.started) {
          c.textAlign = "center"; c.font = "bold 20px sans-serif"; c.fillStyle = "#ffe8b0";
          c.fillText("Move the iron to begin", W / 2, H - 20);
        }
        if (S.msgLeft > 0) {
          c.textAlign = "center"; c.font = "bold 17px sans-serif"; c.fillStyle = "#ffd0a0";
          c.fillText(S.msg, W / 2, H - 24);
        }
        if (S.confused > 0) {
          c.textAlign = "center"; c.font = "bold 15px sans-serif"; c.fillStyle = "#ffb0ff";
          c.fillText("(controls reversed)", W / 2, H - 48);
        }
      }

      return {
        start: function (root) {
          var read = A.reader(A.getVar("$mg_iron_config", null));
          var which = Number(read("setting", 1)) || 1;
          if (!SETTINGS[which]) which = 1;
          var cv = document.createElement("canvas");
          cv.width = W; cv.height = H;
          cv.className = "mgi-canvas";
          root.innerHTML = "";
          root.appendChild(cv);
          root.appendChild(A.el("div", "mgi-keyhint",
            "Arrows to move the iron  ·  keep it moving or you will scorch a hole"));
          var ctx = null;
          try { ctx = cv.getContext("2d"); } catch (e) { ctx = null; }

          S = {
            root: root, ctx: ctx, set: SETTINGS[which],
            crease: [], heat: [],
            ironX: BOARD_X + 40, ironY: BOARD_Y + 40,
            clock: (Number(read("seconds", 55)) || 55) * 1000,
            hazardIn: 3600, confused: 0, started: false,
            over: false, why: "", msg: "", msgLeft: 0, bgOk: false, bg: null
          };
          for (var i = 0; i < COLS * ROWS; i++) {
            S.crease.push(0.8 + Math.random() * 1.2);
            S.heat.push(0);
          }
          /* The backdrop is decoration. If it does not load the game is unchanged. */
          try {
            var img = new Image();
            img.onload = function () { if (S) S.bgOk = true; };
            img.src = A.asset("img/mindgames/extremeironing/" + S.set.art + ".jpg");
            S.bg = img;
          } catch (e) { S.bg = null; }

          S.keys = A.held(root);
          S.stopLoop = A.loop(root, tick);
          draw();
        },
        destroy: function () {
          if (S) {
            if (S.stopLoop) { try { S.stopLoop(); } catch (e) {} }
            if (S.keys) { try { S.keys.release(); } catch (e) {} }
          }
          S = null;
        }
      };
    });
  } catch (e) {
    try { console.error("Mind Games: Extreme Ironing failed to initialise", e); } catch (_) {}
  }
})();
