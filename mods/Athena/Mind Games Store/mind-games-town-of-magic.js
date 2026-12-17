/* Town of Magic - the Mind Games lane defence.
 *
 * Rules only. Frame, skip links, keyboard binding, state bridge and the win / lose hand-back are
 * the arcade harness. Turn-based, so nothing to leak and nothing to throttle.
 *
 * The record wrote the premise: Celica of the Red Phoenix Guild, and monsters that are "for some
 * weird reason sexually attracted to you". Every lose text in all three parts is a variation on
 * being overwhelmed and brought to orgasm and none of them mention dying, so the fail meter is
 * AROUSAL. They do not want to kill her, they want to get hold of her.
 *
 * They come down three lanes. Reach her and they latch on, and every latched monster raises Arousal
 * every turn. Spells cost Focus, which regenerates slowly, so the game is choosing the right SHAPE
 * of spell rather than the biggest one.
 *
 * "parts" is 3 and each part is a different threat, which is what makes grinding sixteen wins
 * through one record bearable:
 *
 *   1  slimes      SPLIT when killed by a single-target Bolt. Wave is the answer to a group.
 *   2  hornets     apply VENOM on latching, which stops Focus regenerating. The resource is
 *                  the target, so you either Purge or race.
 *   3  jellyfish   PARALYSE on latching, stealing your next turn entirely. A lane you Warded
 *                  never lets them arrive, so you have to predict rather than react.
 */
