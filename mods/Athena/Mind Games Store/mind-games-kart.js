/* Uber Plumber Kart - a top-down arcade racer.
 *
 * Rules only. Frame, skip links, the rAF lifetime, held-key input and the accessibility fallback
 * all come from the arcade harness.
 *
 * The record asks for "fast-paced go-kart cups" with power-ups and rivals, and its lose text names
 * the genre's signature moment outright: "You almost had first place, but got wrecked by a powerup
 * just before the finish line." So this is a real race against real opponents, not a lane-dodger.
 *
 * Four circuits, cycled by the record's own win count so a cup runs through different tracks.
 * Eight karts, three laps, position decided by distance along the centreline.
 *
 * Item quality is worse the higher you are placed - leading gets you a banana, running sixth gets
 * you the bolt or a spiny - and the spiny hits whoever leads from anywhere, so the front is a
 * dangerous place to be.
 *
 * BE HONEST ABOUT WHAT THAT BUYS. This was designed as "hold your items and do not lead early",
 * and the balance sim does not support that: firing items the instant you get them wins as often
 * as banking them for the last lap, within noise. What the position table and the spiny DO buy is
 * jeopardy at the front - adding the spiny took a strong driver from 91% to 85% - and a reason for
 * the back of the field to be dangerous. This is a DRIVING game where items add risk, not an item
 * management game, and the sim's item policy is a crude model of a real player's timing, so read
 * that as "not measurable here" rather than "cannot matter".
 *
 * Drawn on a canvas because a rotating track is miserable in DOM. The canvas carries explicit width
 * and height ATTRIBUTES rather than percentage CSS: a canvas sized only by CSS inside one of this
 * game's hooks lays out 0x0, which has bitten this mod family before.
 */
