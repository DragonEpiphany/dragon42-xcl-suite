/* Behold the Eyes - the Mind Games dungeon crawl.
 *
 * Rules only. The frame, skip links, state bridge and win / lose hand-back are the arcade harness.
 * Turn-per-move: no animation loop, so nothing to leak and nothing to throttle.
 *
 * Three rules carry it, and all three are readable on screen:
 *
 *   1. SCANATHAR TELEGRAPHS. It never chases. It opens an eye down a line that currently reaches
 *      you, and fires along that line on the FOLLOWING turn. The eye and its beam glow through the
 *      dark, so the threat is always visible even when the map is not. Step off the line, or put a
 *      wall between you - a ray stops at the first wall, so pillars are cover.
 *   2. LIGHT IS THE CLOCK. The torch burns a point per move and the radius shrinks as it goes. Its
 *      gaze devours light rather than flesh, so a hit costs torch. At zero you are lost: the record's
 *      own lose text is "You got lost and failed to achieve any real objectives."
 *   3. TRAPS ARE VISIBLE IN LIGHT AND INVISIBLE IN THE DARK. So charging into unexplored black is
 *      what hurts you, which is the tension against rule 2.
 *
 * The party is three one-shot abilities rather than three tokens, which is the blurb's warriors,
 * mages and ninjas without a party UI.
 */