;(function () {
  "use strict";
  try {
    if (!window.GE || !window.GE.mgArcade) return;

    window.GE.mgArcade.register("town-of-magic", function (A) {

      var LANES = 3;
      var FAR = 3;                 /* spawn distance; 0 means latched onto Celica */
      var AROUSAL_PER_LATCH = 7;
      var LOSE_AT = 100;
      var ART_AT = 60;             /* Arousal at which the escalation image appears */
      var VENOM_AROUSAL = 3;       /* per turn while venomed, on top of anything latched */

      /* Spawn RATE is set per part so that total health arriving over a night stays near what a
         night of Focus can actually kill. Over 16 turns the player has about 55 Focus, which buys
         roughly 55-65 damage; a flat rate meant 46 health of slime, 69 of hornet and 92 of jelly,
         so part 3 was arithmetically unwinnable however well it was played. Difficulty between the
         parts is meant to come from each part's RULE, not from a wall of health.

         "rate" returns how many spawn at the end of a given turn. */
      var KIND = {
        1: { id: "slime",  glyph: "slime",  cls: "mgtom-slime",  hp: 2,
             rate: function (t, n) { return t > n * 0.6 ? 2 : 1; } },      /* ~23 -> 46 hp */
        /* 4hp so a hornet SURVIVES one Bolt. At 3hp a single cast killed it and, fast or not, it
           never reached her - so the venom the whole part is built around only ever landed on the
           final turn. Fewer of them keeps the health budget honest. */
        2: { id: "hornet", glyph: "hornet", cls: "mgtom-hornet", hp: 4,
             rate: function (t) { return t % 3 === 0 ? 0 : 1; } },         /* ~11 -> 44 hp */
        3: { id: "jelly",  glyph: "jelly",  cls: "mgtom-jelly",  hp: 4,
             rate: function (t) { return t % 3 === 0 ? 0 : 1; } }          /* ~11 -> 44 hp */
      };

      var SPELLS = {
        bolt:  { label: "Bolt",  cost: 3, key: "b", lane: true,  sub: "one lane, hard" },
        wave:  { label: "Wave",  cost: 5, key: "v", lane: false, sub: "hits all lanes" },
        ward:  { label: "Ward",  cost: 4, key: "d", lane: true,  sub: "seal a lane" },
        purge: { label: "Purge", cost: 3, key: "p", lane: false, sub: "clear + detach" }
      };

      var S = null;

      function say(t, cls) {
        S.log.push({ t: t, c: cls || "" });
        while (S.log.length > 3) S.log.shift();
      }

      function kind() { return KIND[S.part] || KIND[1]; }
      function allMobs() {
        var out = [];
        for (var l = 0; l < LANES; l++) out = out.concat(S.lanes[l]);
        return out;
      }
      function latched() { return allMobs().filter(function (m) { return m.dist === 0; }); }

      /* ---- spells ---------------------------------------------------------- */
      function damage(mob, amount, fromBolt) {
        mob.hp -= amount;
        if (mob.hp > 0) return false;
        /* A slime hit hard enough to burst does not die, it becomes two. Wave kills the halves
           because they only have a point of health left, which is the whole lesson of part one:
           shape beats power. */
        if (S.part === 1 && fromBolt && mob.started >= 2) {
          mob.hp = mob.started;
          var into = mob.lane === 0 ? 1 : (mob.lane === 2 ? 1 : (Math.random() < 0.5 ? 0 : 2));
          S.lanes[into].push({ hp: mob.started, started: mob.started, dist: mob.dist, lane: into });
          say("The slime bursts, and both halves get up. One of them is in the " +
              laneName(into) + " lane now.", "mgtom-bad");
          return false;
        }
        return true;
      }

      function killDead() {
        for (var l = 0; l < LANES; l++) {
          S.lanes[l] = S.lanes[l].filter(function (m) { return m.hp > 0; });
        }
      }

      function castBolt(lane) {
        var row = S.lanes[lane];
        if (!row.length) { say("The bolt goes off into the dark.", "mgtom-dim"); return; }
        row.sort(function (a, b) { return a.dist - b.dist; });
        var target = row[0];
        var died = damage(target, 3, true);
        killDead();
        say(died ? "A bolt of fire takes it apart." : "A bolt of fire lands.", died ? "mgtom-good" : "");
      }

      function castWave() {
        var hits = 0, kills = 0;
        for (var l = 0; l < LANES; l++) {
          S.lanes[l].forEach(function (m) {
            hits++;
            if (damage(m, 2, false)) kills++;
          });
        }
        killDead();
        say(hits ? "The wave rolls out across all three lanes. " + kills + " down."
                 : "The wave rolls out over nothing.", kills ? "mgtom-good" : "mgtom-dim");
      }

      function castWard(lane) {
        S.wards[lane] = 2;
        say("You seal the " + laneName(lane) + " lane. Nothing comes through it.", "mgtom-good");
      }

      function castPurge() {
        var cleared = [];
        if (S.venom) { S.venom = false; cleared.push("the venom"); }
        if (S.paralysed) { S.paralysed = false; cleared.push("the numbness"); }
        var l = latched();
        if (l.length) {
          l.sort(function (a, b) { return b.hp - a.hp; });
          l[0].dist = 1;
          cleared.push("one of them off you");
        }
        say(cleared.length ? "You burn off " + cleared.join(" and ") + "." : "Nothing to burn off.",
            cleared.length ? "mgtom-good" : "mgtom-dim");
      }

      function laneName(l) { return ["left", "centre", "right"][l] || "that"; }

      /* ---- the monsters' turn ---------------------------------------------- */
      function monstersTurn() {
        for (var l = 0; l < LANES; l++) {
          if (S.wards[l] > 0) continue;                 /* a sealed lane simply does not advance */
          S.lanes[l].forEach(function (m) {
            if (m.dist <= 0) return;
            /* Everything advances one step. Hornets were briefly given two, which combined with
               the health needed to survive a Bolt left exactly zero slack: two casts required,
               two turns to arrive, one cast per turn of Focus. Their pressure comes from being
               tough and numerous instead. */
            m.dist = Math.max(0, m.dist - 1);
            if (m.dist === 0) onLatch(m);
          });
        }
        for (var w = 0; w < LANES; w++) if (S.wards[w] > 0) S.wards[w]--;

        var hold = latched();
        if (hold.length) {
          S.arousal = A.clamp(S.arousal + hold.length * AROUSAL_PER_LATCH, 0, LOSE_AT);
          say(hold.length + (hold.length === 1 ? " has" : " have") + " hold of you.", "mgtom-bad");
        }

        if (S.venom) {
          /* Throttling Focus alone was too quiet to change anyone's mind: ignoring venom won as
             often as curing it. It now pushes the lose condition directly, which is what the
             record's own lose text says it does. */
          S.arousal = A.clamp(S.arousal + VENOM_AROUSAL, 0, LOSE_AT);
          say("The venom is still working on you, and it is getting harder to think.", "mgtom-bad");
        }
      }

      function onLatch(m) {
        if (S.part === 2 && !S.venom) {
          S.venom = true;
          say("The stinger goes in. Your Focus barely trickles back now.", "mgtom-bad");
        }
        if (S.part === 3 && !S.paralysed) {
          S.paralysed = true;
          say("Where it touches you goes numb. You will lose your next turn.", "mgtom-bad");
        }
      }

      function spawn() {
        var n = kind().rate(S.turn, S.turns);
        for (var i = 0; i < n; i++) {
          var lane = (S.nextLane !== null && i === 0) ? S.nextLane : A.rnd(0, LANES - 1);
          var k = kind();
          S.lanes[lane].push({ hp: k.hp, started: k.hp, dist: FAR, lane: lane });
        }
        /* Intellect is a look at where the next one comes from. Useful, never required. */
        S.nextLane = A.rnd(0, LANES - 1);
        S.knowsNext = Math.random() < Math.min(0.7, 0.09 * S.intellect);
      }

      /* ---- turn pump -------------------------------------------------------- */
      function endTurn() {
        monstersTurn();
        if (S.arousal >= LOSE_AT) { finish(false); return; }

        S.turn++;
        if (S.turn > S.turns) { finish(true); return; }

        spawn();
        /* Venom throttles the resource, it does not switch it off. Zeroing regen meant that
           venom landing while you were under Purge's cost was an unlosable death spiral:
           you could never afford the cure, so there was no play left to make. */
        S.focus = A.clamp(S.focus + (S.venom ? 2 : 3), 0, S.focusMax);

        /* Paralysis costs the turn it was inflicted on, then clears itself. */
        if (S.paralysed) {
          say("You cannot move. The turn goes by without you.", "mgtom-bad");
          S.paralysed = false;
          monstersTurn();
          if (S.arousal >= LOSE_AT) { finish(false); return; }
          S.turn++;
          if (S.turn > S.turns) { finish(true); return; }
          spawn();
        }
        render();
      }

      function cast(which, lane) {
        if (!S || S.over) return;
        var sp = SPELLS[which];
        if (!sp || S.focus < sp.cost) return;
        if (sp.lane && lane === undefined) { S.pending = which; render(); return; }
        S.pending = null;
        S.focus -= sp.cost;
        if (which === "bolt") castBolt(lane);
        else if (which === "wave") castWave();
        else if (which === "ward") castWard(lane);
        else if (which === "purge") castPurge();
        endTurn();
      }

      function hold() {
        if (!S || S.over) return;
        S.pending = null;
        say("You hold your ground and let the Focus gather.", "mgtom-dim");
        endTurn();
      }

      function finish(won) {
        S.over = true;
        S.pending = null;
        say(won ? "The last of them breaks off and goes back into the dark."
                : "They have you, and there is nothing left to cast with.",
            won ? "mgtom-good" : "mgtom-bad");
        if (S.unkey) { try { S.unkey(); } catch (e) {} S.unkey = null; }
        render();
        if (won) A.won(); else A.lost();
      }

      /* ---- rendering -------------------------------------------------------- */
      function art(which) {
        var img = document.createElement("img");
        img.className = "mgtom-art";
        img.alt = "";
        img.src = A.asset("img/mindgames/townofmagic/part" + S.part + "_" + which + ".jpg");
        /* No media, no problem: the game plays identically if the file is not there. */
        img.addEventListener("error", function () {
          if (img.parentNode) img.parentNode.removeChild(img);
        });
        return img;
      }

      function btn(label, sub, handler, opts) {
        var b = A.el("button", "mgtom-btn" + (opts && opts.armed ? " mgtom-armed" : ""));
        b.type = "button";
        b.appendChild(document.createTextNode(label));
        if (sub) b.appendChild(A.el("small", null, sub));
        if (S.over || (opts && opts.disabled)) b.disabled = true;
        else b.addEventListener("click", handler);
        return b;
      }

      function render() {
        var root = S && S.root;
        if (!A.alive(root)) return;
        root.innerHTML = "";

        var status = A.el("div", "mgtom-status");
        status.appendChild(A.el("span", null,
          "Turn " + Math.min(S.turn, S.turns) + "/" + S.turns +
          "   Focus " + S.focus + "/" + S.focusMax));
        status.appendChild(A.el("span", null,
          (S.venom ? "Venomed  " : "") + (S.paralysed ? "Numb  " : "") +
          "Arousal " + Math.round(S.arousal) + "%"));
        root.appendChild(status);

        var ab = A.el("div", "mgtom-bar mgtom-arousal" + (S.arousal >= ART_AT ? " mgtom-high" : ""));
        var ai = document.createElement("i");
        ai.style.width = A.clamp(Math.round(S.arousal / LOSE_AT * 100), 0, 100) + "%";
        ab.appendChild(ai); root.appendChild(ab);

        var fb = A.el("div", "mgtom-bar mgtom-focus");
        var fi = document.createElement("i");
        fi.style.width = A.clamp(Math.round(S.focus / S.focusMax * 100), 0, 100) + "%";
        fb.appendChild(fi); root.appendChild(fb);

        var lanes = A.el("div", "mgtom-lanes");
        for (var l = 0; l < LANES; l++) {
          var cell = A.el("div", "mgtom-lane" +
            (S.wards[l] > 0 ? " mgtom-warded" : "") +
            (S.pending && SPELLS[S.pending].lane ? " mgtom-target" : ""));
          if (S.pending && SPELLS[S.pending].lane) {
            (function (idx) {
              cell.addEventListener("click", function () { cast(S.pending, idx); });
            })(l);
          }
          /* Nearest first: the CSS reverses the column, so this puts far away at the top and
             right-on-top-of-her at the bottom. */
          for (var d = 0; d <= FAR; d++) {
            var slot = A.el("div", "mgtom-slot");
            var here = S.lanes[l].filter(function (m) { return m.dist === d; });
            here.forEach(function (m) {
              var k = kind();
              slot.appendChild(A.el("span", "mgtom-mob " + k.cls + (m.dist === 0 ? " mgtom-latched" : ""),
                k.glyph + (m.hp > 1 ? " " + m.hp : "")));
            });
            cell.appendChild(slot);
          }
          cell.appendChild(A.el("div", "mgtom-celica",
            l === 1 ? "CELICA" : (S.wards[l] > 0 ? "warded" : "")));
          lanes.appendChild(cell);
        }
        root.appendChild(lanes);

        if (S.arousal >= ART_AT || S.over) {
          root.appendChild(art(S.over && S.arousal >= LOSE_AT ? "loss" : "grip"));
        }

        var log = A.el("div", "mgtom-log");
        S.log.forEach(function (x) { log.appendChild(A.el("div", x.c, x.t)); });
        if (S.knowsNext && !S.over) {
          log.appendChild(A.el("div", "mgtom-dim",
            "You can feel the next one coming down the " + laneName(S.nextLane) + " lane."));
        }
        if (S.pending && !S.over) {
          log.appendChild(A.el("div", "mgtom-tell",
            SPELLS[S.pending].label + " which lane? 1 left, 2 centre, 3 right."));
        }
        root.appendChild(log);

        var row = A.el("div", "mgtom-spells");
        Object.keys(SPELLS).forEach(function (id) {
          var sp = SPELLS[id];
          row.appendChild(btn(sp.label, sp.cost + " Focus  " + sp.key.toUpperCase(),
            function () { cast(id); },
            { disabled: S.focus < sp.cost, armed: S.pending === id }));
        });
        root.appendChild(row);

        var row2 = A.el("div", "mgtom-spells");
        row2.appendChild(btn("Hold", "gather Focus", hold));
        if (S.pending) row2.appendChild(btn("Cancel", "esc", function () { S.pending = null; render(); }));
        root.appendChild(row2);

        root.appendChild(A.el("div", "mgtom-keyhint",
          "B Bolt  ·  V Wave  ·  D Ward  ·  P Purge  ·  1 2 3 pick a lane  ·  H hold"));
      }

      return {
        start: function (root) {
          var read = A.reader(A.getVar("$mg_tom_config", null));
          var part = Number(read("part", 1)) || 1;
          if (part < 1 || part > 3) part = 1;
          S = {
            root: root,
            part: part,
            turns: Number(read("turns", 14)) || 14,
            intellect: Number(read("intellect", 4)) || 4,
            arousal: 0, focus: 10, focusMax: 12,
            lanes: [[], [], []], wards: [0, 0, 0],
            venom: false, paralysed: false, pending: null,
            nextLane: null, knowsNext: false,
            turn: 1, over: false, log: []
          };
          spawn();

          S.unkey = A.keys(root, {
            "1": function () { pickLane(0); }, "2": function () { pickLane(1); }, "3": function () { pickLane(2); },
            b: function () { cast("bolt"); },  B: function () { cast("bolt"); },
            v: function () { cast("wave"); },  V: function () { cast("wave"); },
            d: function () { cast("ward"); },  D: function () { cast("ward"); },
            p: function () { cast("purge"); }, P: function () { cast("purge"); },
            h: hold, H: hold,
            Escape: function () { if (S) { S.pending = null; render(); } }
          });

          say("Something is moving out there, and it is not afraid of you.", "mgtom-tell");
          render();
        },
        destroy: function () {
          if (S && S.unkey) { try { S.unkey(); } catch (e) {} }
          S = null;
        }
      };

      function pickLane(l) {
        if (!S || S.over) return;
        if (S.pending) cast(S.pending, l);
      }
    });
  } catch (e) {
    try { console.error("Mind Games: Town of Magic failed to initialise", e); } catch (_) {}
  }
})();
