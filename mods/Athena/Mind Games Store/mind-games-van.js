/* Tentaclevan - a lane-driving harvest game.
 *
 * Rules only. Frame, skip links, rAF lifetime, held-key input and the accessibility fallback come
 * from the arcade harness.
 *
 * The record names three separate ways to fail and the game is built out of exactly those:
 *   "You've gotta avoid the cops if you want to make it!"        -> the police
 *   "You didn't manage to grab many girls off the street."       -> the quota
 *   "You were too distracted by your growing arousal."           -> your own arousal
 *
 * And that last one is the interesting pressure, because you cause it. Every girl aboard harvests
 * faster but raises your arousal, and arousal makes the van slower to change lanes. So loading up
 * is how you hit the quota and also how you stop being able to dodge - the greedy line and the
 * survivable line are not the same line, which is the whole game.
 */
;(function () {
  "use strict";
  try {
    if (!window.GE || !window.GE.mgArcade) return;
    window.GE.mgArcade.register("van", function (A) {

      var W = 900, H = 600;
      var LANES = 3, LANE_W = 150, ROAD_X = 225;
      var VAN_Y = 430, CAPACITY = 3;
      var HARVEST_MS = 5200;

      var S = null;

      /* Art is applied on demand rather than only from the loop, because finish() stops the loop:
         the win image would otherwise be requested and never shown. Missing files are dropped
         silently, so the game plays identically with no media. */
      function applyArt() {
        if (!S || !S.art || S.art === S.lastArt || !S.artEl) return;
        S.lastArt = S.art;
        S.artEl.innerHTML = "";
        var img = document.createElement("img");
        img.className = "mgv-artimg";
        img.alt = "";
        img.addEventListener("error", function () {
          if (img.parentNode) img.parentNode.removeChild(img);
        });
        img.src = A.asset("img/mindgames/tentaclevan/" + S.art + ".jpg");
        S.artEl.appendChild(img);
      }

      function laneX(l) { return ROAD_X + l * LANE_W + LANE_W / 2; }
      function say(t, cls) { S.msg = t; S.msgCls = cls || ""; S.msgLeft = 1500; }

      function spawn() {
        var lane = A.rnd(0, LANES - 1);
        var r = Math.random();
        var kind = r < 0.46 ? "girl" : (r < 0.82 ? "police" : "barrier");
        S.things.push({ kind: kind, lane: lane, y: -80,
                        speed: 210 + S.level * 26 + (kind === "police" ? 60 : 0) });
        S.spawnIn = 620 + Math.random() * 520 - S.level * 30;
      }

      function tick(dt) {
        if (!S || S.over) return;
        var s = dt / 1000;
        if (S.msgLeft > 0) S.msgLeft -= dt;
        S.clock -= dt;
        if (S.clock <= 0) {
          /* Out of road. The quota decides it, which is the record's second lose text. */
          finish(S.eggs >= S.quota, S.eggs >= S.quota ? "quota" : "short");
          return;
        }

        /* Arousal is self-inflicted: it is the price of a full van, and the price is SUPERLINEAR.
           That matters. The first version had a fuller van harvest faster as well, which made
           arousal-per-egg go DOWN with every extra passenger - loading up was strictly better and
           the trade-off the game claims to be about did not exist. Now passengers harvest in
           parallel at a fixed rate (that is the benefit, in wall-clock) while each extra one makes
           the whole van hotter than her own share (that is the cost).

           The curve was 0.45 first and that was too steep to ever pay: two-up lost at every night
           length tried, so the only live line was one girl at a time and the whole load decision was
           dead. At 0.30 the five-egg arousal bill comes to roughly 58 solo, 85 two-up and over 100
           three-up, which is the shape wanted - solo is safe and slow, two-up is fast and tight, and
           filling the van still finishes you. */
        var load = S.aboard.length;
        S.arousal = A.clamp(
          S.arousal + load * (1 + 0.30 * Math.max(0, load - 1)) * S.arousalRate * s, 0, 100);
        if (S.arousal >= 100) { finish(false, "arousal"); return; }

        /* Steering degrades with arousal - "too distracted" made mechanical. */
        var agility = 1 - (S.arousal / 100) * 0.72;
        var k = S.keys;
        S.doors = k.any(" ", "ArrowDown", "s", "S");
        S.steerCool -= dt;
        if (S.steerCool <= 0) {
          if (k.any("ArrowLeft", "a", "A") && S.lane > 0) {
            S.lane--; S.steerCool = 170 / Math.max(0.28, agility);
          } else if (k.any("ArrowRight", "d", "D") && S.lane < LANES - 1) {
            S.lane++; S.steerCool = 170 / Math.max(0.28, agility);
          }
        }
        S.x += (laneX(S.lane) - S.x) * Math.min(1, s * 9 * Math.max(0.3, agility));

        /* harvesting */
        for (var i = S.aboard.length - 1; i >= 0; i--) {
          var g = S.aboard[i];
          g.t -= dt;                 /* fixed rate each; a fuller van parallelises, not hastens */
          if (g.t <= 0) {
            S.aboard.splice(i, 1);
            S.eggs++;
            S.arousal = Math.max(0, S.arousal - 6);
            say("Harvested. " + S.eggs + " of " + S.quota + ".", "mgv-good");
            if (!S.shownArt) { S.shownArt = true; S.art = "harvest"; }
            /* Hitting the quota ends the night. It used to only be checked when the clock ran out,
               which meant filling the order early was punished: you kept driving with a loaded van
               and arousal finished you before the timer did. */
            if (S.eggs >= S.quota) { finish(true, "quota"); return; }
          }
        }

        S.spawnIn -= dt;
        if (S.spawnIn <= 0) spawn();
        S.dist += 240 * s;
        S.level = 1 + Math.floor(S.dist / 2600);

        for (var j = S.things.length - 1; j >= 0; j--) {
          var t = S.things[j];
          t.y += t.speed * s;
          if (t.y > H + 90) { S.things.splice(j, 1); continue; }
          if (Math.abs(t.y - VAN_Y) < 46 && t.lane === S.lane) {
            if (t.kind === "girl") {
              /* The doors are the whole point of the control scheme. Without them a girl in your
                 lane is picked up whether you wanted her or not, so "don't overload the van" is
                 advice the player has no way to follow - measured at a peak load of 3.0 even for a
                 driver actively trying to stay at one. Opening the doors is a deliberate act, so
                 overloading is now a decision rather than an accident. */
              if (!S.doors) {
                say("Doors shut. You drive past her.", "");
              } else if (S.aboard.length < CAPACITY) {
                S.aboard.push({ t: HARVEST_MS });
                say("She gets in.", "mgv-good");
              } else say("No room in the van.", "");
            } else if (t.kind === "police") {
              S.strikes++;
              say("Shots fired. " + (3 - S.strikes) + " left.", "mgv-bad");
              if (S.strikes >= 3) { finish(false, "police"); return; }
            } else {
              S.arousal = A.clamp(S.arousal + 8, 0, 100);
              say("You clip a barrier.", "mgv-bad");
            }
            S.things.splice(j, 1);
          }
        }
        draw();
      }

      /* One line per way of losing. A single lose string told a player who had maxed out her
         arousal that she got boxed in with a van full of evidence, on a night she never saw a
         police car. */
      var LOSE = {
        "police": "get boxed in with a van full of evidence",
        "arousal": "lose the whole night to your own arousal",
        "short": "come up short on the quota before dawn"
      };

      function finish(won, why) {
        S.over = true; S.why = why;
        if (won) S.art = "full";
        if (S.stopLoop) { try { S.stopLoop(); } catch (e) {} S.stopLoop = null; }
        if (S.keys) { try { S.keys.release(); } catch (e) {} }
        draw();
        applyArt();
        if (won) A.won(); else A.lost(LOSE[why] || "");
      }

      function draw() {
        if (!S || !S.ctx || !A.alive(S.root)) return;
        var c = S.ctx;
        c.clearRect(0, 0, W, H);
        c.fillStyle = "#0b1020"; c.fillRect(0, 0, W, H);
        c.fillStyle = "#232634"; c.fillRect(ROAD_X, 0, LANES * LANE_W, H);
        c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 4;
        c.setLineDash([26, 30]); c.lineDashOffset = -(S.dist % 56);
        for (var l = 1; l < LANES; l++) {
          c.beginPath(); c.moveTo(ROAD_X + l * LANE_W, 0); c.lineTo(ROAD_X + l * LANE_W, H); c.stroke();
        }
        c.setLineDash([]);

        S.things.forEach(function (t) {
          var x = laneX(t.lane);
          if (t.kind === "girl") {
            c.fillStyle = "#f0a8c0"; c.fillRect(x - 16, t.y - 26, 32, 52);
            c.fillStyle = "#3a2a20"; c.fillRect(x - 12, t.y - 26, 24, 14);
          } else if (t.kind === "police") {
            c.fillStyle = "#3050d0"; c.fillRect(x - 30, t.y - 42, 60, 84);
            c.fillStyle = "#ff4040"; c.fillRect(x - 22, t.y - 48, 18, 8);
            c.fillStyle = "#4090ff"; c.fillRect(x + 4, t.y - 48, 18, 8);
          } else {
            c.fillStyle = "#c08030"; c.fillRect(x - 40, t.y - 14, 80, 28);
          }
        });

        /* the van */
        c.fillStyle = "#6a2a7a"; c.fillRect(S.x - 36, VAN_Y - 54, 72, 108);
        c.fillStyle = "#3a1444"; c.fillRect(S.x - 28, VAN_Y - 44, 56, 34);
        c.fillStyle = S.doors ? "#7fffa8" : "#402048";
        c.fillRect(S.x - 30, VAN_Y + 40, 60, 10);
        for (var a = 0; a < S.aboard.length; a++) {
          c.fillStyle = "#f0a8c0";
          c.fillRect(S.x - 24 + a * 18, VAN_Y + 8, 14, 22);
        }

        /* hud */
        /* An opaque band first. Traffic spawns above the road and scrolls down THROUGH this strip,
           so a police car would sit on top of the door indicator and the arousal bar - unreadable
           at exactly the moment they matter most. */
        c.fillStyle = "rgba(8,10,18,0.92)";
        c.fillRect(0, 0, W, 94);
        c.fillStyle = "#fff"; c.font = "bold 18px sans-serif"; c.textAlign = "left";
        c.fillText("EGGS " + S.eggs + "/" + S.quota, 20, 32);
        c.fillText("ABOARD " + S.aboard.length + "/" + CAPACITY, 20, 56);
        c.textAlign = "right";
        c.fillText(Math.max(0, Math.ceil(S.clock / 1000)) + "s", W - 20, 32);
        c.fillText("HEAT " + S.strikes + "/3", W - 20, 56);
        c.textAlign = "center"; c.font = "bold 15px sans-serif";
        c.fillStyle = S.doors ? "#7fffa8" : "#8a8a94";
        c.fillText(S.doors ? "DOORS OPEN" : "doors shut", W / 2, 32);
        c.font = "bold 18px sans-serif";

        c.fillStyle = "rgba(0,0,0,0.5)"; c.fillRect(20, 70, W - 40, 16);
        c.fillStyle = S.arousal > 70 ? "#ff5eae" : "#a8407a";
        c.fillRect(20, 70, (W - 40) * (S.arousal / 100), 16);
        c.fillStyle = "#fff"; c.font = "bold 12px sans-serif"; c.textAlign = "center";
        c.fillText("AROUSAL", W / 2, 83);

        if (S.msgLeft > 0) {
          c.font = "bold 17px sans-serif";
          c.fillStyle = S.msgCls === "mgv-bad" ? "#ff9a9a" : "#a8f5b6";
          c.fillText(S.msg, W / 2, H - 22);
        }
      }

      return {
        start: function (root) {
          var read = A.reader(A.getVar("$mg_van_config", null));
          var cv = document.createElement("canvas");
          cv.width = W; cv.height = H;
          cv.className = "mgv-canvas";
          root.innerHTML = "";
          root.appendChild(cv);
          var art = A.el("div", "mgv-art");
          root.appendChild(art);
          root.appendChild(A.el("div", "mgv-keyhint",
            "Left and Right to change lane  ·  hold Down to open the doors  ·  a loaded van steers worse and heats up fast"));
          var ctx = null;
          try { ctx = cv.getContext("2d"); } catch (e) { ctx = null; }

          S = {
            root: root, ctx: ctx, artEl: art,
            lane: 1, x: laneX(1), steerCool: 0,
            things: [], aboard: [], eggs: 0,
            quota: Number(read("quota", 5)) || 5,
            arousal: 0, arousalRate: Number(read("arousal", 5.5)) || 5.5,
            strikes: 0, dist: 0, level: 1, spawnIn: 700,
            clock: (Number(read("seconds", 90)) || 90) * 1000,
            doors: false, over: false, why: "", msg: "", msgCls: "", msgLeft: 0,
            art: null, shownArt: false, lastArt: null
          };
          S.keys = A.held(root);
          S.stopLoop = A.loop(root, function (dt) {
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
    try { console.error("Mind Games: Tentaclevan failed to initialise", e); } catch (_) {}
  }
})();