;(function () {
  "use strict";
  try {
    if (!window.GE || !window.GE.mgArcade) return;

    window.GE.mgArcade.register("behold-the-eyes", function (A) {

      var WALL = 1, FLOOR = 0;
      /* Movement is orthogonal; the eyes fire down all eight, which is what makes the geometry
         worth thinking about. */
      var MOVES = { north: [0, -1], south: [0, 1], west: [-1, 0], east: [1, 0] };
      var DIRS = [
        { dx: 0, dy: -1, name: "north" }, { dx: 1, dy: -1, name: "northeast" },
        { dx: 1, dy: 0, name: "east" },   { dx: 1, dy: 1, name: "southeast" },
        { dx: 0, dy: 1, name: "south" },  { dx: -1, dy: 1, name: "southwest" },
        { dx: -1, dy: 0, name: "west" },  { dx: -1, dy: -1, name: "northwest" }
      ];

      var S = null;

      /* ---- helpers -------------------------------------------------------- */
      function idx(x, y) { return y * S.n + x; }
      function inBounds(x, y) { return x >= 0 && y >= 0 && x < S.n && y < S.n; }
      function isWall(x, y) { return !inBounds(x, y) || S.map[idx(x, y)] === WALL; }
      function same(a, b) { return a && b && a.x === b.x && a.y === b.y; }

      function say(text, cls) {
        S.log.push({ t: text, c: cls || "" });
        while (S.log.length > 3) S.log.shift();
      }

      /* Torch radius shrinks as the flame dies. This is the whole difficulty curve of a level. */
      function radius() {
        if (S.torch <= 0) return 0;
        if (S.torch > S.torchMax * 0.6) return 3;
        if (S.torch > S.torchMax * 0.28) return 2;
        return 1;
      }

      /* ---- generation ------------------------------------------------------ */
      function carve(n) {
        var map = new Array(n * n);
        for (var i = 0; i < n * n; i++) map[i] = Math.random() < 0.26 ? WALL : FLOOR;
        return map;
      }

      function reachable(map, n, from) {
        var seen = {}, stack = [from], out = {};
        while (stack.length) {
          var c = stack.pop();
          var k = c.x + "," + c.y;
          if (seen[k]) continue;
          seen[k] = true; out[k] = true;
          for (var d in MOVES) {
            var nx = c.x + MOVES[d][0], ny = c.y + MOVES[d][1];
            if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
            if (map[ny * n + nx] === WALL) continue;
            if (!seen[nx + "," + ny]) stack.push({ x: nx, y: ny });
          }
        }
        return out;
      }

      /* Regenerate until the level is actually playable rather than patching a broken one: the
         stairs must be reachable and far away, and Scanathar must have somewhere to sit. */
      function makeLevel(n) {
        for (var attempt = 0; attempt < 200; attempt++) {
          var map = carve(n);
          var you = { x: A.rnd(0, 1), y: A.rnd(0, n - 1) };
          var stair = { x: A.rnd(n - 2, n - 1), y: A.rnd(0, n - 1) };
          map[idx2(you, n)] = FLOOR;
          map[idx2(stair, n)] = FLOOR;
          if (Math.abs(you.x - stair.x) + Math.abs(you.y - stair.y) < n) continue;

          var reach = reachable(map, n, you);
          if (!reach[stair.x + "," + stair.y]) continue;

          var open = [];
          for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
            if (map[y * n + x] === FLOOR && reach[x + "," + y]) open.push({ x: x, y: y });
          }
          var mid = open.filter(function (c) {
            return Math.abs(c.x - you.x) + Math.abs(c.y - you.y) >= 3 &&
                   !same(c, stair) && !same(c, you);
          });
          if (mid.length < 8) continue;

          /* Scanathar sits near the middle of the level and stays there - it watches, it does not
             hunt. The threat the player is racing is the torch. */
          mid.sort(function (a, b) {
            var ca = Math.abs(a.x - (n - 1) / 2) + Math.abs(a.y - (n - 1) / 2);
            var cb = Math.abs(b.x - (n - 1) / 2) + Math.abs(b.y - (n - 1) / 2);
            return ca - cb;
          });
          var boss = mid[A.rnd(0, Math.min(3, mid.length - 1))];

          var spare = mid.filter(function (c) { return !same(c, boss); });
          A.shuffle(spare);
          var oil = spare.slice(0, 3);
          var traps = spare.slice(3, 3 + Math.max(3, Math.round(n / 2)));

          return { map: map, you: you, stair: stair, boss: boss, oil: oil, traps: traps };
        }
        return null;
      }
      function idx2(c, n) { return c.y * n + c.x; }

      /* ---- sight ----------------------------------------------------------- */
      function markSeen() {
        var r = radius();
        for (var y = S.you.y - r; y <= S.you.y + r; y++) {
          for (var x = S.you.x - r; x <= S.you.x + r; x++) {
            if (!inBounds(x, y)) continue;
            if (Math.abs(x - S.you.x) + Math.abs(y - S.you.y) > r + 1) continue;
            S.seen[idx(x, y)] = true;
          }
        }
      }
      function lit(x, y) {
        var r = radius();
        return Math.abs(x - S.you.x) <= r && Math.abs(y - S.you.y) <= r &&
               (Math.abs(x - S.you.x) + Math.abs(y - S.you.y) <= r + 1);
      }

      /* The path an eye's ray takes: outward until the first wall. That is why a pillar is cover. */
      function beam(dir) {
        var cells = [], x = S.boss.x + dir.dx, y = S.boss.y + dir.dy;
        while (inBounds(x, y) && S.map[idx(x, y)] !== WALL) {
          cells.push({ x: x, y: y });
          x += dir.dx; y += dir.dy;
        }
        return cells;
      }
      function dirReachingYou() {
        for (var i = 0; i < DIRS.length; i++) {
          var cells = beam(DIRS[i]);
          for (var j = 0; j < cells.length; j++) {
            if (same(cells[j], S.you)) return DIRS[i];
          }
        }
        return null;
      }

      /* ---- the observer ---------------------------------------------------- */
      function observerTurn() {
        /* Fire anything opened on a previous turn. */
        var firing = S.aimed.filter(function (a) { return a.age >= 1; });
        S.aimed = S.aimed.filter(function (a) { return a.age < 1; });
        firing.forEach(function (a) {
          var cells = beam(a.dir);
          var hit = cells.some(function (c) { return same(c, S.you); });
          if (!hit) {
            say("The ray sweeps " + a.dir.name + " and finds nothing.", "mgbte-dim");
            return;
          }
          if (S.guard) {
            S.guard = false;
            say("Your warrior steps into the ray and the light holds.", "mgbte-good");
            return;
          }
          S.torch = A.clamp(S.torch - S.ray, 0, S.torchMax);
          say("The ray catches you. Your torch gutters. Light " + S.ray + " lost.", "mgbte-bad");
        });

        S.aimed.forEach(function (a) { a.age++; });

        /* Open a new eye only on a line that actually reaches the player, so the telegraph always
           means something and standing off its lines is genuinely safe. */
        if (S.aimed.length < S.eyes) {
          var d = dirReachingYou();
          var already = S.aimed.some(function (a) { return a.dir.name === (d && d.name); });
          if (d && !already) {
            S.aimed.push({ dir: d, age: 0 });
            say("An eye opens, looking " + d.name + " straight down your line.", "mgbte-tell");
          } else if (!S.aimed.length) {
            say(S.bossName + " turns slowly, watching nothing in particular.", "mgbte-dim");
          }
        }
      }

      /* ---- player turn ----------------------------------------------------- */
      function afterMove() {
        S.torch = A.clamp(S.torch - 1, 0, S.torchMax);
        S.turn++;

        var oilAt = S.oil.findIndex(function (o) { return same(o, S.you); });
        if (oilAt >= 0) {
          S.oil.splice(oilAt, 1);
          S.torch = A.clamp(S.torch + 18, 0, S.torchMax);
          say("A flask of oil. The flame steadies.", "mgbte-good");
        }
        var trapAt = S.traps.findIndex(function (t) { return same(t, S.you); });
        if (trapAt >= 0) {
          S.traps.splice(trapAt, 1);
          S.hp = A.clamp(S.hp - 20, 0, 100);
          say("A trap, unlit and unseen until you were standing on it. The party takes 20.", "mgbte-bad");
        }

        markSeen();

        /* Intellect as a sense of direction, for a game whose failure state is being lost. */
        S.bearing = null;
        if (Math.random() < Math.min(0.6, 0.07 * S.intellect)) S.bearing = bearingText();

        if (same(S.you, S.stair)) { finish(true); return; }
        observerTurn();
        if (S.torch <= 0) { finish(false, "torch"); return; }
        if (S.hp <= 0) { finish(false, "hp"); return; }
        render();
      }

      function bearingText() {
        var dx = S.stair.x - S.you.x, dy = S.stair.y - S.you.y;
        var v = dy < 0 ? "north" : (dy > 0 ? "south" : "");
        var h = dx < 0 ? "west" : (dx > 0 ? "east" : "");
        return (v + h) || "right here";
      }

      function move(dirName) {
        if (!S || S.over) return;
        var d = MOVES[dirName];
        var nx = S.you.x + d[0], ny = S.you.y + d[1];
        if (isWall(nx, ny)) { say("Stone.", "mgbte-dim"); render(); return; }
        S.you = { x: nx, y: ny };
        afterMove();
      }

      function wait() {
        if (!S || S.over) return;
        say("You hold still and listen.", "mgbte-dim");
        afterMove();
      }

      function useAbility(which) {
        if (!S || S.over || S.abilities[which] <= 0) return;
        S.abilities[which]--;
        if (which === "flare") {
          for (var y = S.you.y - 4; y <= S.you.y + 4; y++)
            for (var x = S.you.x - 4; x <= S.you.x + 4; x++)
              if (inBounds(x, y)) S.seen[idx(x, y)] = true;
          say("The mage burns a flare. The dark peels back.", "mgbte-good");
        } else if (which === "scout") {
          S.seen[idx(S.stair.x, S.stair.y)] = true;
          S.scouted = true;
          say("The ninja slips ahead and comes back knowing where the stairs are.", "mgbte-good");
        } else if (which === "guard") {
          S.guard = true;
          say("The warrior raises a shield and braces for the next ray.", "mgbte-good");
        }
        render();
      }

      /* The dark and the teeth kill you differently. */
      var LOSE = {
        "torch": "let the torch burn out and never find the stairs",
        "hp": "get torn apart in the dark"
      };

      function finish(won, why) {
        S.over = true;
        if (won) say("Stairs down. The party descends out of Scanathar's sight.", "mgbte-good");
        else if (why === "torch") say("The torch goes out. You are lost in the dark.", "mgbte-bad");
        else say("The party is in no state to go on.", "mgbte-bad");
        /* Stop eating the arrow keys the moment the level is over: the result screen behind this
           is scrolled with them. */
        if (S.unkey) { try { S.unkey(); } catch (e) {} S.unkey = null; }
        render();
        if (won) A.won(); else A.lost(LOSE[why] || "");
      }

      /* ---- rendering -------------------------------------------------------- */
      function btn(label, sub, handler, disabled) {
        var b = A.el("button", "mgbte-btn");
        b.type = "button";
        b.appendChild(document.createTextNode(label));
        if (sub) b.appendChild(A.el("small", null, sub));
        if (S.over || disabled) b.disabled = true;
        else b.addEventListener("click", handler);
        return b;
      }

      function render() {
        var root = S && S.root;
        if (!A.alive(root)) return;
        root.innerHTML = "";

        var beams = {};
        S.aimed.forEach(function (a) {
          beam(a.dir).forEach(function (c) { beams[c.x + "," + c.y] = true; });
        });

        var status = A.el("div", "mgbte-status");
        status.appendChild(A.el("span", null, "Torch " + Math.max(0, S.torch) + "/" + S.torchMax +
          "   Light " + radius()));
        status.appendChild(A.el("span", null, "Party " + S.hp + "/100   Depth " + S.turn));
        root.appendChild(status);

        var tb = A.el("div", "mgbte-torchbar" + (radius() <= 1 ? " mgbte-guttering" : ""));
        var fill = document.createElement("i");
        fill.style.width = A.clamp(Math.round(S.torch / S.torchMax * 100), 0, 100) + "%";
        tb.appendChild(fill);
        root.appendChild(tb);

        var grid = A.el("div", "mgbte-grid");
        grid.style.gridTemplateColumns = "repeat(" + S.n + ", minmax(0,1fr))";
        for (var y = 0; y < S.n; y++) {
          for (var x = 0; x < S.n; x++) {
            var isLit = lit(x, y);
            var known = S.seen[idx(x, y)];
            var cls = "mgbte-cell" + (isLit ? " mgbte-lit" : (known ? " mgbte-seen" : ""));
            var ch = " ";

            if (known || isLit) {
              if (S.map[idx(x, y)] === WALL) { cls += " mgbte-wall"; ch = "▓"; }
              else ch = "·";
              if (same({ x: x, y: y }, S.stair) && (isLit || S.scouted || known)) { cls += " mgbte-stair"; ch = ">"; }
              if (isLit && S.oil.some(function (o) { return o.x === x && o.y === y; })) { cls += " mgbte-oil"; ch = "!"; }
              if (isLit && S.traps.some(function (t) { return t.x === x && t.y === y; })) { cls += " mgbte-trap"; ch = "^"; }
            }
            /* Scanathar and its open beams are visible THROUGH the dark. That is the rule. */
            if (beams[x + "," + y]) { cls += " mgbte-beam"; if (ch === " ") ch = "·"; }
            if (same({ x: x, y: y }, S.boss)) { cls += " mgbte-boss"; ch = "◉"; }
            if (same({ x: x, y: y }, S.you)) { cls += " mgbte-you"; ch = "@"; }

            grid.appendChild(A.el("div", cls, ch));
          }
        }
        root.appendChild(grid);

        var log = A.el("div", "mgbte-log");
        S.log.forEach(function (l) { log.appendChild(A.el("div", l.c, l.t)); });
        if (S.bearing && !S.over) {
          log.appendChild(A.el("div", "mgbte-dim", "You get your bearings: the stairs lie " + S.bearing + "."));
        }
        root.appendChild(log);

        var pad = A.el("div", "mgbte-pad");
        var layout = [null, "north", null, "west", "wait", "east", null, "south", null];
        layout.forEach(function (slot) {
          if (!slot) { var blank = A.el("div", "mgbte-btn mgbte-blank", "."); pad.appendChild(blank); return; }
          if (slot === "wait") { pad.appendChild(btn("Wait", null, wait)); return; }
          var label = { north: "↑", south: "↓", west: "←", east: "→" }[slot];
          pad.appendChild(btn(label, slot, function () { move(slot); },
            isWall(S.you.x + MOVES[slot][0], S.you.y + MOVES[slot][1])));
        });
        root.appendChild(pad);

        var hint = A.el("div", "mgbte-keyhint",
          "Arrow keys or WASD to move  ·  Space to wait  ·  1 Flare  2 Scout  3 Guard");
        root.appendChild(hint);

        var ab = A.el("div", "mgbte-abils");
        ab.appendChild(btn("Flare", "mage x" + S.abilities.flare, function () { useAbility("flare"); }, S.abilities.flare <= 0));
        ab.appendChild(btn("Scout", "ninja x" + S.abilities.scout, function () { useAbility("scout"); }, S.abilities.scout <= 0));
        ab.appendChild(btn("Guard", "warrior x" + S.abilities.guard, function () { useAbility("guard"); }, S.abilities.guard <= 0));
        root.appendChild(ab);
      }

      return {
        start: function (root) {
          var read = A.reader(A.getVar("$mg_bte_config", null));
          var n = Number(read("grid", 8)) || 8;
          var torch = Number(read("torch", 62)) || 62;
          var level = makeLevel(n);
          if (!level) { A.lost(); return; }
          S = {
            root: root, n: n,
            map: level.map, you: level.you, stair: level.stair, boss: level.boss,
            oil: level.oil, traps: level.traps,
            bossName: String(read("boss", "Scanathar")),
            torch: torch, torchMax: torch, hp: 100,
            ray: Number(read("ray", 15)) || 15,
            eyes: Number(read("eyes", 1)) || 1,
            intellect: Number(read("intellect", 4)) || 4,
            aimed: [], guard: false, scouted: false, bearing: null,
            abilities: { flare: 1, scout: 1, guard: 1 },
            seen: {}, turn: 0, over: false, log: []
          };
          S.boss = level.boss;
          markSeen();

          /* Arrow keys and WASD. The D-pad sits under the grid, so on a normal viewport every
             single move meant scrolling down to the buttons and back up to read the board. */
          S.unkey = A.keys(root, {
            ArrowUp: function () { move("north"); },
            ArrowDown: function () { move("south"); },
            ArrowLeft: function () { move("west"); },
            ArrowRight: function () { move("east"); },
            w: function () { move("north"); }, W: function () { move("north"); },
            s: function () { move("south"); }, S: function () { move("south"); },
            a: function () { move("west"); },  A: function () { move("west"); },
            d: function () { move("east"); },  D: function () { move("east"); },
            " ": wait, ".": wait,
            "1": function () { useAbility("flare"); },
            "2": function () { useAbility("scout"); },
            "3": function () { useAbility("guard"); }
          });

          say("You are somewhere under Deepwater, and something is already watching.", "mgbte-tell");
          render();
        },
        destroy: function () {
          if (S && S.unkey) { try { S.unkey(); } catch (e) {} }
          S = null;
        }
      };
    });
  } catch (e) {
    try { console.error("Mind Games: Behold the Eyes failed to initialise", e); } catch (_) {}
  }
})();
