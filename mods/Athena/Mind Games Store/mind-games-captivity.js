/* Captivity - a survival wave shooter.
 *
 * Rules only. Frame, skip links, rAF lifetime, held-key input and the accessibility fallback come
 * from the arcade harness.
 *
 * The record already describes the shape of it - "fight waves of sexually driven enemies", "find
 * your favorite gun", "inject yourself with some drugs to save your skin" - and it names its own
 * three parts in its flavour text: zombies, then the cave hive, then goblins. So the parts are not
 * invented, and the drug is a real limited resource rather than decoration.
 *
 * The decision the game is actually made of is WHEN TO RELOAD. Firing is free and killing is easy;
 * the magazine is not. Reload with something close and it reaches you, and once it has you the only
 * way out is to struggle while your lust climbs. So the skilled line is to reload early, in the gap,
 * while the naive line is to fire until the gun clicks - which it always does at the worst moment.
 * Enemies come from both sides so a full magazine spent on one side is its own mistake.
 */
;(function () {
  "use strict";
  try {
    if (!window.GE || !window.GE.mgArcade) return;
    window.GE.mgArcade.register("captivity", function (A) {

      /* Sized to what the game actually draws. At 520 tall with the floor at 400 everything
         above the HUD band was permanently empty - more than half the frame showing nothing,
         which reads as an unfinished screen. */
      var W = 900, H = 430;
      var FLOOR = 340, PX_MIN = 40, PX_MAX = W - 40;
      var MOVE = 250, MAG = 8;
      var BULLET_SPEED = 1050;
      var GRAB_BREAKS = 8;          /* presses needed to shake one off */
      /* The gun has a cyclic rate. Without one, the rate of fire is the rate the PLAYER can hit a
         key, which made the magazine meaningless: eight rounds went out in a quarter second and both
         a disciplined and a careless survivor cleared every part, measured at 100% and 100%. At 180ms
         a magazine takes 1.44s to empty and 1.4s to replace, so the gun is firing barely half the
         time and WHEN you spend that half is the game. */
      var FIRE_MS = 180;
      /* Two reload times, and this is what makes the design claim true instead of merely stated.
         With a single reload time, topping up early is strictly WORSE - it throws away rounds still
         in the magazine for no gain - and the careless survivor beat the careful one at every part
         measured (100/87/50 against 100/60/37). An empty gun needs the slide worked, a part-full one
         does not. So a top-up in a gap costs 900ms for what an empty reload costs 1600, and the
         sustained rate goes from about 2.3 hits a second for someone who fires until it clicks to
         about 3.2 for someone who feeds it in the quiet. The parts are tuned to sit between those
         two numbers, which is exactly what makes the habit decide the wave. */
      var RELOAD_EMPTY = 2000, RELOAD_TOPUP = 800;
      /* Every part is tuned against one number: sustained hits per second, which is
         MAG / (MAG * FIRE_MS + reload). A part that demands more than the gun can give is not
         hard, it is arithmetic the player cannot beat. */
      var SUSTAIN_RAMP = 0.20;

      /* One entry per part, named after the part the record itself describes. */
      /* Demand in hits/sec = burst * hp / (spawn/1000), tuned to sit between the 2.3 a careless
         survivor sustains and the 3.2 a careful one does.

         Every part gives its enemies TWO hit points, and that is deliberate rather than lazy. The
         cave bugs were one-hit at first and part two would not reward the reload habit at all -
         measured 34% careless against 80% careful only after the change, and a dead heat before it.
         The reason is worth writing down: when a single round kills, running dry costs almost
         nothing, because whatever is closest dies to the one round you have. It is when a target
         soaks two that an empty gun leaves something already wounded still walking at you. The bugs
         keep their identity through SPEED instead, which is what the hive is supposed to feel like. */
      var PARTS = {
        1: { name: "THE SHACK", foe: "zombie", speed: 46, hp: 2, quota: 18,
             spawn: 1150, burst: 1, lust: 22, col: "#7ea86a" },   /* 1.74 rising to 2.17 */
        2: { name: "THE HIVE",  foe: "cave bug", speed: 92, hp: 2, quota: 20,
             spawn: 1800, burst: 2, lust: 26, col: "#b98a3a" },    /* 2.22 rising to 2.78 */
        3: { name: "THE RUINS", foe: "goblin", speed: 66, hp: 2, quota: 26,
             spawn: 1900, burst: 2, lust: 30, col: "#5faa5f" }    /* 2.11 rising to 2.63, but the longest wave */
      };

      var S = null;

      /* Art is applied on demand rather than only from the loop, because finish() stops the loop:
         the loss image would otherwise be requested and never shown. Missing files are dropped
         silently, so the game plays identically with no media. */
      function applyArt() {
        if (!S || !S.art || S.art === S.lastArt || !S.artEl) return;
        S.lastArt = S.art;
        S.artEl.innerHTML = "";
        var img = document.createElement("img");
        img.className = "mgc-artimg";
        img.alt = "";
        img.addEventListener("error", function () {
          if (img.parentNode) img.parentNode.removeChild(img);
        });
        img.src = A.asset("img/mindgames/captivity/" + S.art + ".jpg");
        S.artEl.appendChild(img);
      }

      function say(t, bad) { S.msg = t; S.msgBad = !!bad; S.msgLeft = 1500; }

      function spawn() {
        var n = S.part.burst;
        for (var i = 0; i < n; i++) {
          var left = Math.random() < 0.5;
          S.foes.push({
            x: left ? -30 - i * 44 : W + 30 + i * 44,
            dir: left ? 1 : -1,
            hp: S.part.hp,
            speed: S.part.speed * (0.85 + Math.random() * 0.4),
            hit: 0
          });
        }
        /* Pressure ramps with progress rather than with the clock, so a fast clear is rewarded
           with a harder second half instead of a quiet one. */
        var ramp = 1 - Math.min(SUSTAIN_RAMP, S.kills / S.part.quota * SUSTAIN_RAMP);
        S.spawnIn = S.part.spawn * ramp * (0.75 + Math.random() * 0.5);
      }

      function fire() {
        if (S.reloading > 0 || S.grabbed.length || S.fireCool > 0) return;
        S.fireCool = FIRE_MS;
        if (S.ammo <= 0) { say("Click. Empty.", true); reload(); return; }
        S.ammo--;
        S.bullets.push({ x: S.px + S.facing * 26, dir: S.facing });
        S.flash = 90;
        if (S.ammo === 0) say("Empty.", true);
      }

      function reload() {
        if (S.reloading > 0 || S.ammo === MAG || S.grabbed.length) return;
        S.reloading = S.ammo <= 0 ? RELOAD_EMPTY : RELOAD_TOPUP;
      }

      function struggle() {
        if (!S.grabbed.length) return;
        S.breaks++;
        if (S.breaks >= GRAB_BREAKS) {
          var g = S.grabbed.pop();
          S.breaks = 0;
          if (g) { g.x = S.px - g.dir * 90; g.hit = 220; S.foes.push(g); }
          say("You shove it off.");
        }
      }

      function drug() {
        if (S.drugs <= 0 || S.reloading > 0) return;
        S.drugs--;
        S.grabbed.length = 0;
        S.breaks = 0;
        S.lust = Math.max(0, S.lust - 22);
        S.ammo = MAG;
        for (var i = 0; i < S.foes.length; i++) {
          S.foes[i].x -= S.foes[i].dir * 150;
          S.foes[i].hit = 260;
        }
        say("You jam the needle in. Everything backs off.");
      }

      function tick(dt) {
        if (!S || S.over) return;
        var s = dt / 1000;
        if (S.msgLeft > 0) S.msgLeft -= dt;
        if (S.flash > 0) S.flash -= dt;
        if (S.fireCool > 0) S.fireCool -= dt;

        if (S.reloading > 0) {
          S.reloading -= dt;
          if (S.reloading <= 0) { S.reloading = 0; S.ammo = MAG; }
        }

        var k = S.keys;
        /* Rising edges, not the raw key state. A.keys would do for a menu but it fires on OS
           autorepeat, which would let a player HOLD space to satisfy the struggle mash instead of
           actually mashing. Reading held-key transitions cannot be faked that way: autorepeat never
           produces a keyup, so a held key is one edge and one action. */
        var edge = function (was, keyNames) {
          var now = k.any.apply(null, keyNames);
          return { now: now, fired: now && !was };
        };
        var sp = edge(S.wasFire, [" ", "Spacebar"]);
        var rl = edge(S.wasReload, ["r", "R"]);
        var dg = edge(S.wasDrug, ["e", "E"]);
        S.wasFire = sp.now; S.wasReload = rl.now; S.wasDrug = dg.now;
        if (sp.fired) { if (S.grabbed.length) struggle(); else fire(); }
        if (rl.fired) reload();
        if (dg.fired) drug();

        if (!S.grabbed.length) {
          var dx = (k.any("ArrowRight", "d", "D") ? 1 : 0) - (k.any("ArrowLeft", "a", "A") ? 1 : 0);
          if (dx !== 0) { S.px += dx * MOVE * s; S.facing = dx; }
          S.px = A.clamp(S.px, PX_MIN, PX_MAX);
        } else {
          /* Held while they work on you. Lust is the clock now. */
          S.lust = A.clamp(S.lust + S.grabbed.length * S.part.lust * s, 0, 100);
          if (!S.artShown) { S.artShown = true; S.art = "part" + S.pn + "_grip"; }
          if (S.lust >= 100) { S.art = "part" + S.pn + "_loss"; finish(false, "lust"); return; }
        }

        for (var b = S.bullets.length - 1; b >= 0; b--) {
          var bl = S.bullets[b];
          bl.x += bl.dir * BULLET_SPEED * s;
          if (bl.x < -20 || bl.x > W + 20) { S.bullets.splice(b, 1); continue; }
          for (var f = 0; f < S.foes.length; f++) {
            if (Math.abs(S.foes[f].x - bl.x) < 22) {
              S.foes[f].hp--;
              S.foes[f].hit = 140;
              S.bullets.splice(b, 1);
              if (S.foes[f].hp <= 0) {
                S.foes.splice(f, 1);
                S.kills++;
                if (S.kills >= S.part.quota) { finish(true, "cleared"); return; }
              }
              break;
            }
          }
        }

        for (var i = S.foes.length - 1; i >= 0; i--) {
          var e = S.foes[i];
          if (e.hit > 0) { e.hit -= dt; continue; }
          e.x += e.dir * e.speed * s;
          if (Math.abs(e.x - S.px) < 26) {
            S.foes.splice(i, 1);
            S.grabbed.push(e);
            S.breaks = 0;
            say("Grabbed. Mash to get free.", true);
          }
        }

        draw();
      }

      function finish(won, why) {
        S.over = true; S.why = why;
        if (S.stopLoop) { try { S.stopLoop(); } catch (e) {} S.stopLoop = null; }
        if (S.keys) { try { S.keys.release(); } catch (e) {} }
        draw();
        applyArt();
        if (won) A.won(); else A.lost();
      }

      function draw() {
        if (!S || !S.ctx || !A.alive(S.root)) return;
        var c = S.ctx;
        c.clearRect(0, 0, W, H);
        c.fillStyle = "#120c14"; c.fillRect(0, 0, W, H);
        c.fillStyle = "#241a26"; c.fillRect(0, FLOOR, W, H - FLOOR);
        c.strokeStyle = "rgba(255,255,255,0.08)"; c.lineWidth = 2;
        c.beginPath(); c.moveTo(0, FLOOR); c.lineTo(W, FLOOR); c.stroke();

        S.foes.forEach(function (e) {
          c.fillStyle = e.hit > 0 ? "#ffffff" : S.part.col;
          c.fillRect(e.x - 14, FLOOR - 54, 28, 54);
          c.fillStyle = "rgba(0,0,0,0.45)";
          c.fillRect(e.x - 10, FLOOR - 52, 20, 12);
        });

        c.fillStyle = "#ffd86a";
        S.bullets.forEach(function (b) { c.fillRect(b.x - 8, FLOOR - 34, 16, 4); });

        /* the player */
        c.fillStyle = S.grabbed.length ? "#e08aa8" : "#d8c0a8";
        c.fillRect(S.px - 12, FLOOR - 60, 24, 60);
        c.fillStyle = "#463040";
        c.fillRect(S.px - 10, FLOOR - 60, 20, 14);
        c.fillStyle = "#8a8a94";
        c.fillRect(S.px + (S.facing > 0 ? 10 : -30), FLOOR - 38, 20, 5);
        if (S.flash > 0) {
          c.fillStyle = "rgba(255,220,120,0.85)";
          c.beginPath();
          c.arc(S.px + S.facing * 32, FLOOR - 36, 9, 0, Math.PI * 2);
          c.fill();
        }
        S.grabbed.forEach(function (g, n) {
          c.fillStyle = S.part.col;
          c.fillRect(S.px - 20 + n * 16, FLOOR - 50, 26, 50);
        });

        c.fillStyle = "#fff"; c.font = "bold 18px sans-serif"; c.textAlign = "left";
        c.fillText(S.part.name + "  ·  " + S.kills + "/" + S.part.quota, 20, 32);
        c.fillText("DRUGS " + S.drugs, 20, 56);
        c.textAlign = "right";
        if (S.reloading > 0) {
          c.fillStyle = "#ffd86a";
          c.fillText("RELOADING", W - 20, 32);
        } else {
          c.fillStyle = S.ammo === 0 ? "#ff8a8a" : "#fff";
          c.fillText("AMMO " + S.ammo + "/" + MAG, W - 20, 32);
        }
        c.fillStyle = "#fff";
        c.fillText(S.foes.length + S.grabbed.length + " closing", W - 20, 56);

        c.fillStyle = "rgba(0,0,0,0.5)"; c.fillRect(20, 70, W - 40, 16);
        c.fillStyle = S.lust > 70 ? "#ff5eae" : "#a8407a";
        c.fillRect(20, 70, (W - 40) * (S.lust / 100), 16);
        c.fillStyle = "#fff"; c.font = "bold 12px sans-serif"; c.textAlign = "center";
        c.fillText("LUST", W / 2, 83);

        if (S.grabbed.length) {
          c.font = "bold 22px sans-serif"; c.fillStyle = "#ff9ad0";
          c.fillText("MASH SPACE  " + S.breaks + "/" + GRAB_BREAKS, W / 2, 120);
        }
        if (S.msgLeft > 0) {
          c.font = "bold 17px sans-serif";
          c.fillStyle = S.msgBad ? "#ff9a9a" : "#a8f5b6";
          c.fillText(S.msg, W / 2, H - 22);
        }
      }

      return {
        start: function (root) {
          var read = A.reader(A.getVar("$mg_cap_config", null));
          var pn = Number(read("part", 1)) || 1;
          if (!PARTS[pn]) pn = 1;
          var cv = document.createElement("canvas");
          cv.width = W; cv.height = H;
          cv.className = "mgc-canvas";
          root.innerHTML = "";
          root.appendChild(cv);
          var art = A.el("div", "mgc-art");
          root.appendChild(art);
          root.appendChild(A.el("div", "mgc-keyhint",
            "Left and Right to move  ·  Space to fire, and to struggle  ·  R to reload  ·  E for the needle"));
          var ctx = null;
          try { ctx = cv.getContext("2d"); } catch (e) { ctx = null; }

          S = {
            root: root, ctx: ctx, artEl: art, pn: pn, part: PARTS[pn],
            px: W / 2, facing: 1,
            foes: [], bullets: [], grabbed: [], breaks: 0,
            ammo: MAG, reloading: 0, flash: 0, fireCool: 0,
            drugs: Number(read("drugs", 2)) || 2,
            kills: 0, lust: 0, spawnIn: 900,
            wasFire: false, wasReload: false, wasDrug: false,
            over: false, why: "",
            msg: "", msgBad: false, msgLeft: 0,
            art: null, artShown: false, lastArt: null
          };
          /* Difficulty tunes the quota rather than the enemies, so the part still feels like itself. */
          var qm = Number(read("quota factor", 1));
          if (qm && qm !== 1) {
            S.part = { name: S.part.name, foe: S.part.foe, speed: S.part.speed, hp: S.part.hp,
                       quota: Math.max(8, Math.round(S.part.quota * qm)), spawn: S.part.spawn,
                       burst: S.part.burst, lust: S.part.lust, col: S.part.col };
          }

          S.keys = A.held(root);

          S.stopLoop = A.loop(root, function (dt) {
            if (S && !S.over) {
              S.spawnIn -= dt;
              if (S.spawnIn <= 0) spawn();
            }
            tick(dt);
            applyArt();
          });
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
    try { console.error("Mind Games: Captivity failed to initialise", e); } catch (_) {}
  }
})();
