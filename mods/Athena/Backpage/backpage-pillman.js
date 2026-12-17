/* ═══════════════════════ PILL-MAN — Backpage arcade maze game ═══════════════════════
   A PacMan-style cabinet for The Love Machine. Gobble the X-Change pills, dodge the men chasing you;
   grab a power-pill to turn the tables and drain them for points. Clear the board to win.

   BONUS PILLS ("fruit"): one special X-Change pill spawns in the maze now and then (see the BONUS_*
   constants and the BONUS_SPEC table). Grabbing it grants a short effect: bimbo (dumb chasers), xtra
   (mega power), xtend (double speed), resist (one-hit shield), or gamble (mystery, usually good).
   Effects are plain timers on the state; a lost life clears them all (resetPositions).

   DESIGN CHOICES (this is built blind, so it's deliberately robust):
   - GRID-STEPPED movement: entities hop one whole cell per tick. No sub-cell positions means no
     partial-overlap collision bugs, the classic source of PacMan jank.
   - "POLKA-DOT" maze: internal walls are ISOLATED single-cell pillars (even row AND even col). Isolated
     pillars can never join up to seal off a region, so the open space is provably fully connected and
     every pill is reachable, no hand-drawn maze to get wrong.
   - Reports its result to Twee exactly like the base Titris engine: sets $bp_pm_score / $bp_pm_win and
     reveals a hidden Continue button. The Twee end passage does the ticket payout.
   - Exposes window.BPPillMan.{mount, input, cleanup}. The on-screen buttons are Twee links that call
     input(); mount() binds the keyboard. cleanup() (called from the end passage) kills the loop + listener.

   UNTESTED: written without being able to run it. Ghost AI is greedy-chase (simple but functional).
   Likely tuning knobs if the feel is off: TICK_MS (pace), POWER_TICKS (power duration), ghost count. */