;(function () {
  "use strict";
  try {
    if (!window.GE || !window.GE.mgArcade) return;

    window.GE.mgArcade.register("kart", function (A) {

      var W = 1000, H = 620;            /* logical canvas space */
      var LAPS = 3, FIELD = 8;

      /* Control points; the centreline is splined from these so a handful of points gives a smooth
         closed circuit and the AI has something dense to follow. */
      var TRACKS = [
        { name: "Mushroom Circuit", width: 82, pts: [
          [200,140],[500,100],[800,150],[880,310],[800,480],[500,540],[200,490],[120,310]] },
        { name: "Plumber Pass", width: 74, pts: [
          [150,120],[420,90],[520,240],[700,180],[870,260],[840,460],[600,540],[430,430],
          [280,520],[110,400],[140,260]] },
        { name: "Rainbow Alley", width: 66, pts: [
          [160,300],[260,140],[430,120],[520,250],[640,130],[810,160],[880,320],[780,470],
          [620,420],[520,530],[350,520],[220,440]] },
        { name: "Boiler Bypass", width: 70, pts: [
          [130,180],[380,110],[560,170],[520,300],[300,300],[280,420],[520,470],[720,420],
          [760,270],[880,240],[900,430],[800,540],[420,570],[170,470]] }
      ];

      var RIVALS = ["Marco", "Luis", "Princess", "Toadstool", "Yosh", "Wario-ish",
                    "Donkey", "Bowsah", "Koopa", "Daisy-like"];

      /* Item odds by position. First place is meant to be a bad place to be holding an item box. */
      var ITEM_TABLE = {
        1: [["banana", 6], ["boost", 1]],
        2: [["banana", 5], ["boost", 3]],
        3: [["banana", 4], ["boost", 4], ["shell", 2]],
        4: [["banana", 2], ["boost", 4], ["shell", 4]],
        5: [["boost", 3], ["shell", 5], ["bolt", 1]],
        6: [["boost", 2], ["shell", 4], ["bolt", 2], ["spiny", 2]],
        7: [["shell", 3], ["bolt", 4], ["spiny", 4]],
        8: [["shell", 2], ["bolt", 4], ["spiny", 5]]
      };

      var S = null;

      /* ---- geometry -------------------------------------------------------- */
      function catmull(pts, perSeg) {
        var out = [], n = pts.length;
        for (var i = 0; i < n; i++) {
          var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
          for (var s = 0; s < perSeg; s++) {
            var t = s / perSeg, t2 = t * t, t3 = t2 * t;
            out.push([
              0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t +
                     (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
                     (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
              0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t +
                     (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
                     (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
            ]);
          }
        }
        return out;
      }

      function norm(a) {
        while (a > Math.PI) a -= Math.PI * 2;
        while (a < -Math.PI) a += Math.PI * 2;
        return a;
      }
      function dist2(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }

      /* Nearest centreline sample, searched locally from where the kart already was. Scanning the
         whole line every frame for eight karts is wasted work and also lets a kart "jump" across
         the track at a hairpin. */
      function reindex(k) {
        var line = S.line, n = line.length, best = k.idx, bd = Infinity;
        for (var o = -6; o <= 24; o++) {
          var i = (k.idx + o + n) % n;
          var d = dist2(k.x, k.y, line[i][0], line[i][1]);
          if (d < bd) { bd = d; best = i; }
        }
        if (best < k.idx - n / 2) k.lap++;                 /* wrapped forward past the line */
        else if (best > k.idx + n / 2) k.lap--;            /* shuffled backwards over it */
        k.idx = best;
        k.offTrack = Math.sqrt(bd) > S.track.width / 2;
      }

      function progress(k) { return k.lap * S.line.length + k.idx; }

      /* ---- karts ----------------------------------------------------------- */
      function makeKart(i, isPlayer) {
        var line = S.line, start = (line.length - 12 + i * 2) % line.length;
        var a = Math.atan2(line[(start + 4) % line.length][1] - line[start][1],
                           line[(start + 4) % line.length][0] - line[start][0]);
        var lateral = ((i % 2) ? 1 : -1) * (S.track.width * 0.22);
        return {
          name: isPlayer ? "You" : RIVALS[i % RIVALS.length],
          player: !!isPlayer,
          x: line[start][0] + Math.cos(a + Math.PI / 2) * lateral,
          y: line[start][1] + Math.sin(a + Math.PI / 2) * lateral,
          heading: a, speed: 0, idx: start, lap: 0,
          item: null, boost: 0, spin: 0, slow: 0, finished: 0,
          /* Rivals differ so the field is not a train. Kept narrow: wide skill spreads turn a
             race into a procession and there is nothing to play against. */
          skill: isPlayer ? 1 : (0.93 + (i * 0.013) % 0.09),
          wobble: Math.random() * Math.PI * 2,
          offTrack: false, aiCooldown: 600 + Math.random() * 900
        };
      }

      function maxSpeed(k) {
        var m = 300 * k.skill * S.difficulty;
        /* Rubber-banding. Without it the race is settled by lap one and the item table might as
           well not exist: measured, holding items and firing them instantly won equally often.
           Keeping the pack together is what gives the back of the field its bolts a job. */
        if (!k.player && S.leadProgress !== undefined) {
          var behind = S.leadProgress - progress(k);
          m *= 1 + Math.max(-0.05, Math.min(0.16, behind * 0.0016));
        }
        if (k.offTrack) m *= 0.5;
        if (k.boost > 0) m *= 1.45;
        if (k.slow > 0) m *= 0.55;
        return m;
      }

      /* ---- items ----------------------------------------------------------- */
      function rollItem(place) {
        var table = ITEM_TABLE[Math.min(8, Math.max(1, place))];
        var total = 0, i;
        for (i = 0; i < table.length; i++) total += table[i][1];
        var r = Math.random() * total;
        for (i = 0; i < table.length; i++) { r -= table[i][1]; if (r <= 0) return table[i][0]; }
        return table[0][0];
      }

      function useItem(k) {
        if (!k.item) return;
        var it = k.item;
        k.item = null;
        if (it === "boost") { k.boost = 2200; if (k.player) say("BOOST!"); return; }
        if (it === "banana") {
          S.bananas.push({ x: k.x - Math.cos(k.heading) * 26, y: k.y - Math.sin(k.heading) * 26, life: 20000 });
          if (k.player) say("Banana dropped.");
          return;
        }
        if (it === "shell") {
          var target = ahead(k);
          if (target) { hit(target); if (k.player) say("Shell away, and it finds " + target.name + "."); }
          else if (k.player) say("Nothing ahead to aim at.");
          return;
        }
        if (it === "spiny") {
          /* Hits whoever is leading, from anywhere on the circuit. This is the item the record's
             own lose text describes - "wrecked by a powerup just before the finish line" - and it
             is what makes running at the front genuinely dangerous rather than merely unrewarding.
             Without it, nothing punishes an early lead and the position-weighted item table is
             decoration. */
          var leader = null, bestp = -Infinity;
          S.karts.forEach(function (o) {
            if (o.finished) return;
            var pr = progress(o);
            if (pr > bestp) { bestp = pr; leader = o; }
          });
          if (leader && leader !== k) {
            hit(leader);
            if (k.player) say("Spiny away. It goes looking for " + leader.name + ".");
            else if (leader.player) say("Something hits you from a long way back.");
          }
          return;
        }
        if (it === "bolt") {
          var mine = progress(k), n = 0;
          S.karts.forEach(function (o) { if (progress(o) > mine) { o.slow = 3200; n++; } });
          if (k.player) say("BOLT. " + n + " of them shrink.");
        }
      }

      function ahead(k) {
        var mine = progress(k), best = null, bd = Infinity;
        S.karts.forEach(function (o) {
          if (o === k) return;
          var d = progress(o) - mine;
          if (d > 0 && d < bd) { bd = d; best = o; }
        });
        return best;
      }

      function hit(k) {
        k.spin = 1300;
        k.speed *= 0.35;
        k.boost = 0;
        if (k.player) say("You get wrecked.");
      }

      function say(t) { S.msg = t; S.msgLeft = 1800; }

      /* ---- simulation ------------------------------------------------------ */
      function driveAI(k, dt) {
        var line = S.line, n = line.length;
        var look = Math.round(6 + (k.speed / 300) * 14);
        var t = line[(k.idx + look) % n];
        var want = Math.atan2(t[1] - k.y, t[0] - k.x);
        k.wobble += dt * 0.0016;
        var diff = norm(want - k.heading + Math.sin(k.wobble) * 0.05);

        k.steer = Math.max(-1, Math.min(1, diff * 2.4));
        /* Ease off for a corner rather than ploughing into the barrier. */
        var t2 = line[(k.idx + look + 10) % n];
        var sharp = Math.abs(norm(Math.atan2(t2[1] - t[1], t2[0] - t[0]) - want));
        k.throttle = sharp > 0.55 ? 0.55 : 1;

        k.aiCooldown -= dt;
        if (k.item && k.aiCooldown <= 0) { useItem(k); k.aiCooldown = 1500 + Math.random() * 2500; }
      }

      function drivePlayer(k) {
        var h = S.keys;
        k.throttle = h.any("ArrowUp", "w", "W") ? 1 : (h.any("ArrowDown", "s", "S") ? -0.6 : 0);
        k.steer = (h.any("ArrowLeft", "a", "A") ? -1 : 0) + (h.any("ArrowRight", "d", "D") ? 1 : 0);
      }

      function stepKart(k, dt) {
        var s = dt / 1000;
        if (k.finished) { k.speed *= 0.97; }
        else if (k.spin > 0) {
          k.spin -= dt;
          k.heading += 9 * s;
          k.speed *= 0.94;
        } else {
          var m = maxSpeed(k);
          if (k.throttle > 0) k.speed += 300 * k.throttle * s;
          else if (k.throttle < 0) k.speed -= 420 * s;
          else k.speed -= 110 * s;
          if (k.speed > m) k.speed += (m - k.speed) * Math.min(1, s * 3);
          if (k.speed < 0) k.speed = 0;
          /* Steering bites less at a crawl, which is what stops a stationary kart spinning on the
             spot like a top. */
          var grip = Math.min(1, k.speed / 90);
          k.heading += k.steer * 2.7 * grip * s;
        }

        k.x += Math.cos(k.heading) * k.speed * s;
        k.y += Math.sin(k.heading) * k.speed * s;
        if (k.boost > 0) k.boost -= dt;
        if (k.slow > 0) k.slow -= dt;

        reindex(k);

        /* item boxes */
        if (!k.item && !k.finished) {
          for (var b = 0; b < S.boxes.length; b++) {
            var box = S.boxes[b];
            if (box.cool > 0) continue;
            var p = S.line[box.idx];
            if (dist2(k.x, k.y, p[0], p[1]) < 26 * 26) {
              k.item = rollItem(placeOf(k));
              box.cool = 4000;
              if (k.player) say("Item: " + k.item.toUpperCase());
            }
          }
        }
        /* bananas */
        for (var i = 0; i < S.bananas.length; i++) {
          var ba = S.bananas[i];
          if (ba.life > 0 && k.spin <= 0 && dist2(k.x, k.y, ba.x, ba.y) < 20 * 20) {
            ba.life = 0;
            hit(k);
          }
        }

        if (!k.finished && k.lap >= LAPS) { k.finished = ++S.finishers; }
      }

      function placeOf(k) {
        /* A kart that has finished holds the position it finished in. The first version counted
           only rivals still running, so ANY finisher reported first place - a player who came
           fifth was shown P1/8. */
        if (k.finished) return k.finished;
        var p = 1, mine = progress(k);
        S.karts.forEach(function (o) {
          if (o === k) return;
          if (o.finished) p++;
          else if (progress(o) > mine) p++;
        });
        return p;
      }

      function tick(dt) {
        if (!S || S.over) return;
        if (S.countdown > 0) {
          S.countdown -= dt;
          draw();
          return;
        }
        if (S.msgLeft > 0) S.msgLeft -= dt;

        S.leadProgress = 0;
        S.karts.forEach(function (k) {
          var pr = progress(k);
          if (pr > S.leadProgress) S.leadProgress = pr;
        });

        var me = S.karts[0];
        drivePlayer(me);
        if (S.keys.any(" ") && me.item) { useItem(me); S.keys.clear(); }

        for (var i = 0; i < S.karts.length; i++) {
          var k = S.karts[i];
          if (!k.player) driveAI(k, dt);
          stepKart(k, dt);
        }
        S.boxes.forEach(function (b) { if (b.cool > 0) b.cool -= dt; });
        S.bananas.forEach(function (b) { if (b.life > 0) b.life -= dt; });

        if (me.finished) { finish(me.finished === 1); return; }
        /* Once everyone else is home the race is over whatever the player does. */
        if (S.finishers >= FIELD - 1 && !me.finished) { finish(false); return; }
        draw();
      }

      function finish(won) {
        S.over = true;
        S.place = placeOf(S.karts[0]);
        if (S.stopLoop) { try { S.stopLoop(); } catch (e) {} S.stopLoop = null; }
        if (S.keys) { try { S.keys.release(); } catch (e) {} }
        draw();
        if (won) A.won(); else A.lost();
      }

      /* ---- drawing --------------------------------------------------------- */
      function draw() {
        if (!S || !S.ctx || !A.alive(S.root)) return;
        var c = S.ctx;
        c.clearRect(0, 0, W, H);
        c.fillStyle = "#123018"; c.fillRect(0, 0, W, H);

        var line = S.line;
        c.lineJoin = c.lineCap = "round";
        c.beginPath();
        c.moveTo(line[0][0], line[0][1]);
        for (var i = 1; i < line.length; i++) c.lineTo(line[i][0], line[i][1]);
        c.closePath();
        c.strokeStyle = "#3b3f46"; c.lineWidth = S.track.width; c.stroke();
        c.strokeStyle = "#585d66"; c.lineWidth = S.track.width - 10; c.stroke();
        c.setLineDash([14, 22]);
        c.strokeStyle = "rgba(255,255,255,0.22)"; c.lineWidth = 3; c.stroke();
        c.setLineDash([]);

        /* start / finish */
        var sp = line[0], sp2 = line[6 % line.length];
        var sa = Math.atan2(sp2[1] - sp[1], sp2[0] - sp[0]) + Math.PI / 2;
        c.strokeStyle = "#ffffff"; c.lineWidth = 6;
        c.beginPath();
        c.moveTo(sp[0] + Math.cos(sa) * S.track.width / 2, sp[1] + Math.sin(sa) * S.track.width / 2);
        c.lineTo(sp[0] - Math.cos(sa) * S.track.width / 2, sp[1] - Math.sin(sa) * S.track.width / 2);
        c.stroke();

        S.boxes.forEach(function (b) {
          if (b.cool > 0) return;
          var p = line[b.idx];
          c.fillStyle = "#ffd166";
          c.fillRect(p[0] - 9, p[1] - 9, 18, 18);
          c.strokeStyle = "#7a5a10"; c.lineWidth = 2;
          c.strokeRect(p[0] - 9, p[1] - 9, 18, 18);
        });

        S.bananas.forEach(function (b) {
          if (b.life <= 0) return;
          c.fillStyle = "#f2e14c";
          c.beginPath(); c.arc(b.x, b.y, 7, 0, Math.PI * 2); c.fill();
        });

        S.karts.forEach(function (k) {
          c.save();
          c.translate(k.x, k.y);
          c.rotate(k.heading);
          c.fillStyle = k.player ? "#ff5e5e" : "#8ec7ff";
          if (k.spin > 0) c.fillStyle = "#cccccc";
          c.beginPath();
          c.moveTo(14, 0); c.lineTo(-9, 8); c.lineTo(-9, -8);
          c.closePath(); c.fill();
          if (k.player) { c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke(); }
          c.restore();
        });

        if (S.countdown > 0) {
          c.fillStyle = "rgba(0,0,0,0.45)"; c.fillRect(0, 0, W, H);
          c.fillStyle = "#ffffff";
          c.font = "bold 90px sans-serif"; c.textAlign = "center";
          var n = Math.ceil(S.countdown / 1000);
          c.fillText(n > 0 ? String(n) : "GO", W / 2, H / 2 + 30);
        }
        paintHud();
      }

      function paintHud() {
        if (!S.hud) return;
        var me = S.karts[0];
        S.hud.innerHTML = "";
        var row = A.el("div", "mgk-hud");
        row.appendChild(A.el("span", "mgk-pos", "P" + (S.over ? S.place : placeOf(me)) + "/" + FIELD));
        row.appendChild(A.el("span", null, "LAP " + Math.min(LAPS, me.lap + 1) + "/" + LAPS));
        row.appendChild(A.el("span", "mgk-item", me.item ? me.item.toUpperCase() : "--"));
        row.appendChild(A.el("span", "mgk-track", S.track.name));
        S.hud.appendChild(row);
        S.hud.appendChild(A.el("div", "mgk-msg", S.msgLeft > 0 ? S.msg : ""));
      }

      return {
        start: function (root) {
          var read = A.reader(A.getVar("$mg_kart_config", null));
          var pick = Number(read("track", 0)) || 0;
          var track = TRACKS[Math.abs(pick) % TRACKS.length];

          var wrap = A.el("div", "mgk-wrap");
          var cv = document.createElement("canvas");
          /* Attributes, not CSS percentages: a canvas sized only by CSS inside one of this game's
             hooks lays out 0x0 and every coordinate becomes nonsense. */
          cv.width = W; cv.height = H;
          cv.className = "mgk-canvas";
          wrap.appendChild(cv);
          var hud = A.el("div", "mgk-hudwrap");
          wrap.appendChild(hud);
          root.innerHTML = "";
          root.appendChild(wrap);

          var ctx = null;
          try { ctx = cv.getContext("2d"); } catch (e) { ctx = null; }

          S = {
            root: root, ctx: ctx, hud: hud,
            track: track, line: catmull(track.pts, 14),
            difficulty: Number(read("difficulty", 1)) || 1,
            karts: [], boxes: [], bananas: [],
            countdown: 3200, finishers: 0, over: false, place: FIELD,
            msg: "", msgLeft: 0
          };
          for (var i = 0; i < FIELD; i++) S.karts.push(makeKart(i, i === 0));
          var n = S.line.length;
          for (var b = 0; b < 6; b++) S.boxes.push({ idx: Math.round(n * (b + 0.5) / 6), cool: 0 });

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
    try { console.error("Mind Games: Uber Plumber Kart failed to initialise", e); } catch (_) {}
  }
})();
