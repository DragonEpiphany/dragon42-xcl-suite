/* Road Brawler - a footsies fighting game.
 *
 * Rules only. Frame, skip links, rAF lifetime, held-key input and the accessibility fallback come
 * from the arcade harness.
 *
 * The record asks for "a roster of charismatic combatants, each with distinct fighting styles,
 * signature moves", brawling on the street, and it loses to "a mistimed move". So this is a real
 * fight with space and frame data rather than a rock-paper-scissors abstraction.
 *
 * EVERYTHING FALLS OUT OF TWO IDEAS: fighters occupy positions on a plane, and every move has
 * startup, active and recovery measured in milliseconds. Given those:
 *
 *   - whiff punishing exists, because a move that misses leaves you in recovery and helpless.
 *     This is the actual skill of the genre and it is not authored anywhere, it just happens.
 *   - blocking is safe but costs you your turn, because blockstun keeps the attacker's initiative.
 *   - throws beat blocking, because a blocking fighter cannot move and a throw ignores the guard.
 *   - two-hit links exist wherever hitstun outlasts the next move's startup.
 *   - corners matter, because pushback has to go somewhere and at the wall it moves the attacker
 *     instead.
 *
 * The roster differs in reach, walk speed, health and frame data, so matchups emerge from those
 * numbers rather than being written down. Zangrief has to get in; Chun-Lu must not get hit.
 */