(function () {
  "use strict";
  if (typeof document === "undefined" || typeof window === "undefined") return;

  // Board is 21x15 (both odd, so the pillar pattern stays symmetric inside the border).
  var H = 15, W = 21;
  var TICK_MS = 160, POWER_TICKS = 30, START_LIVES = 3, CELL = 28;
  // Men wander instead of hunting for GRACE_TICKS, then join the chase one at a time RELEASE_GAP apart,
  // so the maze opens with room to breathe and the pressure builds instead of arriving all at once.
  var GRACE_TICKS = 20, RELEASE_GAP = 15;
  // ---- Bonus "fruit" = X-Change pills. One spawns in the maze now and then; grab it for a short ability.
  //   bimbo  — the men go dumb and wander for a while.
  //   xtra   — X-Tra Strength: a mega power pill (long frighten, chasers worth double).
  //   xtend  — X-Tend: you move at double speed for a few seconds.
  //   resist — Resistance: a one-hit shield that bounces the next chaser back instead of killing you.
  //   gamble — a mystery dose: probably one of the good ones, but it can scramble your controls or send
  //            the men into a surge. The X-Change gamble, in arcade form.
  var BONUS_LIFE = 70, BONUS_FIRST = 60, BONUS_GAP_MIN = 140, BONUS_GAP_VAR = 80, BONUS_PTS = 100;
  var T_BIMBO = 42, T_XTRA = 78, T_XTEND = 34, T_REVERSE = 30, T_FRENZY = 40;
  var BONUS_SPEC = {
    bimbo:  { a: "#ff2f9e", b: "#ffd0ee", label: "B" },
    xtra:   { a: "#ff7a1a", b: "#ffdca8", label: "+" },
    xtend:  { a: "#12b45f", b: "#c8f7db", label: ">" },
    resist: { a: "#2f6bff", b: "#cfe0ff", label: "S" },
    gamble: { a: "#8a3fd6", b: "#ecd6ff", label: "?" }
  };
  var PLAYER_START = { r: 13, c: 10 };
  var GHOST_STARTS = [{ r: 7, c: 8 }, { r: 7, c: 10 }, { r: 7, c: 12 }];
  var POWER_CELLS = [[1, 1], [1, 19], [13, 1], [13, 19]];
  // Each chaser gets its own skin/tip pair so the three stay tellable apart at cell size.
  var GHOST_SKINS = ["#e8b08a", "#c98a5e", "#9c6b45"];
  var GHOST_TIPS = ["#e0768f", "#c96780", "#a85a6e"];
  var DIRS = { up: { dr: -1, dc: 0 }, down: { dr: 1, dc: 0 }, left: { dr: 0, dc: -1 }, right: { dr: 0, dc: 1 } };

  var state = null, timer = null, keyHandler = null, canvas = null, ctx = null, hudEl = null;

  function isWall(r, c) {
    if (r <= 0 || r >= H - 1 || c <= 0 || c >= W - 1) return true;   // border
    if (r % 2 === 0 && c % 2 === 0) return true;                     // isolated pillar
    return false;
  }
  function keyOf(r, c) { return r + "," + c; }
  function opp(d) { return d === "up" ? "down" : d === "down" ? "up" : d === "left" ? "right" : d === "right" ? "left" : null; }
  function canMove(r, c, dir) { var d = DIRS[dir]; return !!d && !isWall(r + d.dr, c + d.dc); }
  function step(e, dir) { var d = DIRS[dir]; e.r += d.dr; e.c += d.dc; }

  function setVar(name, val) {
    try { if (window.Harlowe && window.Harlowe.variable) window.Harlowe.variable(name, val); } catch (e) {}
  }

  function newGame() {
    var pills = {}, pillCount = 0, powers = {}, occupied = {};
    occupied[keyOf(PLAYER_START.r, PLAYER_START.c)] = true;
    GHOST_STARTS.forEach(function (g) { occupied[keyOf(g.r, g.c)] = true; });
    POWER_CELLS.forEach(function (p) { powers[keyOf(p[0], p[1])] = true; });
    for (var r = 0; r < H; r++) {
      for (var c = 0; c < W; c++) {
        if (isWall(r, c)) continue;
        var k = keyOf(r, c);
        if (powers[k] || occupied[k]) continue;
        pills[k] = true; pillCount++;
      }
    }
    return {
      player: { r: PLAYER_START.r, c: PLAYER_START.c, dir: null, nextDir: null },
      ghosts: GHOST_STARTS.map(function (g) { return { r: g.r, c: g.c, dir: null }; }),
      pills: pills, pillCount: pillCount, powers: powers,
      powerTimer: 0, score: 0, lives: START_LIVES, over: false, victory: false, tick: 0,
      // bonus-pill state + the active-effect timers it grants
      bonus: null, bonusCooldown: BONUS_FIRST,
      bimboTimer: 0, speedTimer: 0, megaTimer: 0, reverseTimer: 0, frenzyTimer: 0, shield: false
    };
  }

  /* Each man hunts differently, otherwise three identical greedy chasers follow the exact same path and
     travel as one blob, which is both easier to dodge and far less interesting to play against.
       0 CHASER  — makes straight for you.
       1 AMBUSHER— aims 3 cells ahead of where you're heading, to cut you off.
       2 PROWLER — wanders, with a bias toward you, so it covers ground the other two don't. */
  function targetFor(idx, player) {
    if (idx === 1 && player.dir) {
      var d = DIRS[player.dir];
      return { r: player.r + d.dr * 3, c: player.c + d.dc * 3 };   // may sit inside a wall; that's fine, it's only a heading
    }
    return { r: player.r, c: player.c };
  }

  function moveGhost(gh, idx, player, frightened, hunting, dumb) {
    var options = [];
    ["up", "down", "left", "right"].forEach(function (dir) {
      if (dir === opp(gh.dir)) return;                 // don't reverse
      if (canMove(gh.r, gh.c, dir)) options.push(dir);
    });
    if (options.length === 0) {                        // dead end: reversing is the only way
      var back = opp(gh.dir);
      if (back && canMove(gh.r, gh.c, back)) options.push(back); else return;
    }
    // Not yet released (still milling about), bimbo-dumb, or the prowler taking a wander. Fleeing overrides.
    if (!frightened && (dumb || !hunting || (idx === 2 && Math.random() < 0.55))) {
      var pick = options[Math.floor(Math.random() * options.length)];
      gh.dir = pick; step(gh, pick); return;
    }
    var tgt = frightened ? { r: player.r, c: player.c } : targetFor(idx, player);
    var best = options[0], bestScore = null;
    options.forEach(function (dir) {
      var d = DIRS[dir], nr = gh.r + d.dr, nc = gh.c + d.dc;
      var dist = Math.abs(nr - tgt.r) + Math.abs(nc - tgt.c);
      var sc = frightened ? -dist : dist;              // hunt minimizes dist to target; flee maximizes it
      if (bestScore === null || sc < bestScore) { bestScore = sc; best = dir; }
    });
    gh.dir = best; step(gh, best);
  }

  function resetPositions(st) {
    st.player.r = PLAYER_START.r; st.player.c = PLAYER_START.c; st.player.dir = null; st.player.nextDir = null;
    for (var i = 0; i < st.ghosts.length; i++) { st.ghosts[i].r = GHOST_STARTS[i].r; st.ghosts[i].c = GHOST_STARTS[i].c; st.ghosts[i].dir = null; }
    st.powerTimer = 0;
    // Losing a life clears any active effect and the pill on the board, so nothing carries into the reset.
    st.bimboTimer = 0; st.speedTimer = 0; st.megaTimer = 0; st.reverseTimer = 0; st.frenzyTimer = 0; st.shield = false;
    st.bonus = null; st.bonusCooldown = BONUS_FIRST;
    st.tick = 0;                                       // restart the grace period after losing a life
  }

  // Returns "dead" if a non-frightened ghost shares the player's cell; eats frightened ghosts in place.
  // A Resistance shield converts one otherwise-fatal hit into a bounce (the chaser is sent back to start).
  function resolveCollisions(st) {
    var p = st.player, frightened = st.powerTimer > 0;
    for (var i = 0; i < st.ghosts.length; i++) {
      var g = st.ghosts[i];
      if (g.r === p.r && g.c === p.c) {
        if (frightened) { st.score += (st.megaTimer > 0 ? 400 : 200); g.r = GHOST_STARTS[i].r; g.c = GHOST_STARTS[i].c; g.dir = null; }
        else if (st.shield) { st.shield = false; g.r = GHOST_STARTS[i].r; g.c = GHOST_STARTS[i].c; g.dir = null; }
        else return "dead";
      }
    }
    return "ok";
  }

  function handleDeath(st) {
    st.lives--;
    if (st.lives <= 0) { st.over = true; st.victory = false; finish(st); return true; }
    resetPositions(st); render(); return false;
  }

  // One player hop: move, collect pill / power / bonus, then check for a collision. Factored out so
  // X-Tend can call it twice in a tick (double speed) without duplicating the collection logic.
  function movePlayerOnce(st) {
    var p = st.player;
    if (p.nextDir && canMove(p.r, p.c, p.nextDir)) { p.dir = p.nextDir; p.nextDir = null; }
    if (p.dir && canMove(p.r, p.c, p.dir)) step(p, p.dir);
    var pk = keyOf(p.r, p.c);
    if (st.pills[pk]) { delete st.pills[pk]; st.pillCount--; st.score += 10; }
    if (st.powers[pk]) { st.powers[pk] = false; st.score += 50; st.powerTimer = POWER_TICKS; }
    if (st.bonus && st.bonus.r === p.r && st.bonus.c === p.c) { applyBonus(st, st.bonus.kind); st.bonus = null; }
    return resolveCollisions(st);
  }

  function randomOpenCell(st) {
    for (var t = 0; t < 200; t++) {
      var r = 1 + Math.floor(Math.random() * (H - 2));
      var c = 1 + Math.floor(Math.random() * (W - 2));
      if (isWall(r, c)) continue;
      if (r === st.player.r && c === st.player.c) continue;
      if (st.powers[keyOf(r, c)]) continue;
      var onG = false;
      for (var i = 0; i < st.ghosts.length; i++) { if (st.ghosts[i].r === r && st.ghosts[i].c === c) { onG = true; break; } }
      if (onG) continue;
      return { r: r, c: c };
    }
    return null;
  }
  function pickKind() {
    var roll = Math.random();
    if (roll < 0.24) return "bimbo";
    if (roll < 0.44) return "xtra";
    if (roll < 0.64) return "xtend";
    if (roll < 0.82) return "resist";
    return "gamble";
  }
  // Spawn/expire the single bonus pill. At most one on the board; a cooldown paces how often they appear.
  function updateBonus(st) {
    if (st.bonus) { st.bonus.life--; if (st.bonus.life <= 0) st.bonus = null; return; }
    if (st.bonusCooldown > 0) { st.bonusCooldown--; return; }
    var cell = randomOpenCell(st);
    if (!cell) { st.bonusCooldown = 25; return; }
    st.bonus = { r: cell.r, c: cell.c, kind: pickKind(), life: BONUS_LIFE };
    st.bonusCooldown = BONUS_GAP_MIN + Math.floor(Math.random() * BONUS_GAP_VAR);
  }
  function grantEffect(st, kind) {
    if (kind === "bimbo") st.bimboTimer = T_BIMBO;
    else if (kind === "xtra") { st.powerTimer = T_XTRA; st.megaTimer = T_XTRA; }
    else if (kind === "xtend") st.speedTimer = T_XTEND;
    else if (kind === "resist") st.shield = true;
  }
  // A gamble is mostly a random good effect, but can scramble your controls or send the men into a surge.
  function applyBonus(st, kind) {
    st.score += BONUS_PTS;
    if (kind !== "gamble") { grantEffect(st, kind); return; }
    var roll = Math.random();
    if (roll < 0.55) { grantEffect(st, ["bimbo", "xtra", "xtend", "resist"][Math.floor(Math.random() * 4)]); }
    else if (roll < 0.80) { st.reverseTimer = T_REVERSE; }
    else { st.frenzyTimer = T_FRENZY; }
  }

  function tick() {
    var st = state; if (!st || st.over) return;
    // If the player navigated away without hitting Continue, the canvas is detached: self-destruct so the
    // loop stops and, critically, the keydown handler stops swallowing arrow keys for the rest of the session.
    if (!canvas || (canvas.isConnected === false)) { cleanup(); return; }
    st.tick++;
    if (movePlayerOnce(st) === "dead") { handleDeath(st); return; }
    // X-Tend: a second hop in the same tick, i.e. double speed. Guard st.over in case the first hop won.
    if (st.speedTimer > 0 && !st.over) { if (movePlayerOnce(st) === "dead") { handleDeath(st); return; } }
    if (st.pillCount <= 0) { st.over = true; st.victory = true; finish(st); return; }
    updateBonus(st);
    var p = st.player, frightened = st.powerTimer > 0;
    for (var i = 0; i < st.ghosts.length; i++) {
      var hunting = st.tick >= GRACE_TICKS + i * RELEASE_GAP || st.frenzyTimer > 0;
      moveGhost(st.ghosts[i], i, p, frightened, hunting, st.bimboTimer > 0);
    }
    if (resolveCollisions(st) === "dead") { handleDeath(st); return; }
    if (st.powerTimer > 0) st.powerTimer--;
    if (st.bimboTimer > 0) st.bimboTimer--;
    if (st.speedTimer > 0) st.speedTimer--;
    if (st.megaTimer > 0) st.megaTimer--;
    if (st.reverseTimer > 0) st.reverseTimer--;
    if (st.frenzyTimer > 0) st.frenzyTimer--;
    render();
  }

  function circle(x, y, rad, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill(); }

  /* ---- X-Change pills ----------------------------------------------------------------
     The collectibles are drawn as little two-tone capsules with a seam down the middle, rather than plain
     dots, so the thing you're gobbling actually reads as a pill. */
  function capsulePath(w, h) {
    var r = h / 2;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + r, -r);
    ctx.lineTo(w / 2 - r, -r);
    ctx.arc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(-w / 2 + r, r);
    ctx.arc(-w / 2 + r, 0, r, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
  }

  function drawPill(x, y, w, h, angle, colA, colB, glow) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (glow) { ctx.shadowColor = colA; ctx.shadowBlur = glow; }
    capsulePath(w, h);
    ctx.fillStyle = colB;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.save();                       // tint the left half, clipped to the capsule outline
    capsulePath(w, h);
    ctx.clip();
    ctx.fillStyle = colA;
    ctx.fillRect(-w / 2, -h / 2, w / 2, h);
    ctx.restore();
    ctx.strokeStyle = "rgba(40,0,30,.45)";   // the join between the two halves
    ctx.lineWidth = Math.max(0.6, h * 0.14);
    ctx.beginPath();
    ctx.moveTo(0, -h / 2);
    ctx.lineTo(0, h / 2);
    ctx.stroke();
    ctx.restore();
  }

  // Deterministic tilt per cell: scattered-looking, but it must not change between frames or the whole
  // board would jitter on every tick.
  function pillAngle(r, c) { return (((r * 7 + c * 13) % 5) - 2) * 0.22; }

  /* ---- the chasers --------------------------------------------------------------------
     Drawn as cocks rather than ghosts, and rotated to face their direction of travel, so you can read
     which way one is heading at a glance. Frightened they go cold blue and shrink to 3/4 size. */
  function drawChaser(x, y, dir, scale, skin, tip) {
    var ang = dir === "up" ? -Math.PI / 2 : dir === "down" ? Math.PI / 2 : dir === "left" ? Math.PI : 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(scale, scale);
    var h = 4.4;
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(-7.5, -4, 4.1, 0, Math.PI * 2); ctx.fill();   // balls
    ctx.beginPath(); ctx.arc(-7.5, 4, 4.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();                                                        // shaft
    ctx.moveTo(-7.5, -h);
    ctx.lineTo(3, -h);
    ctx.arc(3, 0, h, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(-7.5, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = tip;                                                    // glans
    ctx.beginPath(); ctx.arc(4.4, 0, 4.9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function render() {
    var st = state; if (!ctx || !st) return;
    var w = W * CELL, h = H * CELL, frightened = st.powerTimer > 0;
    ctx.fillStyle = "#0a0016"; ctx.fillRect(0, 0, w, h);
    for (var r = 0; r < H; r++) {
      for (var c = 0; c < W; c++) {
        if (isWall(r, c)) { ctx.fillStyle = "#3a1a5a"; ctx.fillRect(c * CELL + 2, r * CELL + 2, CELL - 4, CELL - 4); }
      }
    }
    // Ordinary pills: small magenta/white capsules.
    for (var k in st.pills) {
      if (!st.pills[k]) continue;
      var a = k.split(","), pr = +a[0], pc = +a[1];
      drawPill(pc * CELL + CELL / 2, pr * CELL + CELL / 2, 11, 5.5, pillAngle(pr, pc), "#ff4fb0", "#fff0fa", 0);
    }
    // Power pills: bigger, gold-and-magenta, and glowing so they read as the good ones from across the maze.
    POWER_CELLS.forEach(function (p) {
      if (!st.powers[keyOf(p[0], p[1])]) return;
      drawPill(p[1] * CELL + CELL / 2, p[0] * CELL + CELL / 2, 18, 9, pillAngle(p[0], p[1]), "#ffd24d", "#ff3fae", 12);
    });
    // Bonus pill: a big glowing capsule, colour-coded by kind, sitting flat with a letter so it stands out
    // from the tilted field of ordinary pills.
    if (st.bonus) {
      var spec = BONUS_SPEC[st.bonus.kind] || BONUS_SPEC.gamble;
      var bx = st.bonus.c * CELL + CELL / 2, by = st.bonus.r * CELL + CELL / 2;
      drawPill(bx, by, 21, 10.5, 0, spec.a, spec.b, 14);
      ctx.fillStyle = "#1a0012"; ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(spec.label, bx, by);
    }
    circle(st.player.c * CELL + CELL / 2, st.player.r * CELL + CELL / 2, CELL / 2 - 3, "#ffe14d");
    for (var i = 0; i < st.ghosts.length; i++) {
      var g = st.ghosts[i];
      var gd = g.dir || "up";
      if (frightened) {
        drawChaser(g.c * CELL + CELL / 2, g.r * CELL + CELL / 2, gd, 0.75, "#5b7fff", "#93aaff");
      } else {
        drawChaser(g.c * CELL + CELL / 2, g.r * CELL + CELL / 2, gd,
          1, GHOST_SKINS[i % GHOST_SKINS.length], GHOST_TIPS[i % GHOST_TIPS.length]);
      }
    }
    if (hudEl) {
      var fx = [];
      if (frightened) fx.push(st.megaTimer > 0 ? "MEGA ⚡" : "POWER ⚡");
      if (st.bimboTimer > 0) fx.push("BIMBO");
      if (st.speedTimer > 0) fx.push("FAST");
      if (st.shield) fx.push("SHIELD");
      if (st.reverseTimer > 0) fx.push("SCRAMBLED");
      if (st.frenzyTimer > 0) fx.push("SWARM!");
      hudEl.textContent = "Score " + st.score + "   ·   Lives " + st.lives +
        (fx.length ? "   ·   " + fx.join(" · ") : "") + (st.bonus ? "   ·   pill on the board!" : "");
    }
  }

  function finish(st) {
    if (timer) { clearInterval(timer); timer = null; }
    render();
    setVar("$bp_pm_score", st.score);
    setVar("$bp_pm_win", !!st.victory);
    var btn = document.getElementById("bp-pillman-end-btn");
    if (btn) btn.style.display = "";
  }

  function bindKeys() {
    keyHandler = function (ev) {
      var m = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
      var dir = m[ev.key];
      if (dir) { ev.preventDefault(); input(dir); }
    };
    document.addEventListener("keydown", keyHandler, true);
  }

  function input(dir) {
    if (!state || state.over || !DIRS[dir]) return;
    if (state.reverseTimer > 0) { dir = opp(dir) || dir; }   // a bad gamble scrambles the controls
    state.player.nextDir = dir;
  }

  function cleanup() {
    if (timer) { clearInterval(timer); timer = null; }
    if (keyHandler) { document.removeEventListener("keydown", keyHandler, true); keyHandler = null; }
    state = null; canvas = null; ctx = null; hudEl = null;
  }

  function mount() {
    cleanup();                                            // clear any prior instance
    canvas = document.getElementById("bp-pillman-canvas");
    hudEl = document.getElementById("bp-pillman-hud");
    if (!canvas || !canvas.getContext) return;
    canvas.width = W * CELL; canvas.height = H * CELL;
    ctx = canvas.getContext("2d");
    state = newGame();
    bindKeys();
    render();
    timer = setInterval(tick, TICK_MS);
  }

  // Harlowe finishes rendering the passage AFTER an inline (js:) macro in its body has run, and it
  // replaces the freshly-rendered nodes when it does. Mounting synchronously therefore binds a canvas
  // that is about to be discarded: the game then draws into a detached node, and tick()'s
  // isConnected guard (correctly) self-destructs on the very first frame. The player sees the HUD, the
  // buttons, and a blank 300x150 canvas, with no error anywhere. Deferring by one task means we bind
  // the node that actually survives. Verified in-engine: synchronous mount binds a node that is gone a
  // moment later, deferred mount lands on the live one and paints.
  function mountDeferred() { window.setTimeout(mount, 0); }

  window.BPPillMan = { mount: mountDeferred, input: input, cleanup: cleanup };
})();
