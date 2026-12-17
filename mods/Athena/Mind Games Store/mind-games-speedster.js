/* Spikey Speedster - a momentum platformer.
 *
 * Rules only. Frame, skip links, rAF lifetime, held-key input and the accessibility fallback come
 * from the arcade harness.
 *
 * The record wrote the design. "Race through fantastical landscapes in each zone before confronting
 * the Professor", "Collect those rings!", "Watch out for all the spikes", "The Professor has mutated
 * the critters to stop you", and - the whole tension in one line - "You're going so fast it's hard
 * to process!"
 *
 * So: YOU choose your speed. Obstacles arrive from the right edge, and the faster you are travelling
 * the less warning you get. Going fast is how you reach the Professor before the clock; going fast
 * is also how you run into a pit you saw a quarter of a second too late. Nothing forces the pace,
 * which is what makes the pace a decision.
 *
 * Rings are the buffer, exactly as they should be: taking a hit costs your rings, taking a hit with
 * none costs the run. That is the difference between a mistake and a disaster.
 */
;(function () {
  "use strict";
  try {
    if (!window.GE || !window.GE.mgArcade) return;

    window.GE.mgArcade.register("speedster", function (A) {

      var W = 960, H = 420;
      var GROUND = 320, PLAYER_X = 280;
      var GRAV = 2100, JUMP_V = 720, MAX_SPD = 720, ACCEL = 520, BRAKE = 900, DRAG = 120;
      var ZONE_LEN = 7200;

      var S = null;

      /* ---- the zone --------------------------------------------------------
         Laid out as a list of things at world x. Spacing scales with how dangerous the thing is, so
         a pit always has room to be seen and jumped even near top speed. */
      function buildZone() {
        var items = [], x = 900;
        while (x < ZONE_LEN) {
          var r = Math.random();
          if (r < 0.26) {
            items.push({ t: "spikes", x: x, w: 40 + Math.random() * 60 });
            x += 420 + Math.random() * 260;
          } else if (r < 0.46) {
            items.push({ t: "pit", x: x, w: 110 + Math.random() * 90 });
            x += 560 + Math.random() * 300;
          } else if (r < 0.70) {
            items.push({ t: "badnik", x: x, y: GROUND, dead: false, phase: Math.random() * 6 });
            x += 380 + Math.random() * 260;
          } else if (r < 0.84) {
            items.push({ t: "spring", x: x });
            x += 400 + Math.random() * 200;
          } else {
            /* a ring arc: the reward for committing to speed, hung where you land from a jump */
            var n = 5 + Math.floor(Math.random() * 4), hi = 90 + Math.random() * 80;
            for (var i = 0; i < n; i++) {
              items.push({ t: "ring", x: x + i * 42,
                           y: GROUND - hi * Math.sin(Math.PI * (i + 0.5) / n) - 30, got: false });
            }
            x += n * 42 + 260;
          }
        }
        return items;
      }

      function say(t, cls) { S.msg = t; S.msgCls = cls || ""; S.msgLeft = 1500; }

      /* ---- damage ----------------------------------------------------------- */
      function hurt(reason) {
        if (S.invuln > 0 || S.over) return;
        if (S.rings <= 0) { finish(false, reason); return; }
        /* Scatter, do not delete: some rings are recoverable if you turn back for them, which is
           what makes a hit a setback rather than a reset. */
        var lost = Math.min(S.rings, 12 + Math.floor(S.rings * 0.4));
        S.rings -= lost;
        for (var i = 0; i < Math.min(8, lost); i++) {
          S.loose.push({ x: S.x + (Math.random() - 0.5) * 60, y: GROUND - 40 - Math.random() * 60,
                         vy: -180 - Math.random() * 200, vx: (Math.random() - 0.5) * 160, life: 2600 });
        }
        S.invuln = 1200;
        S.speed *= 0.35;
        say("You lose " + lost + " rings.", "mgss-bad");
      }

      /* ---- the Professor ---------------------------------------------------- */
      function bossTick(dt) {
        var b = S.boss;
        b.t -= dt;
        /* He holds a fixed spot rather than a fixed distance in front of you. Tying his hover to
           the player's x meant running at him never closed the gap and he could only be reached
           mid-swoop - a treadmill, not a fight. Now you can walk up and jump on him, and the swoop
           is his answer to you standing there. */
        if (b.state === "hover") {
          b.y = 150 + Math.sin(b.t / 220) * 22;
          b.x = b.homeX + Math.sin(b.t / 520) * 46;
          if (b.t <= 0) { b.state = "swoop"; b.t = 1500; b.sy = b.y; b.sx = b.x; }
        } else if (b.state === "swoop") {
          var k2 = (1500 - b.t) / 1500;
          b.x = b.sx - (b.sx - (S.x - 120)) * k2;
          b.y = b.sy + Math.sin(k2 * Math.PI) * 150;
          if (b.t <= 0) { b.state = "back"; b.t = 1100; b.sx = b.x; }
        } else if (b.state === "back" || b.state === "hurt") {
          var k3 = 1 - Math.max(0, b.t) / (b.state === "hurt" ? 900 : 1100);
          b.x = b.sx + (b.homeX - b.sx) * k3;
          b.y = 150;
          if (b.t <= 0) { b.state = "hover"; b.t = 1400; }
        }

        var dx = Math.abs(b.x - S.x), dy = Math.abs(b.y - (S.y - 22));
        if (dx < 54 && dy < 52 && b.state !== "hurt") {
          /* He is only dangerous while he is actually attacking. Making any contact hurt turned
             every attempt to jump on him into a coin flip, and the fight was unwinnable from a
             realistic ring count. Descending onto him always counts as a hit. */
          if (S.vy > 60) {
            b.hp--;
            b.state = "hurt"; b.t = 900; b.sx = b.x;
            S.vy = -JUMP_V * 0.8;
            say(b.hp > 0 ? "You bounce off the Professor. " + b.hp + " to go." : "The Professor goes down.",
                "mgss-good");
            if (b.hp <= 0) finish(true, "boss");
          } else if (b.state === "swoop") hurt("professor");
        }
      }

      /* ---- per frame -------------------------------------------------------- */
      function tick(dt) {
        if (!S || S.over) return;
        var s = dt / 1000;
        if (S.msgLeft > 0) S.msgLeft -= dt;
        if (S.invuln > 0) S.invuln -= dt;
        S.clock -= dt;
        if (S.clock <= 0) { finish(false, "time"); return; }

        var k = S.keys;
        var fwd = k.any("ArrowRight", "d", "D");
        var back = k.any("ArrowLeft", "a", "A");
        S.rolling = k.any("ArrowDown", "s", "S") && S.onGround;

        if (fwd) S.speed += ACCEL * s;
        else if (back) S.speed -= BRAKE * s;
        else S.speed -= DRAG * s;
        S.speed = Math.max(0, Math.min(MAX_SPD, S.speed));

        if ((k.any(" ", "ArrowUp", "w", "W")) && S.onGround && !S.rolling) {
          S.vy = -JUMP_V; S.onGround = false;
        }

        S.vy += GRAV * s;
        S.y += S.vy * s;
        S.x += S.speed * s;

        if (S.y >= GROUND) {
          if (overPit(S.x)) {
            if (S.y > GROUND + 90) { finish(false, "pit"); return; }
          } else { S.y = GROUND; S.vy = 0; S.onGround = true; }
        } else S.onGround = false;

        /* loose rings you dropped */
        for (var i = 0; i < S.loose.length; i++) {
          var L = S.loose[i];
          L.life -= dt;
          L.vy += GRAV * 0.6 * s;
          L.x += L.vx * s; L.y += L.vy * s;
          if (L.y > GROUND) { L.y = GROUND; L.vy *= -0.5; }
          if (L.life > 0 && Math.abs(L.x - S.x) < 30 && Math.abs(L.y - (S.y - 20)) < 40) {
            L.life = 0; S.rings++;
          }
        }
        S.loose = S.loose.filter(function (l) { return l.life > 0; });

        if (S.phase === "zone") {
          collide();
          if (S.x >= ZONE_LEN) {
            S.phase = "boss";
            S.boss = { x: S.x + 340, homeX: S.x + 340, sx: S.x + 340, y: 150, sy: 150,
                       hp: 3, state: "hover", t: 1200 };
            /* The zone clock is for the zone. He swoops on a three second cycle and needs five
               hits, so leaving the run timer going through the fight meant a player who crossed
               the whole zone at full speed still lost on time every single attempt. */
            S.clock = Math.max(S.clock, 32000);
            say("Professor Nick Robot blocks the way. The clock resets.", "mgss-tell");
          }
        } else if (S.phase === "boss") {
          bossTick(dt);
        }
        draw();
      }

      function overPit(x) {
        for (var i = 0; i < S.items.length; i++) {
          var it = S.items[i];
          if (it.t === "pit" && x > it.x && x < it.x + it.w) return true;
        }
        return false;
      }

      function collide() {
        for (var i = 0; i < S.items.length; i++) {
          var it = S.items[i];
          if (Math.abs(it.x - S.x) > 120) continue;
          if (it.t === "ring" && !it.got) {
            if (Math.abs(it.x - S.x) < 28 && Math.abs(it.y - (S.y - 22)) < 34) {
              it.got = true; S.rings++;
            }
          } else if (it.t === "spikes") {
            if (S.x > it.x - 16 && S.x < it.x + it.w + 16 && S.y >= GROUND - 12) hurt("spikes");
          } else if (it.t === "badnik" && !it.dead) {
            if (Math.abs(it.x - S.x) < 30 && Math.abs(it.y - S.y) < 46) {
              /* Rolling through one is the reward for giving up your jump. Landing on it works too. */
              if (S.rolling || S.vy > 60) {
                it.dead = true; S.rings += 2;
                if (S.vy > 60) S.vy = -JUMP_V * 0.6;
                say("Critter freed.", "mgss-good");
              } else hurt("badnik");
            }
          } else if (it.t === "spring") {
            if (Math.abs(it.x - S.x) < 26 && S.y >= GROUND - 20) {
              S.vy = -JUMP_V * 1.35; S.onGround = false;
              say("Spring!", "mgss-good");
            }
          }
        }
      }

      /* Rings, clock and a bottomless pit are three different endings. */
      var LOSE = {
        "pit": "fall off the zone entirely",
        "time": "run out of time before the end of the zone",
        "hit": "end up flat on your back with no rings left",
        "boss": "go down to Professor Nick Robot"
      };

      function finish(won, why) {
        S.over = true;
        S.why = why;
        if (S.stopLoop) { try { S.stopLoop(); } catch (e) {} S.stopLoop = null; }
        if (S.keys) { try { S.keys.release(); } catch (e) {} }
        draw();
        if (won) A.won(); else A.lost(LOSE[why] || "");
      }

      /* ---- drawing ---------------------------------------------------------- */
      function draw() {
        if (!S || !S.ctx || !A.alive(S.root)) return;
        var c = S.ctx, cam = S.x - PLAYER_X;
        c.clearRect(0, 0, W, H);
        c.fillStyle = "#1d3f6b"; c.fillRect(0, 0, W, H);
        c.fillStyle = "#24557f";
        for (var h = 0; h < 5; h++) {
          var hx = ((h * 420 - cam * 0.25) % (W + 420)) - 210;
          c.beginPath(); c.moveTo(hx, GROUND); c.lineTo(hx + 210, 150); c.lineTo(hx + 420, GROUND);
          c.closePath(); c.fill();
        }
        c.fillStyle = "#3a7a3f"; c.fillRect(0, GROUND, W, H - GROUND);

        /* pits are cut out of the ground */
        S.items.forEach(function (it) {
          var sx = it.x - cam;
          if (sx < -220 || sx > W + 220) return;
          if (it.t === "pit") { c.fillStyle = "#0d1b2a"; c.fillRect(sx, GROUND, it.w, H - GROUND); }
        });

        S.items.forEach(function (it) {
          var sx = it.x - cam;
          if (sx < -80 || sx > W + 80) return;
          if (it.t === "spikes") {
            c.fillStyle = "#c8c8d0";
            for (var q = 0; q < it.w; q += 16) {
              c.beginPath();
              c.moveTo(sx + q, GROUND); c.lineTo(sx + q + 8, GROUND - 20); c.lineTo(sx + q + 16, GROUND);
              c.closePath(); c.fill();
            }
          } else if (it.t === "badnik" && !it.dead) {
            c.fillStyle = "#b04ad0";
            c.fillRect(sx - 15, GROUND - 30, 30, 30);
            c.fillStyle = "#ffe066"; c.fillRect(sx - 8, GROUND - 22, 6, 6); c.fillRect(sx + 3, GROUND - 22, 6, 6);
          } else if (it.t === "spring") {
            c.fillStyle = "#e05a5a"; c.fillRect(sx - 14, GROUND - 12, 28, 12);
          } else if (it.t === "ring" && !it.got) {
            c.strokeStyle = "#ffd23f"; c.lineWidth = 5;
            c.beginPath(); c.arc(sx, it.y, 10, 0, Math.PI * 2); c.stroke();
          }
        });

        S.loose.forEach(function (l) {
          c.strokeStyle = "#ffd23f"; c.lineWidth = 4;
          c.beginPath(); c.arc(l.x - cam, l.y, 8, 0, Math.PI * 2); c.stroke();
        });

        if (S.boss) {
          var bx = S.boss.x - cam;
          c.fillStyle = S.boss.state === "hurt" ? "#ffffff" : "#d0503f";
          c.fillRect(bx - 34, S.boss.y - 26, 68, 52);
          c.fillStyle = "#20202c"; c.fillRect(bx - 16, S.boss.y - 14, 32, 18);
        }

        /* the critter */
        c.save();
        c.translate(PLAYER_X, S.y - 22);
        if (S.invuln > 0 && Math.floor(S.invuln / 90) % 2) c.globalAlpha = 0.4;
        c.fillStyle = "#2f6fd0";
        if (S.rolling) {
          c.beginPath(); c.arc(0, 4, 20, 0, Math.PI * 2); c.fill();
        } else {
          c.beginPath(); c.arc(0, 0, 20, 0, Math.PI * 2); c.fill();
          c.fillStyle = "#f2c9a0"; c.fillRect(8, -8, 12, 10);
        }
        c.restore();
        c.globalAlpha = 1;

        /* hud */
        c.fillStyle = "#fff"; c.font = "bold 18px sans-serif"; c.textAlign = "left";
        c.fillText("RINGS " + S.rings, 24, 34);
        c.fillText(Math.max(0, Math.ceil(S.clock / 1000)) + "s", 24, 58);
        c.textAlign = "right";
        c.fillText(S.phase === "boss" ? "PROFESSOR NICK ROBOT"
                   : Math.max(0, Math.round((ZONE_LEN - S.x) / 100)) + "m to go", W - 24, 34);
        c.fillText("SPEED " + Math.round(S.speed / MAX_SPD * 100) + "%", W - 24, 58);
        if (S.msgLeft > 0) {
          c.textAlign = "center"; c.font = "bold 16px sans-serif";
          c.fillStyle = S.msgCls === "mgss-bad" ? "#ff9a9a"
                       : S.msgCls === "mgss-good" ? "#8ef58e" : "#ffd166";
          c.fillText(S.msg, W / 2, 84);
        }
      }

      return {
        start: function (root) {
          var read = A.reader(A.getVar("$mg_ss_config", null));
          var cv = document.createElement("canvas");
          /* Attributes rather than percentage CSS: a canvas sized only in CSS inside one of these
             hooks lays out 0x0. */
          cv.width = W; cv.height = H;
          cv.className = "mgss-canvas";
          root.innerHTML = "";
          root.appendChild(cv);
          root.appendChild(A.el("div", "mgss-keyhint",
            "Right to run  ·  Left to brake  ·  Space to jump  ·  Down to roll"));

          var ctx = null;
          try { ctx = cv.getContext("2d"); } catch (e) { ctx = null; }

          S = {
            root: root, ctx: ctx,
            x: 120, y: GROUND, vy: 0, speed: 0, onGround: true, rolling: false,
            rings: Number(read("rings", 0)) || 0,
            clock: Number(read("seconds", 75)) * 1000 || 75000,
            invuln: 0, phase: "zone", boss: null, over: false, why: "",
            items: buildZone(), loose: [], msg: "", msgCls: "", msgLeft: 0
          };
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
    try { console.error("Mind Games: Spikey Speedster failed to initialise", e); } catch (_) {}
  }
})();