;(function () {
  "use strict";
  try {
    if (!window.GE || !window.GE.mgArcade) return;

    window.GE.mgArcade.register("brawler", function (A) {

      var W = 960, H = 420;
      var FLOOR = 330, STAGE_L = 60, STAGE_R = 900;
      var ROUNDS_TO_WIN = 2, ROUND_MS = 60000;

      /* Frame data in milliseconds. reach is measured from the fighter's centre. */
      function moves(f) {
        return {
          light: { startup: f.lightStartup, active: 60, recovery: 170, reach: f.reachL,
                   dmg: 7, hitstun: 300, blockstun: 150, push: 26, chip: 1 },
          heavy: { startup: 210, active: 80, recovery: 380, reach: f.reachH,
                   dmg: f.heavyDmg, hitstun: 430, blockstun: 250, push: 62, chip: 4 },
          throw: { startup: 120, active: 50, recovery: 320, reach: f.reachT,
                   dmg: f.throwDmg, hitstun: 700, blockstun: 0, push: 90, chip: 0,
                   unblockable: true, knockdown: true }
        };
      }

      var ROSTER = {
        ruy: { name: "Ruy", tag: "the balanced one", hp: 100, walk: 150,
               reachL: 72, reachH: 94, reachT: 54, heavyDmg: 16, throwDmg: 14, lightStartup: 88,
               colour: "#e8e0c8" },
        /* Short arms, huge health, and a throw that ends conversations. Has to walk into danger. */
        zangrief: { name: "Zangrief", tag: "has to get in", hp: 112, walk: 118,
               reachL: 66, reachH: 86, reachT: 60, heavyDmg: 20, throwDmg: 22, lightStartup: 98,
               colour: "#e0a0a0" },
        /* Longest poke and the fastest light in the game, made of glass. */
        chunlu: { name: "Chun-Lu", tag: "must not get hit", hp: 96, walk: 186,
               reachL: 76, reachH: 98, reachT: 46, heavyDmg: 13, throwDmg: 11, lightStartup: 70,
               colour: "#a8c8f0" },
        /* Awkward: closes distance in bursts, which makes her hard to space against. */
        blanketa: { name: "Blanketa", tag: "hard to space", hp: 100, walk: 168,
               reachL: 70, reachH: 92, reachT: 52, heavyDmg: 17, throwDmg: 15, lightStartup: 80,
               colour: "#a8e0b0" }
      };
      var IDS = ["ruy", "zangrief", "chunlu", "blanketa"];

      var S = null;

      /* ---- fighters -------------------------------------------------------- */
      function makeFighter(id, x, isPlayer) {
        var f = ROSTER[id];
        var o = {
          id: id, def: f, name: f.name, player: !!isPlayer,
          x: x, hp: f.hp, maxHp: f.hp,
          state: "idle", t: 0, move: null, hitDone: false,
          facing: 1, blocking: false, burst: 0,
          reactTimer: 0, blockedRecently: 0, throwPlan: 0, throwGate: 0
        };
        o.moves = moves(f);
        return o;
      }

      function other(f) { return f === S.a ? S.b : S.a; }
      function gap() { return Math.abs(S.a.x - S.b.x); }
      function busy(f) { return f.state === "startup" || f.state === "active" || f.state === "recovery"; }
      function stunned(f) { return f.state === "hitstun" || f.state === "blockstun" || f.state === "knockdown"; }
      function canAct(f) { return f.state === "idle" && S.roundState === "fight"; }

      function startMove(f, name) {
        if (!canAct(f)) return false;
        var m = f.moves[name];
        f.move = m; f.moveName = name;
        f.state = "startup"; f.t = m.startup; f.hitDone = false;
        return true;
      }

      /* A fighter guards only while free to move and holding away. That is why blockstun is a cost:
         it is not the damage, it is that you cannot do anything else while you are in it. */
      function guarding(f) {
        return f.blocking && (f.state === "idle") ;
      }

      function connect(att, dfn) {
        var m = att.move;
        var blocked = guarding(dfn) && !m.unblockable;
        var dir = att.facing;

        if (blocked) {
          dfn.hp -= m.chip;
          dfn.state = "blockstun"; dfn.t = m.blockstun;
          dfn.blockedRecently = 900;
          push(dfn, att, dir, m.push * 0.6);
          say(dfn.name + " blocks the " + att.moveName + ".");
        } else {
          dfn.hp -= m.dmg;
          dfn.state = m.knockdown ? "knockdown" : "hitstun";
          dfn.t = m.knockdown ? 900 : m.hitstun;
          push(dfn, att, dir, m.push);
          say(att.name + " lands a " + att.moveName + (m.knockdown ? " and slams them down." : "."));
        }
        att.hitDone = true;
      }

      /* Pushback has to go somewhere. Against the wall it moves the ATTACKER instead, which is what
         makes a corner a real disadvantage rather than a line on the floor. */
      function push(dfn, att, dir, amount) {
        var nx = dfn.x + dir * amount;
        if (nx < STAGE_L || nx > STAGE_R) {
          dfn.x = Math.max(STAGE_L, Math.min(STAGE_R, nx));
          att.x = Math.max(STAGE_L, Math.min(STAGE_R, att.x - dir * amount));
        } else dfn.x = nx;
      }

      function say(t) { S.msg = t; S.msgLeft = 1600; }

      /* ---- the opponent ----------------------------------------------------
         A footsies AI: hold a range that suits your reach, respect theirs, block what you see
         coming, punish what misses, and throw someone who blocks too much. */
      function think(f, dt) {
        var e = other(f);
        var d = gap();
        var pref = f.def.reachH - 6;             /* just inside my longest poke */
        f.blocking = false;

        f.reactTimer -= dt;
        if (f.blockedRecently > 0) f.blockedRecently -= dt;
        if (!canAct(f)) return;

        /* The tick throw. They are in blockstun from something they just blocked, so they cannot
           act - which is precisely when a throw is unanswerable. This is what stops turtling being
           free without making the approach a readable pattern: it only happens in the window their
           own block created. Frame advantage, doing the job it does in the real thing. */
        if (e.state === "blockstun") {
          if (d <= f.def.reachT + 8) { startMove(f, "throw"); return; }
          walk(f, 1, dt);
          return;
        }

        /* punish a whiff: they are stuck in recovery and I can reach them */
        if (e.state === "recovery" && d <= f.def.reachH) {
          startMove(f, d <= f.def.reachL ? "heavy" : "light");
          return;
        }
        /* they are winding up and I am inside their range: guard */
        if (e.state === "startup" && d <= e.move.reach + 10 && f.reactTimer <= 0) {
          f.blocking = true;
          return;
        }
        /* They keep blocking, so go and take the guard away. The first version only threw if it
           happened to be in throw range already, which a blocking opponent never allows - so
           holding back was a dominant strategy and a fight became two people politely chipping
           each other for a minute. Walking in to throw is what makes turtling cost something. */
        if (f.throwPlan > 0) f.throwPlan -= dt;
        if (f.throwGate > 0) f.throwGate -= dt;
        if (e.blockedRecently > 0 && f.throwPlan <= 0 && f.throwGate <= 0) {
          /* Commit to a throw approach only SOMETIMES. Walking in every single time a block is
             seen is a pattern, and a pattern is free damage: a player who simply pokes whenever
             the approach starts beat every fighter 100% of the time. */
          if (Math.random() < 0.45) f.throwPlan = 800;
          f.throwGate = 1400;
        }
        if (f.throwPlan > 0 && e.state !== "startup" && e.state !== "active") {
          if (d > f.def.reachT) { walk(f, 1, dt); return; }
          startMove(f, "throw");
          f.throwPlan = 0;
          return;
        }
        /* Spacing. The first version stopped advancing at reachH + 26, which is OUTSIDE its own
           reach, so two fighters settled into a standoff and threw punches at the air for a whole
           minute: measured, a full fight ended 100% to 100%. It closes to inside its reach now. */
        if (d > f.def.reachH - 4) { walk(f, 1, dt); return; }
        if (d < 46) {
          /* Nose to nose. A throw is the correct answer here; otherwise make room. */
          if (Math.random() < 0.02) startMove(f, "throw");
          else walk(f, -1, dt);
          return;
        }

        /* In range: poke. Not every frame, or it is just mashing and it loses to a block. */
        if (f.reactTimer <= 0 && Math.random() < 0.09) {
          startMove(f, d <= f.def.reachL ? "light" : "heavy");
          f.reactTimer = 200 + Math.random() * S.aiDelay;
        }
      }

      function walk(f, sign, dt) {
        if (!canAct(f)) return;
        var speed = f.def.walk * (sign > 0 ? 1 : 0.82);   /* backing off is slower, as it should be */
        f.x += f.facing * sign * speed * (dt / 1000);
        f.x = Math.max(STAGE_L, Math.min(STAGE_R, f.x));
      }

      /* ---- player ----------------------------------------------------------- */
      function playerInput(f, dt) {
        var k = S.keys;
        f.blocking = false;
        if (!canAct(f)) return;
        if (k.any("z", "Z")) { startMove(f, "light"); return; }
        if (k.any("x", "X")) { startMove(f, "heavy"); return; }
        if (k.any("c", "C")) { startMove(f, "throw"); return; }

        var fwd = k.any("ArrowRight", "d", "D") ? 1 : 0;
        var back = k.any("ArrowLeft", "a", "A") ? 1 : 0;
        if (f.facing < 0) { var s = fwd; fwd = back; back = s; }
        if (back) { f.blocking = true; walk(f, -1, dt); }
        else if (fwd) walk(f, 1, dt);
      }

      /* ---- per-frame -------------------------------------------------------- */
      function stepFighter(f, dt) {
        var e = other(f);
        f.facing = (e.x >= f.x) ? 1 : -1;

        if (f.state === "startup") {
          f.t -= dt;
          if (f.t <= 0) { f.state = "active"; f.t = f.move.active; }
        } else if (f.state === "active") {
          if (!f.hitDone && gap() <= f.move.reach && !stunned(e)) connect(f, e);
          f.t -= dt;
          if (f.t <= 0) { f.state = "recovery"; f.t = f.move.recovery; }
        } else if (f.state === "recovery" || f.state === "hitstun" ||
                   f.state === "blockstun" || f.state === "knockdown") {
          f.t -= dt;
          if (f.t <= 0) { f.state = "idle"; f.move = null; }
        }

        /* fighters cannot walk through each other */
        var d = gap();
        if (d < 44) {
          var mid = (S.a.x + S.b.x) / 2;
          S.a.x = mid - 22 * (S.a.x <= S.b.x ? 1 : -1);
          S.b.x = mid + 22 * (S.a.x <= S.b.x ? 1 : -1);
          S.a.x = Math.max(STAGE_L, Math.min(STAGE_R, S.a.x));
          S.b.x = Math.max(STAGE_L, Math.min(STAGE_R, S.b.x));
        }
      }

      function choose(id) {
        S.a = makeFighter(id, 300, true);
        var theirs = S.forcedOpponent || A.pick(IDS.filter(function (i) { return i !== id; }));
        S.b = makeFighter(theirs, 660, false);
        S.round = 0; S.winsA = 0; S.winsB = 0;
        if (S.hud) {
          S.hud.textContent = S.a.def.name + " (" + S.a.def.tag + ")  vs  " +
                              S.b.def.name + " (" + S.b.def.tag + ")";
        }
        newRound();
      }

      function endRound(winner) {
        S.roundState = "over";
        S.roundTimer = 1600;
        if (winner === "a") S.winsA++;
        else if (winner === "b") S.winsB++;
        say(winner === "a" ? "You take the round." :
            winner === "b" ? S.b.name + " takes the round." : "Draw.");
      }

      function newRound() {
        S.round++;
        S.a.hp = S.a.maxHp; S.b.hp = S.b.maxHp;
        S.a.x = 300; S.b.x = 660;
        S.a.state = S.b.state = "idle";
        S.a.t = S.b.t = 0;
        S.a.move = S.b.move = null;
        S.clock = ROUND_MS;
        S.roundState = "ready";
        S.readyLeft = 1200;
      }

      function tick(dt) {
        if (!S || S.over) return;
        if (S.msgLeft > 0) S.msgLeft -= dt;

        /* Character select lives inside the game rather than as another twee screen: the roster is
           the record's central ask, so choosing has to be part of playing. */
        if (S.roundState === "select") {
          for (var i = 0; i < IDS.length; i++) {
            if (S.keys.any(String(i + 1))) { choose(IDS[i]); break; }
          }
          draw();
          return;
        }

        if (S.roundState === "ready") {
          S.readyLeft -= dt;
          if (S.readyLeft <= 0) S.roundState = "fight";
          draw(); return;
        }
        if (S.roundState === "over") {
          S.roundTimer -= dt;
          if (S.roundTimer <= 0) {
            if (S.winsA >= ROUNDS_TO_WIN) return finish(true);
            if (S.winsB >= ROUNDS_TO_WIN) return finish(false);
            newRound();
          }
          draw(); return;
        }

        S.clock -= dt;
        playerInput(S.a, dt);
        think(S.b, dt);
        stepFighter(S.a, dt);
        stepFighter(S.b, dt);

        if (S.a.hp <= 0 || S.b.hp <= 0) {
          endRound(S.b.hp <= 0 && S.a.hp <= 0 ? "draw" : (S.b.hp <= 0 ? "a" : "b"));
        } else if (S.clock <= 0) {
          endRound(S.a.hp === S.b.hp ? "draw" : (S.a.hp > S.b.hp ? "a" : "b"));
        }
        draw();
      }

      function finish(won) {
        S.over = true;
        if (S.stopLoop) { try { S.stopLoop(); } catch (e) {} S.stopLoop = null; }
        if (S.keys) { try { S.keys.release(); } catch (e) {} }
        draw();
        if (won) A.won(); else A.lost();
      }

      /* ---- drawing ---------------------------------------------------------- */
      function drawFighter(c, f) {
        var y = FLOOR, h = 92, w = 30;
        c.save();
        c.translate(f.x, y);
        if (f.state === "knockdown") c.rotate(f.facing * 1.2);
        c.fillStyle = f.def.colour;
        if (f.state === "hitstun") c.fillStyle = "#ffffff";
        if (guarding(f)) c.fillStyle = "#8fb8ff";
        c.fillRect(-w / 2, -h, w, h);
        /* The arm is the whole point of the picture: it shows reach, and it shows a whiff. */
        if (f.state === "active" || f.state === "startup") {
          var frac = f.state === "active" ? 1 : 0.35;
          c.fillStyle = f.state === "active" ? "#fff2a8" : "rgba(255,242,168,0.4)";
          c.fillRect(f.facing > 0 ? w / 2 : -w / 2 - f.move.reach * frac,
                     -h * 0.62, f.move.reach * frac, 12);
        }
        c.restore();
      }

      function bar(c, x, y, w, h, frac, col) {
        c.fillStyle = "#20161a"; c.fillRect(x, y, w, h);
        c.fillStyle = col;
        c.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
        c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 2;
        c.strokeRect(x, y, w, h);
      }

      function drawSelect(c) {
        c.clearRect(0, 0, W, H);
        c.fillStyle = "#1a1420"; c.fillRect(0, 0, W, H);
        c.textAlign = "center";
        c.fillStyle = "#ffd166"; c.font = "bold 30px sans-serif";
        c.fillText("CHOOSE YOUR BRAWLER", W / 2, 60);
        c.font = "bold 13px sans-serif"; c.fillStyle = "rgba(255,255,255,0.6)";
        c.fillText("press 1 - 4", W / 2, 84);
        for (var i = 0; i < IDS.length; i++) {
          var f = ROSTER[IDS[i]], x = 120 + i * 240;
          c.fillStyle = f.colour;
          c.fillRect(x - 26, 210 - 90, 52, 90);
          c.fillStyle = "#fff"; c.font = "bold 19px sans-serif";
          c.fillText((i + 1) + ". " + f.name, x, 248);
          c.font = "13px sans-serif"; c.fillStyle = "rgba(255,255,255,0.7)";
          c.fillText(f.tag, x, 270);
          c.font = "12px sans-serif"; c.fillStyle = "rgba(255,255,255,0.5)";
          c.fillText("hp " + f.hp + "   reach " + f.reachH, x, 292);
          c.fillText("walk " + f.walk + "   throw " + f.throwDmg, x, 308);
        }
      }

      function draw() {
        if (!S || !S.ctx || !A.alive(S.root)) return;
        var c = S.ctx;
        if (S.roundState === "select") { drawSelect(c); return; }
        c.clearRect(0, 0, W, H);
        c.fillStyle = "#1a1420"; c.fillRect(0, 0, W, H);
        c.fillStyle = "#241c2c"; c.fillRect(0, FLOOR, W, H - FLOOR);
        c.fillStyle = "rgba(255,255,255,0.06)";
        c.fillRect(STAGE_L - 30, FLOOR, 8, H - FLOOR);
        c.fillRect(STAGE_R + 22, FLOOR, 8, H - FLOOR);

        drawFighter(c, S.a);
        drawFighter(c, S.b);

        bar(c, 30, 24, 380, 22, S.a.hp / S.a.maxHp, "#6ee06e");
        bar(c, W - 410, 24, 380, 22, S.b.hp / S.b.maxHp, "#e06e6e");
        c.fillStyle = "#fff"; c.font = "bold 15px sans-serif";
        c.textAlign = "left"; c.fillText(S.a.name, 30, 62);
        c.textAlign = "right"; c.fillText(S.b.name, W - 30, 62);
        c.textAlign = "center";
        c.font = "bold 26px sans-serif";
        c.fillText(String(Math.max(0, Math.ceil(S.clock / 1000))), W / 2, 44);
        c.font = "bold 13px sans-serif";
        c.fillText("ROUND " + S.round + "   " + S.winsA + " - " + S.winsB, W / 2, 64);

        if (S.roundState === "ready") {
          c.font = "bold 46px sans-serif"; c.fillStyle = "#ffd166";
          c.fillText("ROUND " + S.round, W / 2, H / 2);
        }
        if (S.msgLeft > 0) {
          c.font = "bold 16px sans-serif"; c.fillStyle = "#ffd9a0";
          c.fillText(S.msg, W / 2, FLOOR + 52);
        }
      }

      return {
        start: function (root) {
          var read = A.reader(A.getVar("$mg_brawl_config", null));
          var forced = String(read("fighter", ""));
          var forcedOpp = String(read("opponent", ""));

          var cv = document.createElement("canvas");
          cv.width = W; cv.height = H;
          cv.className = "mgb-canvas";
          var hud = A.el("div", "mgb-hud", "Pick a brawler.");
          root.innerHTML = "";
          root.appendChild(cv);
          root.appendChild(hud);
          root.appendChild(A.el("div", "mgb-keyhint",
            "Arrows or A/D to walk  ·  hold back to block  ·  Z light  ·  X heavy  ·  C throw"));

          var ctx = null;
          try { ctx = cv.getContext("2d"); } catch (e) { ctx = null; }

          S = {
            root: root, ctx: ctx, hud: hud,
            a: makeFighter("ruy", 300, true),
            b: makeFighter("ruy", 660, false),
            forcedOpponent: ROSTER[forcedOpp] ? forcedOpp : null,
            aiDelay: Number(read("ai delay", 260)) || 260,
            round: 0, winsA: 0, winsB: 0,
            clock: ROUND_MS, roundState: "select", readyLeft: 1200, roundTimer: 0,
            over: false, msg: "", msgLeft: 0
          };
          S.keys = A.held(root);
          if (ROSTER[forced]) choose(forced);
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
    try { console.error("Mind Games: Road Brawler failed to initialise", e); } catch (_) {}
  }
})();
