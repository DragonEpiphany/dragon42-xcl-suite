/* Uber Plumber Bros - a precision platformer with a life economy.
 *
 * Rules only. Frame, skip links, rAF lifetime, held-key input and the accessibility fallback come
 * from the arcade harness.
 *
 * The record is specific about what separates this from the mod's other platformer: LIVES. It loses
 * to "How many times did you just jump to your death?" and "You lost your last life...", and it
 * promises "distinct worlds", "coins, power ups and extra lives", King Boozer and Princess Plum.
 *
 * So Spikey Speedster is momentum you protect and this is precision against a finite resource. You
 * have complete control of where you are; the difficulty is in the geometry, and a death costs one
 * of three lives rather than ending the run. Power states are the intermediate cushion: big absorbs
 * a hit and drops you to small, small dies.
 *
 * Three short worlds, a flagpole at the end of each, and King Boozer in the way of the last one.
 */
;(function () {
  "use strict";
  try {
    if (!window.GE || !window.GE.mgArcade) return;

    window.GE.mgArcade.register("plumber", function (A) {

      var W = 960, H = 420;
      var GROUND = 330, CAM_X = 300;
      var GRAV = 2400, JUMP_V = 730, RUN = 300, SPRINT = 430, ACC = 2200, FRICTION = 1900;
      /* How high a full-hold jump actually reaches. Level generation is derived from this so a
         platform can never be placed somewhere the jump cannot go. */
      var JUMP_H = (JUMP_V * JUMP_V) / (2 * GRAV);
      var WORLDS = 3;

      var S = null;

      /* ---- world building ---------------------------------------------------
         Ground is a run of segments with gaps between them; everything else hangs off that. Later
         worlds get wider gaps and more of them, which is the entire difficulty curve. */
      function buildWorld(n) {
        var segs = [], plats = [], blocks = [], enemies = [], coins = [];
        var x = 0, len = 3600 + n * 500;
        var gapMin = 90 + n * 18, gapMax = 130 + n * 26;

        while (x < len) {
          var w = 380 + Math.random() * 420;
          segs.push({ x: x, w: w });

          /* things standing on this stretch of ground */
          if (Math.random() < 0.62) {
            var ex = x + 120 + Math.random() * (w - 200);
            var edir = Math.random() < 0.5 ? -1 : 1;
            enemies.push({ x: ex, x0: ex, y: GROUND, dir: edir, dir0: edir,
                           alive: true, speed: 52 + n * 10 });
          }
          if (Math.random() < 0.55) {
            var bx = x + 90 + Math.random() * (w - 180);
            blocks.push({ x: bx, y: GROUND - 132, used: false,
                          kind: Math.random() < 0.28 ? "mushroom" : "coin" });
          }
          if (Math.random() < 0.5) {
            /* Derived from the jump arc, never guessed. A full-height jump rises JUMP_V^2 / 2*GRAV,
               which is about 111px; platforms used to be placed 96 to 156px up, so anything past
               111 simply could not be reached and roughly half the range was impossible. Sitting
               them between 55% and 87% of the arc leaves room to actually land on one rather than
               grazing the apex. */
            var px = x + 60 + Math.random() * (w - 160);
            var py = GROUND - (JUMP_H * 0.55 + Math.random() * JUMP_H * 0.32);
            plats.push({ x: px, y: py, w: 120 + Math.random() * 90 });
            for (var c = 0; c < 3; c++) coins.push({ x: px + 30 + c * 34, y: py - 34, got: false });
          }
          for (var g = 0; g < 4; g++) {
            if (Math.random() < 0.5) coins.push({ x: x + 80 + g * 70, y: GROUND - 52, got: false });
          }
          x += w + (gapMin + Math.random() * (gapMax - gapMin));
        }
        var last = segs[segs.length - 1];
        return { segs: segs, plats: plats, blocks: blocks, enemies: enemies, coins: coins,
                 flagX: last.x + last.w - 70, endX: last.x + last.w,
                 boozer: n === WORLDS ? { x: last.x + last.w - 340, y: GROUND, dir: -1,
                                          t: 0, hammers: [] } : null };
      }

      function say(t, cls) { S.msg = t; S.msgCls = cls || ""; S.msgLeft = 1500; }

      /* ---- geometry --------------------------------------------------------- */
      function groundAt(x) {
        var segs = S.world.segs;
        for (var i = 0; i < segs.length; i++) {
          if (x >= segs[i].x && x <= segs[i].x + segs[i].w) return GROUND;
        }
        return null;                       /* over a gap */
      }

      function surfacesAt(x) {
        /* Every height that could hold the player up at this x, with no regard to how far away it
           is vertically. Tested across the WIDTH of the feet rather than a single centre point: a
           point test drops you the instant your centre clears the edge, while half your body is
           still visibly over solid ground, and it reads as the floor swallowing you. */
        var out = [];
        var g = groundAt(x - 11);
        if (g === null) g = groundAt(x + 11);
        if (g === null) g = groundAt(x);
        if (g !== null) out.push(g);
        S.world.plats.forEach(function (p) {
          if (x > p.x - 6 && x < p.x + p.w + 6) out.push(p.y);
        });
        return out;
      }

      function landingSurface(x, wasY, y) {
        /* A SWEPT test: the topmost surface the feet actually crossed between the last frame and
           this one.

           This used to ask "is there a surface within 6px of my feet", which quietly made landing
           depend on falling slowly. Walking works under that rule because gravity only moves you a
           pixel or two per frame, but a jump comes down at around nine pixels per frame, overshoots
           the window, and the test then reports NO GROUND AT ALL - so the player drops straight
           through solid floor. Reported from play as "if you jump you fall even on solid ground",
           and it is why the autopilot lost every run inside eight seconds.

           Sweeping the interval instead has no speed limit in it, and it fixes falling through thin
           platforms at speed for free. */
        var best = null;
        surfacesAt(x).forEach(function (s) {
          if (wasY <= s + 2 && y >= s) {
            if (best === null || s < best) best = s;
          }
        });
        return best;
      }

      function resetWorld(world) {
        if (!world) return;
        world.enemies.forEach(function (e) {
          e.alive = true;
          if (e.x0 !== undefined) e.x = e.x0;
          if (e.dir0 !== undefined) e.dir = e.dir0;
        });
        world.coins.forEach(function (c) { c.got = false; });
        world.blocks.forEach(function (b) { b.used = false; });
        if (world.boozer) {
          world.boozer.hammers.length = 0;
          world.boozer.t = 0;
        }
      }

      /* ---- damage and death -------------------------------------------------- */
      function hurt() {
        if (S.invuln > 0 || S.over) return;
        if (S.power > 0) {
          S.power--;
          S.invuln = 1400;
          say(S.power === 1 ? "You shrink back down." : "You lose the mushroom.", "mgp-bad");
          return;
        }
        die("hit");
      }

      function die(why) {
        if (S.over) return;
        S.lives--;
        if (S.lives <= 0) { finish(false, why); return; }
        say(why === "pit" ? "Down a hole. " + S.lives + " left."
                          : "That hurt. " + S.lives + " left.", "mgp-bad");
        /* Put the SAME level back, rather than rolling a new one. Losing a life is a setback, not
           a reshuffle - regenerating meant the gap that killed you was gone and a different one
           was somewhere else, so the level could never be learned and dying felt arbitrary. */
        resetWorld(S.world);
        S.x = 80; S.y = GROUND; S.vx = 0; S.vy = 0; S.power = Math.max(0, S.power);
        S.invuln = 1200;
      }

      /* The record loses to two different sentences - "How many times did you just jump to your
         death?" and "You lost your last life..." - so the screen should not use one for both. */
      var LOSE = {
        "pit": "jump to your death one time too many",
        "hit": "lose your last life to something with a face"
      };
      function finish(won, why) {
        S.over = true; S.why = why;
        if (S.stopLoop) { try { S.stopLoop(); } catch (e) {} S.stopLoop = null; }
        if (S.keys) { try { S.keys.release(); } catch (e) {} }
        draw();
        if (won) A.won(); else A.lost(LOSE[why] || "");
      }

      /* ---- King Boozer ------------------------------------------------------- */
      function boozerTick(dt) {
        var b = S.world.boozer;
        if (!b) return;
        b.t -= dt;
        b.x += b.dir * 42 * (dt / 1000);
        if (b.x < S.world.flagX - 460) b.dir = 1;
        if (b.x > S.world.flagX - 130) b.dir = -1;
        if (b.t <= 0) {
          b.t = 1300;
          b.hammers.push({ x: b.x, y: GROUND - 70, vx: -190, vy: -320 });
        }
        for (var i = 0; i < b.hammers.length; i++) {
          var hm = b.hammers[i];
          hm.vy += GRAV * 0.55 * (dt / 1000);
          hm.x += hm.vx * (dt / 1000); hm.y += hm.vy * (dt / 1000);
          if (Math.abs(hm.x - S.x) < 22 && Math.abs(hm.y - (S.y - 24)) < 28) { hm.y = 9999; hurt(); }
        }
        b.hammers = b.hammers.filter(function (h) { return h.y < 900 && h.x > S.x - 700; });

        if (Math.abs(b.x - S.x) < 30 && Math.abs(b.y - S.y) < 46) hurt();
      }

      /* ---- per frame --------------------------------------------------------- */
      function tick(dt) {
        if (!S || S.over) return;
        var s = dt / 1000;
        if (S.msgLeft > 0) S.msgLeft -= dt;
        if (S.invuln > 0) S.invuln -= dt;

        var k = S.keys;
        var right = k.any("ArrowRight", "d", "D");
        var left = k.any("ArrowLeft", "a", "A");
        var sprint = k.any("Shift", "x", "X");
        var top = sprint ? SPRINT : RUN;

        if (right) S.vx += ACC * s;
        else if (left) S.vx -= ACC * s;
        else {
          if (S.vx > 0) S.vx = Math.max(0, S.vx - FRICTION * s);
          else S.vx = Math.min(0, S.vx + FRICTION * s);
        }
        S.vx = Math.max(-top, Math.min(top, S.vx));

        var jump = k.any(" ", "ArrowUp", "w", "W");
        if (jump && S.onGround) { S.vy = -JUMP_V; S.onGround = false; S.holding = true; }
        /* Variable height: releasing early cuts the rise, which is what makes a short hop possible. */
        if (!jump && S.holding && S.vy < -220) { S.vy = -220; S.holding = false; }
        if (S.vy >= 0) S.holding = false;

        S.vy += GRAV * s;
        var wasY = S.y;
        S.x += S.vx * s;
        S.y += S.vy * s;
        if (S.x < 20) { S.x = 20; S.vx = 0; }

        /* landing */
        S.onGround = false;
        if (S.vy >= 0) {
          /* Standing is the same case as landing: gravity nudges the feet a fraction below the
             surface every frame and the sweep puts them straight back on it. The old code had a
             separate `else if (S.vy === 0)` arm for "standing on a ledge" which could never run at
             all, because the branch above already claims every vy >= 0. */
          var surf = landingSurface(S.x, wasY, S.y);
          if (surf !== null) {
            S.y = surf; S.vy = 0; S.onGround = true;
          }
        }
        if (S.y > H + 120) { die("pit"); return; }

        /* blocks, hit from underneath */
        S.world.blocks.forEach(function (b) {
          if (b.used) return;
          if (S.vy < 0 && Math.abs(b.x - S.x) < 26 &&
              Math.abs((S.y - 46) - b.y) < 26) {
            b.used = true; S.vy = 60;
            if (b.kind === "mushroom" && S.power < 2) {
              S.power++;
              say(S.power === 2 ? "Fire flower!" : "Mushroom. You grow.", "mgp-good");
            } else { S.coins += 3; say("Coins.", "mgp-good"); }
          }
        });

        S.world.coins.forEach(function (c) {
          if (!c.got && Math.abs(c.x - S.x) < 24 && Math.abs(c.y - (S.y - 26)) < 32) {
            c.got = true; S.coins++;
            if (S.coins % 100 === 0) { S.lives++; say("100 coins. Extra life.", "mgp-good"); }
          }
        });

        S.world.enemies.forEach(function (e) {
          if (!e.alive) return;
          e.x += e.dir * e.speed * s;
          if (groundAt(e.x + e.dir * 20) === null) e.dir *= -1;
          if (Math.abs(e.x - S.x) < 26 && Math.abs(e.y - S.y) < 44) {
            if (S.vy > 80) { e.alive = false; S.vy = -JUMP_V * 0.62; say("Stomped.", "mgp-good"); }
            else hurt();
          }
        });

        boozerTick(dt);

        if (S.x >= S.world.flagX) {
          if (S.worldNo >= WORLDS) { finish(true, "flag"); return; }
          S.worldNo++;
          S.world = buildWorld(S.worldNo);
          S.x = 80; S.y = GROUND; S.vx = 0; S.vy = 0;
          say("World " + S.worldNo + ".", "mgp-good");
        }
        draw();
      }

      /* ---- drawing ----------------------------------------------------------- */
      function draw() {
        if (!S || !S.ctx || !A.alive(S.root)) return;
        var c = S.ctx, cam = S.x - CAM_X;
        c.clearRect(0, 0, W, H);
        c.fillStyle = "#5c94fc"; c.fillRect(0, 0, W, H);

        c.fillStyle = "#7bc44c";
        S.world.segs.forEach(function (g) {
          c.fillRect(g.x - cam, GROUND, g.w, H - GROUND);
        });
        c.fillStyle = "#8b5a2b";
        S.world.segs.forEach(function (g) { c.fillRect(g.x - cam, GROUND + 16, g.w, H - GROUND - 16); });

        c.fillStyle = "#c86428";
        S.world.plats.forEach(function (p) { c.fillRect(p.x - cam, p.y, p.w, 16); });

        S.world.blocks.forEach(function (b) {
          c.fillStyle = b.used ? "#8a6a3a" : "#e8b830";
          c.fillRect(b.x - cam - 16, b.y - 16, 32, 32);
          if (!b.used) {
            c.fillStyle = "#7a5a10"; c.font = "bold 20px sans-serif"; c.textAlign = "center";
            c.fillText("?", b.x - cam, b.y + 7);
          }
        });

        /* Filled discs, not stroked outlines. Stroking a circle draws a RING, which is the other
           platformer's collectible entirely - this one counts coins and said so on the HUD while
           drawing Spikey Speedster's pickup. */
        S.world.coins.forEach(function (co) {
          if (co.got) return;
          var cx = co.x - cam;
          c.fillStyle = "#ffd23f";
          c.beginPath(); c.arc(cx, co.y, 9, 0, Math.PI * 2); c.fill();
          c.fillStyle = "#e0a81f";
          c.beginPath(); c.arc(cx, co.y, 6, 0, Math.PI * 2); c.fill();
          c.fillStyle = "#fff0a8";
          c.fillRect(cx - 2, co.y - 4, 4, 8);
        });

        c.fillStyle = "#a0522d";
        S.world.enemies.forEach(function (e) {
          if (!e.alive) return;
          c.fillRect(e.x - cam - 15, e.y - 28, 30, 28);
        });

        if (S.world.boozer) {
          var b = S.world.boozer;
          c.fillStyle = "#2fa02f"; c.fillRect(b.x - cam - 26, b.y - 56, 52, 56);
          c.fillStyle = "#e8d030"; c.fillRect(b.x - cam - 14, b.y - 44, 28, 16);
          c.fillStyle = "#c0c0c8";
          b.hammers.forEach(function (h) { c.fillRect(h.x - cam - 7, h.y - 7, 14, 14); });
        }

        /* flagpole */
        c.fillStyle = "#ffffff"; c.fillRect(S.world.flagX - cam, GROUND - 190, 5, 190);
        c.fillStyle = "#e04040";
        c.beginPath();
        c.moveTo(S.world.flagX - cam + 5, GROUND - 185);
        c.lineTo(S.world.flagX - cam + 55, GROUND - 168);
        c.lineTo(S.world.flagX - cam + 5, GROUND - 150);
        c.closePath(); c.fill();

        /* the plumber */
        var ph = S.power > 0 ? 46 : 32;
        if (!(S.invuln > 0 && Math.floor(S.invuln / 80) % 2)) {
          c.fillStyle = S.power === 2 ? "#f0f0f0" : "#d02020";
          c.fillRect(CAM_X - 13, S.y - ph, 26, ph);
          c.fillStyle = "#3060c0";
          c.fillRect(CAM_X - 13, S.y - ph * 0.45, 26, ph * 0.45);
        }

        c.fillStyle = "#fff"; c.font = "bold 17px sans-serif"; c.textAlign = "left";
        c.fillText("WORLD " + S.worldNo + "-1", 22, 30);
        c.fillText("LIVES " + S.lives, 22, 52);
        c.textAlign = "right";
        c.fillText("COINS " + S.coins, W - 22, 30);
        c.fillText(S.power === 2 ? "FIRE" : S.power === 1 ? "BIG" : "SMALL", W - 22, 52);
        if (S.msgLeft > 0) {
          c.textAlign = "center"; c.font = "bold 16px sans-serif";
          c.fillStyle = S.msgCls === "mgp-bad" ? "#ffb0b0" : "#c8ffc8";
          c.fillText(S.msg, W / 2, 78);
        }
      }

      return {
        start: function (root) {
          var read = A.reader(A.getVar("$mg_plumb_config", null));
          var cv = document.createElement("canvas");
          cv.width = W; cv.height = H;
          cv.className = "mgp-canvas";
          root.innerHTML = "";
          root.appendChild(cv);
          root.appendChild(A.el("div", "mgp-keyhint",
            "Arrows to move  ·  Space to jump (hold for higher)  ·  X to run"));
          var ctx = null;
          try { ctx = cv.getContext("2d"); } catch (e) { ctx = null; }

          S = {
            root: root, ctx: ctx,
            worldNo: 1, x: 80, y: GROUND, vx: 0, vy: 0,
            onGround: true, holding: false,
            lives: Number(read("lives", 3)) || 3,
            coins: 0, power: 0, invuln: 0,
            over: false, why: "", msg: "", msgCls: "", msgLeft: 0
          };
          S.world = buildWorld(1);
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
    try { console.error("Mind Games: Uber Plumber Bros failed to initialise", e); } catch (_) {}
  }
})();
