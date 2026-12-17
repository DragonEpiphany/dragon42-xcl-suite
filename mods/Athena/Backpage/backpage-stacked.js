/* ═══════════════════════ STACKED — Backpage arcade block-stacker ═══════════════════════
   A mod-owned fork of the base Tit-tris variant (src/scripts/50-minigames/block-stacking/titris.js),
   so the arcade cabinet can diverge from the warehouse minigame without touching base files. It still
   rides the shared window.GE.BlockStacking engine, so only the variant layer is duplicated.

   WHAT WE CHANGED FROM THE BASE VARIANT:
   1. Neon palette. The base is literally cardboard (Chocolate/Peru/Burlywood/Tan) because it's themed as
      stacking boxes in a warehouse. Ours is Summer City neon to match The Love Machine.
   2. No golden objective blocks. createInitialStack() is a no-op, AND isVictory() had to become
      score-only: the base returns "blocks" when no gold remains on the board, so an empty board would
      otherwise instant-win on frame one.
   3. No Eddie/Javier blocks. tickEJSpawner() is disabled: they're warehouse coworkers, and their spawn
      weights fall back to 1/1 when you have no relationship, so they'd turn up in a downtown arcade.
   4. Renamed globals + the Harlowe macro. Registering "titrismessage" twice would collide with base. */
(function () {
  "use strict";

  window.GE = window.GE || {};

  let activeCleanup = null;
  let messageDisplay = null;

  /* Deferred like every other Backpage registration. Unguarded, this THROWS when the mod's JS runs
     before Harlowe is on window, which is what 0.25.1 changed. See __bpWhenHarlowe in backpage.js;
     the fallback keeps this file standalone if backpage.js ever fails to load. */
  var __reg = function () {
  Harlowe.macro("bpstackedmessage", function (message) {
    if (typeof message !== "string") {
      throw new Error('The "bpstackedmessage" macro expects a string message.');
    }
    if (!messageDisplay?.display) {
      return "(stop:)";
    }
    messageDisplay.display(message);
  });
  };
  if (window.__bpWhenHarlowe) { window.__bpWhenHarlowe(__reg); }
  else if (window.Harlowe && typeof window.Harlowe.macro === "function") { __reg(); }

  function cleanupTitris() {
    if (typeof activeCleanup === "function") {
      activeCleanup();
      activeCleanup = null;
    }
  }

  function mount() {
    cleanupTitris();
    const root = document.getElementById("board-stacking-container");
    if (!root || !window.GE.BlockStacking) return;

    const blockStacking = window.GE.BlockStacking;
    let pauseController = null;
    const lifecycle = blockStacking.createLifecycle(root, {
      onCleanup() {
        pauseController?.dispose?.();
        messageDisplay = null;
        if (window.BPStackedCleanup === cleanupTitris) {
          activeCleanup = null;
        }
      },
    });
    pauseController = blockStacking.createPauseController({ lifecycle });
    activeCleanup = lifecycle.cleanup;

    const setTimeout = pauseController.setTimeout;
    const clearTimeout = pauseController.clearTimeout;
    const setInterval = pauseController.setInterval;
    const clearInterval = pauseController.clearInterval;
    const requestAnimationFrame = lifecycle.requestAnimationFrame;
    const cancelAnimationFrame = lifecycle.cancelAnimationFrame;
    const listen = lifecycle.listen;

    // tutorial cleanup
    if (window.GE && typeof window.GE.keyDownHandler === "function") {
      document.removeEventListener("keydown", window.GE.keyDownHandler);
    }

    const elements = blockStacking.getSharedElements(root);
    const canvas = elements.canvas;
    const context = canvas.getContext("2d");
    const scoreElement = elements.score;
    const timeElement = elements.time;
    const toastsElement = document.getElementById("warehouse-titris-toasts");
    const nextPiecesContainer = elements.nextPieces;
    let svgButtonElements = null;

    function setEndButtonVisible(isVisible) {
      if (elements.controls.container) {
        elements.controls.container.style.display = isVisible ? "none" : "";
      }
      if (elements.endButton) {
        elements.endButton.style.display = isVisible ? "" : "none";
      }
    }

    const keyToSvgButtonMap = {
      "ArrowLeft": "left",
      "a": "left",
      "A": "left",
      "ArrowRight": "right",
      "d": "right",
      "D": "right",
      "ArrowDown": "down",
      "s": "down",
      "S": "down",
      "ArrowUp": "up",
      "w": "up",
      "W": "up",
      " ": "space",
    };

    const upRotate = Harlowe.variable("$up_rotate");

    const svgButtonToActionMap = {
      left: "left",
      right: "right",
      down: "down",
      up: upRotate ? "rotate" : "drop",
      space: upRotate ? "drop" : "rotate",
    };

    const buttonTimeouts = {
      left: null,
      right: null,
      down: null,
      up: null,
      space: null,
    };

    const ROWS = 20;
    const COLS = 10;

    // Offscreen buffer: render the static board only when it changes (huge perf win on mobile)
    const boardBuffer = document.createElement("canvas");
    const boardBufferCtx = boardBuffer.getContext("2d");
    let boardDirty = true; // set true any time `board` contents change

    // === DPR / retina scaling (crisp blocks) ===
    let DPR = Math.max(1, window.devicePixelRatio || 1);
    let canvasCssWidth = 0;
    let canvasCssHeight = 0;
    let BLOCK_SIZE = 0;
    const canvasScaler = blockStacking.createCanvasScaler({
      canvas,
      rows: ROWS,
      cols: COLS,
      contexts: [context],
      buffers: [{ canvas: boardBuffer, context: boardBufferCtx }],
    });

    function resizeTitrisCanvases() {
      canvasScaler.resize();
      DPR = canvasScaler.dpr;
      canvasCssWidth = canvasScaler.cssWidth;
      canvasCssHeight = canvasScaler.cssHeight;
      BLOCK_SIZE = canvasScaler.blockSize;
      boardDirty = true;
    }

    const resizeController = blockStacking.createCanvasResizeController({
      lifecycle,
      canvas,
      scaler: canvasScaler,
      resize: resizeTitrisCanvases,
    });

    const EMPTY = "rgba(0, 0, 0, 0.35)"; // dark cabinet screen
    const BORDER_COLOR = "#2a0a3a"; // deep violet edging
    const INITIAL_STACK_COLOR = "#FFD700"; // retained only so the gold code paths stay inert, never placed

    // Eddie/Javier special blocks (disabled in this variant, see tickEJSpawner)
    const E_BLOCK = "__E_BLOCK__";
    const J_BLOCK = "__J_BLOCK__";
    const E_BLOCK_COLOR = "#8b3a3a";
    const J_BLOCK_COLOR = "#2f7f5b";

    const SHAPES = blockStacking.SHAPES;
    // Summer City neon: magenta / violet / teal, the same palette the arcade exterior is lit with.
    const COLORS = [
      "#ff3fae", // hot magenta
      "#c86bff", // violet
      "#4dd2ff", // teal
      "#ff6b9d", // pink
      "#9d7bff", // indigo
      "#5ee7c7", // aqua
      "#ffb3e6", // pale pink
    ];

    let board = Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
    const pieceQueue = blockStacking.createPieceQueue({
      shapes: SHAPES,
      colors: COLORS,
      cols: COLS,
    });
    const boardOps = blockStacking.createBoardOps({
      rows: ROWS,
      cols: COLS,
      empty: EMPTY,
      getBoard: () => board,
    });
    const previewRenderer = blockStacking.createPreviewRenderer({
      container: nextPiecesContainer,
      drawCell(ctx, cell) {
        drawBeveledRectPx(ctx, cell.x, cell.y, cell.size, cell.color);
      },
    });
    let currentPiece = null;
    let score = 0;
    let gameTime = Harlowe.variable("$gameTime");
    const speedUpdateInterval = 10; // Update speed every 10 seconds
    let timeInterval;
    let initialBlocksCount = 0;
    let clearedInitialBlocks = 0;

    // Juice + feedback state
    let lineClearEffect = null; // { rows: number[], start: number, duration: number }
    let impactFlashUntil = 0;
    let comboCount = 0;

    // E/J special block state
    let ejSpeedMultiplier = 1;
    let lastEJSpeedMultiplier = 1;
    let ejSpawnCooldown = 0; // seconds until next spawn check allowed

    // Throttle E/J relationship reactions so big cascades don't spam/multiply effects
    // (uses ejTurnCounter, which increments once per piece lock)
    let ejLastShowOffTurn = -1;
    let ejLastTetrisRespectTurn = -1;

    // Show-off & relationship tracking
    let ejTurnCounter = 0; // increments each piece lock
    let eddieSpawnTurn = -1; // turn when Eddie spawned (-1 = not present)
    let javierSpawnTurn = -1; // turn when Javier spawned (-1 = not present)
    let turnsSinceLineClearWithEJ = 0; // turns without clearing while E or J present
    let eddiePresent = false;
    let javierPresent = false;

    // Messages for Eddie (sleazy/demeaning)
    const EDDIE_MESSAGES = {
      showOff: [
        "Damn, showing off for me? 😏",
        "Ooh, sugar tits got moves!",
        "That's my girl! Work it!",
        "Hell yeah, shake those blocks!",
        "Fuck yeah, bounce those titties for daddy!",
        "Now THAT'S what those fat udders are good for!",
        "Making me hard just watching you bend over...",
        "Keep moving like that and I'll have to bend you over these boxes later.",
      ],
      respectUp: [
        "Alright, you got skills. Still got better tits though.",
        "Not bad for an office girl.",
        "Okay okay, I see you!",
        "Damn, maybe you're good for more than just draining balls.",
        "Color me impressed, sugar tits. Now show me what else you can do.",
        "Shit, you actually got a brain in there? Could've fooled me with those cock-sucking lips.",
      ],
      respectDown: [
        "Getting lazy, sugar tits?",
        "Come on, thought you were better than this.",
        "Slacking off? Typical.",
        "Maybe you'd work faster on your knees under my desk.",
        "This is pathetic. Should've just had you blowing me instead.",
        "Worthless. At least your tits are good for something.",
        "Christ, even a braindead bimbo could do better than this.",
        "Maybe I should put that mouth to better use since your hands are fucking useless.",
      ],
      jealous: [
        "Oh, so it's like that huh?",
        "Showing off for HIM? Really?",
        "Whatever, I see how it is.",
        "Bending over for Javier now? Fucking slut.",
        "Oh, so HE gets the titty show? That's cold, sweetheart.",
        "Fine, go be his little cock sleeve. See if I care.",
        "Remember who makes you scream louder, doll.",
        "Javier can't fuck you like I can and you know it.",
      ],
      earlyDismiss: [
        "Running me off already? Cold.",
        "Fine fine, I'll go. Damn.",
        "Can't handle me, huh?",
        "Brushing me off? After everything I've done for those fat tits?",
        "Whatever. Your loss, sugar tits. My balls are gonna be SO full later.",
        "Playing hard to get? We both know you'll be begging for it later.",
        "Kicking me out already? And here I thought you liked having something to look at.",
        "Fine, be that way. But you're gonna miss this dick.",
      ],
      bothShowOff: [
        "Now THAT'S what I'm talking about!",
        "Double trouble! I like it!",
        "Holy shit, putting on a show for BOTH of us? Greedy slut!",
        "Fuck yeah, give us BOTH something to jerk off to later!",
      ],
    };

    // Messages for Javier (breathlessly respectful)
    const JAVIER_MESSAGES = {
      showOff: [
        "That was... amazing, señorita! 🌹",
        "Incredible work! So graceful!",
        "You're a natural! Beautiful!",
        "Wow... just wow!",
        "Dios mío... the way you move...",
        "I could watch you work all day, hermosa...",
        "Such elegance! My heart is racing!",
        "You make even warehouse work look like art, señorita!",
      ],
      respectUp: [
        "Such skill! I'm honored to witness this!",
        "You're incredible! Truly!",
        "I knew you could do it!",
        "You prove Eddie wrong every time!",
        "I always knew there was more to you than... um, nevermind.",
        "Impressive! You're so much more than just a pretty face!",
      ],
      respectDown: [
        "I believe in you... please don't give up...",
        "You can do this, I know it...",
        "Stay strong, señorita...",
        "Don't listen to Eddie, you're better than this...",
        "I know you can focus... I have faith in you...",
        "Please, señorita... prove them wrong...",
        "Don't let the pressure get to you...",
        "I... I still believe in you. Even now.",
      ],
      jealous: [
        "I... I see how it is...",
        "Of course, Eddie gets the attention...",
        "That's... that's fine, really.",
        "No no, it's okay... Eddie deserves it too, I suppose...",
        "I understand... he is more... forward with his feelings...",
        "Perhaps I should be more... assertive? Like Eddie?",
        "I'm not jealous! I'm just... disappointed. In myself.",
        "You prefer him? I... I can change...",
      ],
      earlyDismiss: [
        "Oh, you needed my spot? Of course! No problem!",
        "Happy to help! Sorry for being in the way!",
        "I'll just... go. Thank you for having me!",
        "Was I... was I bothering you? Lo siento!",
        "I didn't mean to be a nuisance! Please forgive me!",
        "Of course, of course! Your work is more important!",
        "I should have known I was in the way...",
        "My apologies for lingering, señorita!",
      ],
      bothShowOff: [
        "We are both blessed! What a moment!",
        "Together we witness greatness!",
        "Eddie, are you seeing this? She's amazing!",
        "A show for both of us? We are truly fortunate!",
      ],
    };

    function randomMessage(msgArray) {
      return msgArray[Math.floor(Math.random() * msgArray.length)];
    }

    function changeRelationship(npcKey, stat, amount) {
      try {
        const relationships = Harlowe.variable("$relationships");
        if (!relationships) return;

        const npc = relationships.get
          ? relationships.get(npcKey)
          : relationships[npcKey];
        if (!npc) return;

        const currentVal = npc.get ? npc.get(stat) : npc[stat];
        const newVal =
          (typeof currentVal === "number" ? currentVal : 0) + amount;

        if (npc.set) {
          npc.set(stat, newVal);
        } else {
          npc[stat] = newVal;
        }

        log(
          `[Relationship] ${npcKey}'s ${stat}: ${currentVal} -> ${newVal} (${amount >= 0 ? "+" : ""}${amount})`,
        );
      } catch (e) {
        console.warn("changeRelationship error:", e);
      }
    }

    function getRelationshipEmoji(stat, positive) {
      if (stat === "attraction") return positive ? "💘" : "💔";
      if (stat === "friendship") return positive ? "🔗" : "💔";
      if (stat === "respect") return positive ? "🌟" : "💔";
      return "📊";
    }

    let currentSpeed;
    const initialSpeed = Harlowe.variable("$initialSpeed");
    const finalSpeed = Harlowe.variable("$finalSpeed");
    const totalGameTime = gameTime;

    function calculateCurrentSpeed() {
      const elapsedTime = totalGameTime - gameTime;
      const speedDifference = initialSpeed - finalSpeed;
      const speedDecrease = (speedDifference * elapsedTime) / totalGameTime;
      return initialSpeed - speedDecrease;
    }

    function updateGameSpeed() {
      currentSpeed = calculateCurrentSpeed();
      log(`Game speed updated to ${currentSpeed.toFixed(2)}ms`);
    }

    // ---- Eddie/Javier special blocks (E/J) ----
    function getRelationshipStat(npcKey, statKey) {
      try {
        const rel = Harlowe.variable("$relationships");
        if (!rel) return 0;

        const npc =
          rel[npcKey] ?? rel.get?.(npcKey) ?? rel[npcKey.toString()] ?? null;

        if (!npc) return 0;

        const v =
          npc[statKey] ?? npc.get?.(statKey) ?? npc[statKey.toString()] ?? 0;

        const n = Number(v);
        return Number.isFinite(n) ? n : 0;
      } catch (e) {
        return 0;
      }
    }

    // Eddie leaving messages (sexual/crude)
    const EDDIE_LEAVE_MESSAGES = [
      "Eddie left. Finally some peace...",
      "Eddie: 'Fine, I'll go jerk off instead.'",
      "Eddie: 'Call me when you're ready to fuck.'",
      "Eddie wandered off to bother someone else.",
      "Eddie: 'Your loss, sugar tits!'",
      "Eddie: 'I'll be thinking about those titties.'",
      "Eddie left. Your tits are safe... for now.",
      "Eddie: 'Don't miss me too much, bimbo.'",
    ];

    // Javier leaving messages (polite/flustered)
    const JAVIER_LEAVE_MESSAGES = [
      "Javier left. Back to work!",
      "Javier: 'I'll leave you to it, señorita!'",
      "Javier: 'Good luck! You've got this!'",
      "Javier politely excused himself.",
      "Javier: 'Call if you need help!'",
      "Javier: 'I believe in you!'",
      "Javier stepped away respectfully.",
      "Javier: 'You're doing amazing!'",
    ];

    function recomputeEJSpeedMultiplier() {
      let hasE = false;
      let hasJ = false;

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = board[r][c];
          if (cell === E_BLOCK) hasE = true;
          if (cell === J_BLOCK) hasJ = true;
          if (hasE && hasJ) break;
        }
        if (hasE && hasJ) break;
      }

      // Track presence changes for early dismissal
      const wasEddiePresent = eddiePresent;
      const wasJavierPresent = javierPresent;
      eddiePresent = hasE;
      javierPresent = hasJ;

      // Check for early dismissal (cleared within 5 turns of spawn)
      if (wasEddiePresent && !hasE && eddieSpawnTurn >= 0) {
        const turnsPresent = ejTurnCounter - eddieSpawnTurn;
        if (turnsPresent <= 5) {
          showToast(randomMessage(EDDIE_MESSAGES.earlyDismiss), "bad", 2200);
          showToast("💔 Eddie friendship -1 (dismissed early)", "bad", 2000);
          changeRelationship("eddie", "friendship", -1);
        }
        eddieSpawnTurn = -1;
      }
      if (wasJavierPresent && !hasJ && javierSpawnTurn >= 0) {
        const turnsPresent = ejTurnCounter - javierSpawnTurn;
        if (turnsPresent <= 5) {
          showToast(
            randomMessage(JAVIER_MESSAGES.earlyDismiss),
            "neutral",
            2200,
          );
          showToast("💔 Javier friendship -1 (dismissed early)", "bad", 2000);
          changeRelationship("javier", "friendship", -1);
        }
        javierSpawnTurn = -1;
      }

      // E: 40% faster (interval * 0.6). J: 20% slower (interval * 1.2).
      // If both are present, net = 20% faster (interval * 0.8) for stability.
      if (hasE && hasJ) ejSpeedMultiplier = 0.8;
      else if (hasE) ejSpeedMultiplier = 0.6;
      else if (hasJ) ejSpeedMultiplier = 1.2;
      else ejSpeedMultiplier = 1.0;

      if (ejSpeedMultiplier !== lastEJSpeedMultiplier) {
        if (ejSpeedMultiplier === 1.0) {
          // Someone just left - show appropriate message
          if (wasEddiePresent && !hasE) {
            const msg =
              EDDIE_LEAVE_MESSAGES[
                Math.floor(Math.random() * EDDIE_LEAVE_MESSAGES.length)
              ];
            showToast(msg, "neutral", 1600);
          } else if (wasJavierPresent && !hasJ) {
            const msg =
              JAVIER_LEAVE_MESSAGES[
                Math.floor(Math.random() * JAVIER_LEAVE_MESSAGES.length)
              ];
            showToast(msg, "neutral", 1600);
          } else {
            showToast("He left.", "neutral", 1600);
          }
          window.playSoundEffect("ejclear", "aud/se/titris/ej_clear.mp3");
        }
        lastEJSpeedMultiplier = ejSpeedMultiplier;
      }
    }

    function getEffectiveFallSpeedMs() {
      return currentSpeed * ejSpeedMultiplier;
    }

    function isCellInCurrentPiece(r, c) {
      if (!currentPiece || !currentPiece.shape) return false;
      for (let pr = 0; pr < currentPiece.shape.length; pr++) {
        for (let pc = 0; pc < currentPiece.shape[pr].length; pc++) {
          if (!currentPiece.shape[pr][pc]) continue;
          if (currentPiece.row + pr === r && currentPiece.col + pc === c)
            return true;
        }
      }
      return false;
    }

    // Eddie spawn messages (sexual/demeaning)
    const EDDIE_SPAWN_MESSAGES = [
      "Eddie's ogling you: speed +40%!",
      "Eddie: 'Nice tits, sugar!' Speed +40%",
      "Eddie's staring at your ass. Speed +40%!",
      "Eddie: 'Bend over more!' Speed +40%",
      "Eddie's drooling over you. Speed +40%!",
      "Eddie: 'Those shorts are riding up nice...' Speed +40%",
      "Eddie: 'Work it, bimbo!' Speed +40%",
      "Eddie: 'Shake those titties!' Speed +40%",
    ];

    // Javier spawn messages (respectful/flustered)
    const JAVIER_SPAWN_MESSAGES = [
      "Javier's helping you: speed -20%!",
      "Javier: 'Let me help, señorita!' Speed -20%",
      "Javier: 'I've got your back!' Speed -20%",
      "Javier: 'We can do this together!' Speed -20%",
      "Javier offers assistance. Speed -20%!",
      "Javier: 'Don't worry, I'm here!' Speed -20%",
      "Javier: 'Focus, I'll cover you!' Speed -20%",
      "Javier: 'You're doing great!' Speed -20%",
    ];

    function spawnEJBlock(cellType) {
      // Limit to one of each type on the board at any time
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (board[r][c] === cellType) return false;
        }
      }

      let candidates = [];
      for (let r = 3; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (board[r][c] !== EMPTY) continue;
          if (isCellInCurrentPiece(r, c)) continue;

          const supported = r === ROWS - 1 || board[r + 1][c] !== EMPTY;
          if (supported) candidates.push([r, c]);
        }
      }

      if (candidates.length === 0) return false;

      // Score candidates - higher score = more unhelpful/annoying position
      let scoredCandidates = candidates.map(([r, c]) => {
        let score = 1;

        // Count filled cells in this row
        let filledInRow = board[r].filter((cell) => cell !== EMPTY).length;

        // NEVER help complete lines - heavily penalize nearly-complete rows
        if (filledInRow >= 9) {
          score = 0; // Would complete the line - absolutely avoid
        } else if (filledInRow >= 7) {
          score = 0.02; // Very unlikely
        } else if (filledInRow >= 5) {
          score = 0.1; // Low chance
        } else {
          // Prefer emptier rows (much harder to clear)
          score = Math.pow(10 - filledInRow, 2); // Quadratic preference for empty rows
        }

        // Bonus for positions that create holes (empty space below in column)
        for (let checkR = r + 1; checkR < ROWS; checkR++) {
          if (board[checkR][c] === EMPTY) {
            score *= 1.4; // Creating overhangs is annoying
            break;
          }
        }

        // Prefer edges and corners (harder to work around)
        if (c === 0 || c === COLS - 1) {
          score *= 1.5;
        }

        // Prefer isolated positions surrounded by empty cells (creates gaps)
        let adjacentFilled = 0;
        if (c > 0 && board[r][c - 1] !== EMPTY) adjacentFilled++;
        if (c < COLS - 1 && board[r][c + 1] !== EMPTY) adjacentFilled++;
        if (adjacentFilled === 0) {
          score *= 1.6; // Isolated block = harder to clear
        }

        return { pos: [r, c], score };
      });

      // Filter out zero-score candidates (would complete lines)
      let viableCandidates = scoredCandidates.filter((c) => c.score > 0);
      if (viableCandidates.length === 0) {
        return false; // Don't spawn if all positions would complete lines
      }

      // Weighted random selection favoring high scores
      const totalScore = viableCandidates.reduce((sum, c) => sum + c.score, 0);
      let rand = Math.random() * totalScore;

      let chosen = viableCandidates[0].pos;
      for (const candidate of viableCandidates) {
        rand -= candidate.score;
        if (rand <= 0) {
          chosen = candidate.pos;
          break;
        }
      }

      const [rr, cc] = chosen;
      board[rr][cc] = cellType;
      boardDirty = true;

      recomputeEJSpeedMultiplier();

      if (cellType === E_BLOCK) {
        const msg =
          EDDIE_SPAWN_MESSAGES[
            Math.floor(Math.random() * EDDIE_SPAWN_MESSAGES.length)
          ];
        showToast(msg, "bad", 2400);
        window.playSoundEffect("ejspawnE", "aud/se/titris/ej_spawn_e.mp3");
        addImpactFlash(70);
        eddieSpawnTurn = ejTurnCounter;
      } else {
        const msg =
          JAVIER_SPAWN_MESSAGES[
            Math.floor(Math.random() * JAVIER_SPAWN_MESSAGES.length)
          ];
        showToast(msg, "good", 2400);
        window.playSoundEffect("ejspawnJ", "aud/se/titris/ej_spawn_j.mp3");
        addImpactFlash(50);
        javierSpawnTurn = ejTurnCounter;
      }

      addScreenShake(1.3, 110);
      return true;
    }

    function tickEJSpawner() {
      // Disabled: Eddie and Javier are warehouse coworkers and have no business in a downtown arcade.
      // (Their spawn weights fall back to 1/1 with no relationship, so they'd appear regardless.)
      return;
      /* eslint-disable no-unreachable */
      if (!gameStarted) return;

      if (ejSpawnCooldown > 0) {
        ejSpawnCooldown--;
        return;
      }

      const eddieAttraction = Math.max(
        0,
        getRelationshipStat("eddie", "attraction"),
      );
      const javierFriendship = Math.max(
        0,
        getRelationshipStat("javier", "friendship"),
      );

      // Spawn chance per second scales with (attraction + friendship), capped to stay fair.
      const total = eddieAttraction + javierFriendship;
      const spawnChance = clampNumber(0.015 + (total / 60) * 0.06, 0.015, 0.1);

      if (Math.random() > spawnChance) return;

      // Type ratio is proportional to Eddie's attraction vs Javier's friendship.
      const wE =
        eddieAttraction <= 0 && javierFriendship <= 0 ? 1 : eddieAttraction;
      const wJ =
        eddieAttraction <= 0 && javierFriendship <= 0 ? 1 : javierFriendship;
      const chooseE = Math.random() < wE / (wE + wJ);

      const spawned = spawnEJBlock(chooseE ? E_BLOCK : J_BLOCK);
      if (spawned) ejSpawnCooldown = 6; // min seconds between spawns
    }

    const INITIAL_STACK_CONFIG = {
      maxBlocks: Harlowe.variable("$maxBlocks"),
      distribution: "centered",
    };

    function log(message) {
      // Set window.BOARD_STACKING_DEBUG = true in console if you want logs
      if (!window.BOARD_STACKING_DEBUG) return;
      console.log(`[${new Date().toISOString()}] ${message}`);
    }

    // Tiny screen shake (1–2px) + impact flash (micro-juice)
    let shakeMsLeft = 0;
    let shakeStrength = 0;
    let shakeX = 0;
    let shakeY = 0;

    function addScreenShake(strength = 1.2, ms = 100) {
      shakeStrength = Math.max(shakeStrength, strength);
      shakeMsLeft = Math.max(shakeMsLeft, ms);
    }

    function addImpactFlash(ms = 60) {
      impactFlashUntil = Math.max(impactFlashUntil, performance.now() + ms);
    }

    function updateScreenShake(dtMs) {
      if (shakeMsLeft <= 0) {
        shakeX = 0;
        shakeY = 0;
        shakeStrength = 0;
        return;
      }

      shakeMsLeft = Math.max(0, shakeMsLeft - dtMs);

      const t = shakeMsLeft / 120;
      const mag = shakeStrength * (0.35 + t);

      shakeX = (Math.random() * 2 - 1) * mag;
      shakeY = (Math.random() * 2 - 1) * mag;

      if (shakeMsLeft === 0) {
        shakeX = 0;
        shakeY = 0;
        shakeStrength = 0;
      }
    }

    function clampNumber(v, min, max) {
      return Math.max(min, Math.min(max, v));
    }

    function showToast(text, kind = "neutral", durationMs = 2200) {
      if (!toastsElement) return;

      const el = document.createElement("div");
      el.className = `titris-toast ${kind}`;
      el.textContent = text;

      toastsElement.appendChild(el);
      requestAnimationFrame(() => el.classList.add("show"));

      setTimeout(() => {
        el.classList.remove("show");
        setTimeout(() => el.remove(), 180);
      }, durationMs);
    }

    // light move SFX throttling (so it doesn't machine-gun)
    let lastMoveSfxAt = 0;
    function playMoveSfx() {
      const now = performance.now();
      if (now - lastMoveSfxAt < 35) return;
      lastMoveSfxAt = now;
      window.playSoundEffect("move", "aud/se/titris/move.mp3");
    }

    function hexToRgba(hex, alpha) {
      if (
        typeof hex !== "string" ||
        hex[0] !== "#" ||
        (hex.length !== 7 && hex.length !== 4)
      ) {
        return `rgba(255,255,255,${alpha})`;
      }
      const full =
        hex.length === 4
          ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
          : hex;
      const r = parseInt(full.slice(1, 3), 16);
      const g = parseInt(full.slice(3, 5), 16);
      const b = parseInt(full.slice(5, 7), 16);
      return `rgba(${r},${g},${b},${alpha})`;
    }

    function drawBeveledRectPx(ctx, px, py, size, fillColor, label = "") {
      // Pronounced bevel for 3D cardboard box appearance
      const bevel = Math.max(4, Math.floor(size * 0.22));

      // Main fill (the "front face" of the box)
      ctx.fillStyle = fillColor;
      ctx.fillRect(px, py, size, size);

      // Top edge highlight (brightest - light from above)
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + size, py);
      ctx.lineTo(px + size - bevel, py + bevel);
      ctx.lineTo(px + bevel, py + bevel);
      ctx.closePath();
      ctx.fill();

      // Left edge highlight (medium bright)
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + bevel, py + bevel);
      ctx.lineTo(px + bevel, py + size - bevel);
      ctx.lineTo(px, py + size);
      ctx.closePath();
      ctx.fill();

      // Bottom edge shadow (darkest)
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.beginPath();
      ctx.moveTo(px, py + size);
      ctx.lineTo(px + bevel, py + size - bevel);
      ctx.lineTo(px + size - bevel, py + size - bevel);
      ctx.lineTo(px + size, py + size);
      ctx.closePath();
      ctx.fill();

      // Right edge shadow (medium dark)
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.moveTo(px + size, py);
      ctx.lineTo(px + size, py + size);
      ctx.lineTo(px + size - bevel, py + size - bevel);
      ctx.lineTo(px + size - bevel, py + bevel);
      ctx.closePath();
      ctx.fill();

      // Outer border
      ctx.strokeStyle = BORDER_COLOR;
      ctx.lineWidth = 2;
      ctx.strokeRect(px, py, size, size);

      // Inner edge lines for extra box definition
      ctx.strokeStyle = "rgba(0,0,0,0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + bevel, py + bevel);
      ctx.lineTo(px + size - bevel, py + bevel);
      ctx.lineTo(px + size - bevel, py + size - bevel);
      ctx.lineTo(px + bevel, py + size - bevel);
      ctx.closePath();
      ctx.stroke();

      // Shiny gold shimmer for initial stack blocks with animation
      if (fillColor === "#FFD700") {
        ctx.save();

        // Animated shimmer using time
        const time = performance.now() / 1000;
        const shimmerOffset =
          Math.sin(time * 2 + px * 0.05 + py * 0.03) * 0.5 + 0.5;
        const pulseIntensity = 0.3 + Math.sin(time * 3 + px * 0.02) * 0.15;

        // Base golden glow
        const glowGrad = ctx.createRadialGradient(
          px + size / 2,
          py + size / 2,
          0,
          px + size / 2,
          py + size / 2,
          size * 0.8,
        );
        glowGrad.addColorStop(0, `rgba(255,215,0,${0.4 + pulseIntensity})`);
        glowGrad.addColorStop(
          0.5,
          `rgba(255,180,0,${0.2 + pulseIntensity * 0.5})`,
        );
        glowGrad.addColorStop(1, "rgba(255,150,0,0)");
        ctx.fillStyle = glowGrad;
        ctx.fillRect(px - 2, py - 2, size + 4, size + 4);

        // Animated diagonal shimmer streak
        const streakPos = (time * 0.8 + (px + py) * 0.01) % 2;
        if (streakPos < 1) {
          const streakGrad = ctx.createLinearGradient(
            px + size * (streakPos - 0.3),
            py,
            px + size * (streakPos + 0.3),
            py + size,
          );
          streakGrad.addColorStop(0, "rgba(255,255,255,0)");
          streakGrad.addColorStop(
            0.4,
            `rgba(255,255,255,${0.6 * shimmerOffset})`,
          );
          streakGrad.addColorStop(
            0.5,
            `rgba(255,255,255,${0.9 * shimmerOffset})`,
          );
          streakGrad.addColorStop(
            0.6,
            `rgba(255,255,255,${0.6 * shimmerOffset})`,
          );
          streakGrad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = streakGrad;
          ctx.fillRect(
            px + bevel,
            py + bevel,
            size - bevel * 2,
            size - bevel * 2,
          );
        }

        // Sparkle points
        const sparkleCount = 3;
        for (let i = 0; i < sparkleCount; i++) {
          const sparkleTime = time * 2 + i * 2.1 + px * 0.1;
          const sparkleAlpha = Math.max(0, Math.sin(sparkleTime) * 0.8);
          if (sparkleAlpha > 0.1) {
            const sx =
              px +
              bevel +
              (Math.sin(i * 3.7 + px) * 0.5 + 0.5) * (size - bevel * 2);
            const sy =
              py +
              bevel +
              (Math.cos(i * 2.3 + py) * 0.5 + 0.5) * (size - bevel * 2);
            ctx.fillStyle = `rgba(255,255,255,${sparkleAlpha})`;
            ctx.beginPath();
            ctx.arc(sx, sy, 2 + sparkleAlpha * 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Golden border glow
        ctx.strokeStyle = `rgba(255,200,50,${0.5 + pulseIntensity})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 1, py + 1, size - 2, size - 2);

        ctx.restore();
      }

      if (label) {
        ctx.save();
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.font = `900 ${Math.max(10, Math.floor(size * 0.55))}px Helvetica, Arial, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, px + size / 2, py + size / 2 + size * 0.03);
        ctx.restore();
      }
    }

    function drawOutlineRectPx(ctx, px, py, size, strokeStyle) {
      ctx.save();
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 2;
      ctx.setLineDash([Math.max(3, size * 0.18), Math.max(2, size * 0.12)]);
      ctx.strokeRect(px + 1, py + 1, size - 2, size - 2);
      ctx.restore();
    }

    function drawSquare(x, y, color, ctx = context) {
      let fillColor = color;
      let label = "";

      if (color === E_BLOCK) {
        fillColor = E_BLOCK_COLOR;
        label = "E";
      } else if (color === J_BLOCK) {
        fillColor = J_BLOCK_COLOR;
        label = "J";
      }

      const px = x * BLOCK_SIZE;
      const py = y * BLOCK_SIZE;

      // Keep empty cells simple but still grid-lined (matches your original look)
      if (color === EMPTY) {
        ctx.fillStyle = fillColor;
        ctx.fillRect(px, py, BLOCK_SIZE, BLOCK_SIZE);
        ctx.strokeStyle = "rgba(74,36,36,0.45)";
        ctx.lineWidth = 2;
        ctx.strokeRect(px, py, BLOCK_SIZE, BLOCK_SIZE);
        return;
      }

      drawBeveledRectPx(ctx, px, py, BLOCK_SIZE, fillColor, label);
    }

    function rebuildBoardBuffer() {
      // Ensure buffer is in the same CSS-pixel coordinate system as the main canvas
      boardBufferCtx.setTransform(DPR, 0, 0, DPR, 0, 0);

      boardBufferCtx.clearRect(0, 0, canvasCssWidth, canvasCssHeight);
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          drawSquare(c, r, board[r][c], boardBufferCtx);
        }
      }
      boardDirty = false;
    }

    function drawBoard() {
      // Check if any gold blocks exist - if so, always redraw for animation
      let hasGold = false;
      for (let r = 0; r < ROWS && !hasGold; r++) {
        for (let c = 0; c < COLS && !hasGold; c++) {
          if (board[r][c] === INITIAL_STACK_COLOR) hasGold = true;
        }
      }

      // Force redraw if gold blocks present (for shimmer animation) or if board changed
      if (boardDirty || hasGold) rebuildBoardBuffer();

      // Draw device-pixel buffer into CSS-pixel space (stays crisp under DPR scaling)
      context.drawImage(
        boardBuffer,
        0,
        0,
        boardBuffer.width,
        boardBuffer.height,
        0,
        0,
        canvasCssWidth,
        canvasCssHeight,
      );
    }

    function drawPiece() {
      blockStacking.drawPieceCells(currentPiece, (x, y, color) => {
        drawSquare(x, y, color);
      });
    }

    function spawnNewPiece() {
      resetInputs(); // Ensure everything is reset when a new piece spawns
      currentPiece = pieceQueue.take();
      nextPieces = pieceQueue.queue;
      updateNextPiecesDisplay();

      if (isGameOver()) {
        endGame("Game Over - Board Overflowed!");
        return;
      }

      canMove = true;
      isLockingPiece = false;
      lockController.resetCounter();
      lockController.clear();
    }

    function getGhostPiecePosition() {
      return boardOps.getGhostPiece(currentPiece);
    }

    function drawGhostPiece() {
      const ghostPiece = getGhostPiecePosition();
      if (!ghostPiece) return;

      const stroke = hexToRgba(ghostPiece.color, 0.55);
      blockStacking.drawGhostCells(ghostPiece, (x, y) => {
        drawOutlineRectPx(
          context,
          x * BLOCK_SIZE,
          y * BLOCK_SIZE,
          BLOCK_SIZE,
          stroke,
        );
      });
    }

    function collision(offsetX, offsetY, piece = currentPiece) {
      return boardOps.collision(offsetX, offsetY, piece);
    }

    let nextPieces = [];

    function initializeNextPieces() {
      nextPieces = pieceQueue.refill(3);
      updateNextPiecesDisplay();
    }

    function updateNextPiecesDisplay() {
      previewRenderer.render(nextPieces);
    }

    function isGameOver() {
      return boardOps.isSpawnBlocked(4, 0);
    }

    async function applyGravity() {
      let floatingBlocks;
      do {
        const gravityResult = await blockStacking.dropFloatingGroups({
          board,
          empty: EMPTY,
          rows: ROWS,
          cols: COLS,
          isAnchorCell: (cell) => cell === INITIAL_STACK_COLOR,
          afterDrop() {
            boardDirty = true;
          },
        });
        floatingBlocks = gravityResult.cells;
        if (floatingBlocks.length > 0) {
          drawBoard();
          await new Promise((resolve) => setTimeout(resolve, 50));

          // Check for and clear full rows after each gravity application
          await removeFullRows();
        }
      } while (floatingBlocks.length > 0);

      // Final check for victory condition after all gravity and row clearing is done
      checkVictoryCondition();
    }

    async function removeFullRows() {
      let rowsToRemove = blockStacking.findFullRows(board, EMPTY);

      if (rowsToRemove.length === 0) {
        comboCount = 0;
        return 0;
      }

      // Reset the "turns since line clear" counter
      turnsSinceLineClearWithEJ = 0;

      window.playSoundEffect("clearline", "aud/se/titris/clearline.mp3");

      // === SHOW OFF MECHANIC ===
      // Check if E or J blocks are in rows ADJACENT to cleared rows
      let eddieAdjacent = false;
      let javierAdjacent = false;

      // Find all E/J block positions BEFORE we process clears
      let eddiePositions = [];
      let javierPositions = [];
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (board[r][c] === E_BLOCK) eddiePositions.push(r);
          if (board[r][c] === J_BLOCK) javierPositions.push(r);
        }
      }

      // Check adjacency (row directly above or below a cleared row)
      for (const clearedRow of rowsToRemove) {
        for (const eRow of eddiePositions) {
          if (Math.abs(eRow - clearedRow) === 1) {
            eddieAdjacent = true;
            break;
          }
        }
        for (const jRow of javierPositions) {
          if (Math.abs(jRow - clearedRow) === 1) {
            javierAdjacent = true;
            break;
          }
        }
      }

      // Calculate base score
      // Clamp to avoid undefined if something weird ever clears >4 rows at once.
      let baseScore = [40, 100, 300, 1200][
        Math.min(rowsToRemove.length, 4) - 1
      ];
      let showOffBonus = 0;
      const canEJShowOffReact = ejLastShowOffTurn !== ejTurnCounter;

      // Apply show off effects
      // Score bonus still applies every time, but relationship/toast side effects are limited
      // to once per piece-lock so cascades don't over-trigger.
      if (eddieAdjacent && javierAdjacent) {
        showOffBonus = baseScore; // Double points

        if (canEJShowOffReact) {
          ejLastShowOffTurn = ejTurnCounter;

          // Both adjacent - friendship AND attraction up for both!
          showToast(randomMessage(EDDIE_MESSAGES.bothShowOff), "good", 2400);
          setTimeout(
            () =>
              showToast(
                randomMessage(JAVIER_MESSAGES.bothShowOff),
                "good",
                2400,
              ),
            400,
          );

          showToast("💘 Eddie attraction +2 (showed off!)", "good", 2000);
          showToast("🔗 Eddie friendship +1 (both impressed!)", "good", 2000);
          changeRelationship("eddie", "attraction", 2);
          changeRelationship("eddie", "friendship", 1);

          setTimeout(() => {
            showToast("💘 Javier attraction +2 (showed off!)", "good", 2000);
            showToast(
              "🔗 Javier friendship +1 (both impressed!)",
              "good",
              2000,
            );
          }, 600);
          changeRelationship("javier", "attraction", 2);
          changeRelationship("javier", "friendship", 1);

          window.playSoundEffect("showoff", "aud/se/titris/tetris.mp3");
          addScreenShake(2.2, 140);
        }
      } else if (eddieAdjacent) {
        showOffBonus = baseScore; // Double points

        if (canEJShowOffReact) {
          ejLastShowOffTurn = ejTurnCounter;

          showToast(randomMessage(EDDIE_MESSAGES.showOff), "good", 2400);
          showToast("💘 Eddie attraction +2 (showed off!)", "good", 2000);
          showToast("⭐ 2x POINTS!", "good", 1800);
          changeRelationship("eddie", "attraction", 2);

          // If Javier is also present (but not adjacent), he's jealous
          if (javierPresent) {
            setTimeout(() => {
              showToast(randomMessage(JAVIER_MESSAGES.jealous), "bad", 2200);
              showToast("💔 Javier friendship -1 (jealous)", "bad", 2000);
            }, 800);
            changeRelationship("javier", "friendship", -1);
          }

          window.playSoundEffect("showoff", "aud/se/titris/combo.mp3");
          addScreenShake(1.8, 120);
        }
      } else if (javierAdjacent) {
        showOffBonus = baseScore; // Double points

        if (canEJShowOffReact) {
          ejLastShowOffTurn = ejTurnCounter;

          showToast(randomMessage(JAVIER_MESSAGES.showOff), "good", 2400);
          showToast("💘 Javier attraction +2 (showed off!)", "good", 2000);
          showToast("⭐ 2x POINTS!", "good", 1800);
          changeRelationship("javier", "attraction", 2);

          // If Eddie is also present (but not adjacent), he's jealous
          if (eddiePresent) {
            setTimeout(() => {
              showToast(randomMessage(EDDIE_MESSAGES.jealous), "bad", 2200);
              showToast("💔 Eddie friendship -1 (jealous)", "bad", 2000);
            }, 800);
            changeRelationship("eddie", "friendship", -1);
          }

          window.playSoundEffect("showoff", "aud/se/titris/combo.mp3");
          addScreenShake(1.8, 120);
        }
      }

      const isTetris = rowsToRemove.length >= 4;
      if (isTetris) {
        window.unlockAchievement?.("four-on-the-floor-basepack");
        window.playSoundEffect("tetris", "aud/se/titris/tetris.mp3");
        showToast("TITRIS!", "good", 2400);
        addScreenShake(2.6, 160);
        addImpactFlash(110);

        // TETRIS RESPECT BONUS (throttle so cascades don't multi-trigger in one lock)
        if (ejLastTetrisRespectTurn !== ejTurnCounter) {
          ejLastTetrisRespectTurn = ejTurnCounter;

          if (eddiePresent) {
            setTimeout(() => {
              showToast(randomMessage(EDDIE_MESSAGES.respectUp), "good", 2200);
              showToast("🌟 Eddie respect +2 (TITRIS!)", "good", 2000);
            }, 500);
            changeRelationship("eddie", "respect", 2);
          }
          if (javierPresent) {
            setTimeout(
              () => {
                showToast(
                  randomMessage(JAVIER_MESSAGES.respectUp),
                  "good",
                  2200,
                );
                showToast("🌟 Javier respect +2 (TITRIS!)", "good", 2000);
              },
              eddiePresent ? 1000 : 500,
            );
            changeRelationship("javier", "respect", 2);
          }
        }
      } else {
        const names = ["Single!", "Double!", "Triple!"];
        showToast(names[rowsToRemove.length - 1], "good", 1700);
        addScreenShake(1.4 + rowsToRemove.length * 0.35, 120);
        addImpactFlash(70);
      }

      comboCount += 1;
      if (comboCount >= 2) {
        showToast(`Combo x${comboCount}!`, "neutral", 1500);
        window.playSoundEffect("combo", "aud/se/titris/combo.mp3");
      }

      // Line-clear wipe overlay (keeps your blocky style, no "white row" mutation)
      lineClearEffect = {
        rows: [...rowsToRemove],
        start: performance.now(),
        duration: 220,
      };
      await new Promise((resolve) => setTimeout(resolve, 220));
      lineClearEffect = null;

      // Count golden blocks cleared BEFORE we mutate rows (fixes the old "count after splice" bug)
      // Count GOLD BLOCKS cleared (not just rows that contained at least one gold).
      clearedInitialBlocks += rowsToRemove.reduce((sum, r) => {
        return (
          sum +
          board[r].reduce(
            (n, cell) => n + (cell === INITIAL_STACK_COLOR ? 1 : 0),
            0,
          )
        );
      }, 0);

      // Remove rows safely (no index drift).
      // Rebuild board without cleared rows, then pad the top with empty rows.
      blockStacking.removeRows(board, rowsToRemove, EMPTY);

      // Apply score with show-off bonus
      score += baseScore + showOffBonus;
      updateScore();

      boardDirty = true;
      recomputeEJSpeedMultiplier();
      drawBoard();

      await new Promise((resolve) => setTimeout(resolve, 60));

      return rowsToRemove.length;
    }

    async function flashAndExplodeRows(rows) {
      const flashDuration = 100;
      const explosionDuration = 300;

      // Flash white
      for (let r of rows) {
        for (let c = 0; c < COLS; c++) {
          board[r][c] = "white";
        }
      }
      drawBoard();
      await new Promise((resolve) => setTimeout(resolve, flashDuration));

      // Explode effect
      let explosionProgress = 0;
      const explosionInterval = setInterval(() => {
        explosionProgress += 0.1;
        for (let r of rows) {
          for (let c = 0; c < COLS; c++) {
            const distance = Math.abs(c - COLS / 2) / (COLS / 2);
            if (Math.random() < explosionProgress * (1 - distance)) {
              board[r][c] = EMPTY;
            }
          }
        }
        drawBoard();
        if (explosionProgress >= 1) {
          clearInterval(explosionInterval);
        }
      }, explosionDuration / 10);

      await new Promise((resolve) => setTimeout(resolve, explosionDuration));
    }

    function updateTime() {
      gameTime--;
      timeElement.innerHTML = `Time: ${gameTime}`;
      tickEJSpawner();

      // Update game speed every 10 seconds
      if (gameTime % speedUpdateInterval === 0) {
        updateGameSpeed();
      }

      if (gameTime <= 0) {
        if (isResolvingLock) {
          timeExpiredPending = true;
          return;
        }
        log("Game over: Time's up");
        endGame("Game Over - Time's Up!");
      } else if (gameTime == Harlowe.variable("$gameTime") / 2) {
        const video = elements.backgroundVideo;
        if (!video) return;

        // Create a white overlay
        const overlay = document.createElement("div");
        overlay.style.position = "absolute";
        overlay.style.top = "0";
        overlay.style.left = "0";
        overlay.style.width = "100%";
        overlay.style.height = "100%";
        overlay.style.backgroundColor = "white";
        overlay.style.opacity = "0";
        overlay.style.transition = "opacity 0.2s ease-in-out";
        overlay.style.pointerEvents = "none";
        overlay.style.zIndex = "0"; // Ensure it's behind the game elements

        // Insert the overlay right after the video element
        video.parentNode.insertBefore(overlay, video.nextSibling);

        // Flash white
        setTimeout(() => {
          overlay.style.opacity = "1";
          setTimeout(() => {
            // Change video source
            video.src =
              window.XCLMedia?.toUrl(
                "places/office/secretary/warehouse/02 work.mp4",
              ) || "img/places/office/secretary/warehouse/02 work.mp4";
            video.load();
            video.play();

            // Fade out white flash
            setTimeout(() => {
              overlay.style.opacity = "0";
              // Remove overlay after transition
              setTimeout(() => {
                overlay.parentNode.removeChild(overlay);
              }, 200);
            }, 100);
          }, 200);
        }, 0);
      }
    }

    function createInitialStack() {
      // STACKED has no golden objective blocks: you start on a clean board and play for score.
      initialBlocksCount = 0;
      return;
      /* eslint-disable no-unreachable */
      const { maxBlocks } = INITIAL_STACK_CONFIG;
      let blocksPlaced = 0;

      // --- Helper utils ---
      function shuffle(arr) {
        return arr.sort(() => Math.random() - 0.5);
      }
      function keyOf(p) {
        return `${p.r},${p.c}`;
      }

      // --- Step 1: always guarantee a couple on the bottom row ---
      // Bias toward center so it's not instantly annoying.
      const bottomCount = Math.min(
        maxBlocks,
        2 + (maxBlocks >= 4 ? (Math.random() < 0.45 ? 1 : 0) : 0),
      ); // 2–3 usually
      const bottomCols = shuffle([2, 3, 4, 5, 6, 7]).slice(0, bottomCount);
      const guaranteedBottom = bottomCols.map((c) => ({ r: ROWS - 1, c }));

      // --- Step 2: softer patterns (still stacks + a little overhang) ---
      const patterns = [
        // Pattern A: Low center pile (easy-ish to start clearing)
        () => {
          const placed = [];
          const baseRow = ROWS - 1;
          const mid = 4 + (Math.random() < 0.5 ? 0 : 1); // around center
          // bottom 4–6 wide, + a couple above
          for (let c = mid - 2; c <= mid + 2; c++)
            placed.push({ r: baseRow, c });
          if (Math.random() < 0.7) placed.push({ r: baseRow - 1, c: mid });
          if (Math.random() < 0.55) placed.push({ r: baseRow - 1, c: mid - 1 });
          if (Math.random() < 0.35) placed.push({ r: baseRow - 2, c: mid }); // small stack
          return placed;
        },

        // Pattern B: Two small stacks + mild overhangs (not sky-floating)
        () => {
          const placed = [];
          const cols = shuffle([3, 6]); // centered-ish
          cols.forEach((col) => {
            const h = 2 + Math.floor(Math.random() * 2); // 2–3 tall
            for (let i = 0; i < h; i++)
              placed.push({ r: ROWS - 1 - i, c: col });

            // one mild overhang near the top of the stack (supported by gold below because gold anchors)
            if (Math.random() < 0.7) {
              const side = Math.random() < 0.5 ? -1 : 1;
              const rr = ROWS - 1 - (h - 1);
              const cc = Math.max(0, Math.min(COLS - 1, col + side));
              placed.push({ r: rr, c: cc });
            }
          });
          return placed;
        },

        // Pattern C: Shallow pyramid + one small “satellite” (rare)
        () => {
          const placed = [];
          const baseRow = ROWS - 1;

          // pyramid base 4–6 wide centered
          const left = 2 + Math.floor(Math.random() * 2); // 2–3
          const right = 7 - Math.floor(Math.random() * 2); // 6–7
          for (let c = left; c <= right; c++) placed.push({ r: baseRow, c });

          // second tier 2–4 wide
          const left2 = left + 1;
          const right2 = right - 1;
          for (let c = left2; c <= right2; c++) {
            if (Math.random() < 0.8) placed.push({ r: baseRow - 1, c });
          }

          // tiny third tier (optional)
          if (Math.random() < 0.5) {
            const mid = Math.floor((left + right) / 2);
            placed.push({ r: baseRow - 2, c: mid });
          }

          // one satellite somewhere low-mid (NOT high in the air)
          if (Math.random() < 0.35) {
            const rr = baseRow - (2 + Math.floor(Math.random() * 2)); // 2–3 rows up
            const cc = shuffle([1, 8, 0, 9, 2, 7])[0];
            placed.push({ r: rr, c: cc });
          }

          return placed;
        },

        // Pattern D: Gentle “steps” (stackable, but not a checkerboard nightmare)
        () => {
          const placed = [];
          const baseRow = ROWS - 1;
          const startC = 2 + Math.floor(Math.random() * 3); // 2–4
          const len = 4 + Math.floor(Math.random() * 2); // 4–5

          for (let i = 0; i < len; i++) {
            const c = startC + i;
            if (c < 0 || c >= COLS) continue;
            placed.push({ r: baseRow, c });
            if (Math.random() < 0.65) placed.push({ r: baseRow - 1, c }); // some stacks
            if (Math.random() < 0.25) placed.push({ r: baseRow - 2, c }); // rare taller step
          }

          // small overhang near one end (optional, low)
          if (Math.random() < 0.45) {
            const endC = startC + (Math.random() < 0.5 ? 0 : len - 1);
            const side = Math.random() < 0.5 ? -1 : 1;
            const cc = Math.max(0, Math.min(COLS - 1, endC + side));
            placed.push({ r: baseRow - 1, c: cc });
          }

          return placed;
        },
      ];

      const patternFunc = patterns[Math.floor(Math.random() * patterns.length)];
      let positions = [...guaranteedBottom, ...patternFunc()];

      // --- Step 3: de-dupe, clamp, and keep things sane ---
      // Deduplicate
      const seen = new Set();
      positions = positions.filter((p) => {
        if (p.r < 0 || p.r >= ROWS || p.c < 0 || p.c >= COLS) return false;
        const k = keyOf(p);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });

      // Shuffle and limit
      positions = shuffle(positions).slice(0, maxBlocks);

      // Ensure bottom guarantee survives slicing (re-add if needed)
      guaranteedBottom.forEach((p) => {
        if (positions.length >= maxBlocks) return;
        if (!positions.some((x) => x.r === p.r && x.c === p.c))
          positions.push(p);
      });

      // Place
      positions.forEach((pos) => {
        board[pos.r][pos.c] = INITIAL_STACK_COLOR;
        blocksPlaced++;
      });

      initialBlocksCount = blocksPlaced;
      boardDirty = true;
      log(
        `Initial stack created with ${blocksPlaced} blocks (softer patterns + bottom guarantee)`,
      );
    }

    let scoreThreshold = Harlowe.variable("$requiredScore"); // Default score threshold

    let victoryTriggered = false;

    function checkVictoryCondition() {
      const victoryCondition = isVictory();
      if (victoryCondition) {
        const message = "You Win! Score threshold reached!";
        endGame(message, true);
      }
    }

    function isVictory() {
      // SCORE ONLY. The base also wins on "no golden blocks left on the board", which with our empty
      // starting board would evaluate true on the very first frame and instantly end the game.
      return score >= scoreThreshold ? "score" : false;
    }

    function updateScore() {
      scoreElement.innerHTML = `Score: ${score} / ${scoreThreshold}`;
    }

    function endGame(message, isVictory = false) {
      if (victoryTriggered) return; // Prevent multiple end conditions

      log(`Game ended: ${message}`);
      setEndButtonVisible(true);
      clearInterval(timeInterval);

      gameStarted = false;
      frameLoop.stop();
      canMove = false;
      isResolvingLock = false;
      timeExpiredPending = false;

      if (isVictory) {
        victoryTriggered = true;
        window.playSoundEffect("victory", "aud/se/titris/allclear.mp3");

        // Check if E/J still on board - they stuck around to help you win!
        let eddieStillPresent = false;
        let javierStillPresent = false;
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (board[r][c] === E_BLOCK) eddieStillPresent = true;
            if (board[r][c] === J_BLOCK) javierStillPresent = true;
          }
        }

        if (eddieStillPresent) {
          setTimeout(() => {
            showToast("Eddie: 'Damn, you actually did it!'", "good", 2800);
            showToast(
              "🔗 Eddie friendship +2 (stayed to see you win!)",
              "good",
              2200,
            );
          }, 400);
          changeRelationship("eddie", "friendship", 2);
        }
        if (javierStillPresent) {
          setTimeout(
            () => {
              showToast(
                "Javier: 'I knew you could do it, señorita!'",
                "good",
                2800,
              );
              showToast(
                "🔗 Javier friendship +2 (stayed to see you win!)",
                "good",
                2200,
              );
            },
            eddieStillPresent ? 1200 : 400,
          );
          changeRelationship("javier", "friendship", 2);
        }
      } else if (message.includes("Time's Up")) {
        window.playSoundEffect("timesup", "aud/se/titris/timesup.mp3");
      } else {
        window.playSoundEffect("gameover", "aud/se/titris/topout.mp3");
      }
      const remainingInitialBlocks = initialBlocksCount - clearedInitialBlocks;

      Harlowe.variable("$score", score);
      Harlowe.variable("$finalHeight", getFinalHeight());
      Harlowe.variable("$timeRemaining", gameTime);
      Harlowe.variable("$isVictory", isVictory);
      Harlowe.variable("$clearedInitialBlocks", clearedInitialBlocks);
      Harlowe.variable("$remainingInitialBlocks", remainingInitialBlocks);

      const messageElement = elements.message;
      if (messageElement) {
        messageElement.textContent = message;
        messageElement.style.display = "block";
      } else {
        console.error(
          "Message element not found. Unable to display end game message.",
        );
      }
    }

    let gameStarted = false;

    function setupControls() {
      const touchControls = elements.buttons;

      svgButtonElements = Object.entries(touchControls).reduce(
        (acc, [buttonName, button]) => {
          if (button) {
            const svgButton = button.querySelector(".svg-button");
            acc[buttonName] = svgButton;
          }
          return acc;
        },
        {},
      );

      blockStacking.createInputController({
        lifecycle,
        pauseController,
        keyMap: keyToSvgButtonMap,
        actionMap: svgButtonToActionMap,
        buttonIds: elements.buttonIds,
        useDas: false,
        shouldHandle() {
          return gameStarted && canMove && !isLockingPiece;
        },
        onAction(action, source) {
          handleAction(action);
          if (source.type === "key") {
            showInputButtonState(source.buttonName, action);
          }
        },
        onRelease(action) {
          if (action === "down") handleDownEnd();
        },
      });
    }

    function startGame(threshold = Harlowe.variable("$requiredScore")) {
      gameStarted = true;
      setEndButtonVisible(false);
      resizeController.resize();
      scoreThreshold = threshold;
      board = Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
      boardDirty = true;
      createInitialStack();

      // Reset E/J tracking
      ejTurnCounter = 0;
      eddieSpawnTurn = -1;
      javierSpawnTurn = -1;
      turnsSinceLineClearWithEJ = 0;
      eddiePresent = false;
      javierPresent = false;
      isResolvingLock = false;
      timeExpiredPending = false;

      recomputeEJSpeedMultiplier();
      score = 0;
      const totalGameTime = Harlowe.variable("$gameTime");
      gameTime = totalGameTime;
      clearedInitialBlocks = 0;
      updateScore();
      updateTime();
      initializeNextPieces();
      applyGravity();

      currentSpeed = initialSpeed;
      lastMoveDownTime = 0;

      spawnNewPiece();

      timeInterval = setInterval(updateTime, 1000);

      // Start the game loop
      frameLoop.start();
    }

    function getFinalHeight() {
      return boardOps.getFinalHeight();
    }

    const LOCK_DELAY = 300;
    const MAX_LOCK_RESETS = 15; // Maximum number of lock resets
    let isLockingPiece = false;
    let isResolvingLock = false;
    let timeExpiredPending = false;
    let canMove = true;
    let lastMoveDownTime = 0;

    let isSoftDropping = false;
    const SOFT_DROP_INTERVAL = 50; // ms between each drop during soft drop
    const SOFT_DROP_THROTTLE = 20; // Minimum ms between soft drops
    const lockController = blockStacking.createLockController({
      lifecycle,
      pauseController,
      lockDelayMs: LOCK_DELAY,
      maxLockResets: MAX_LOCK_RESETS,
      collision,
      lockPiece,
      canLock: () => gameStarted && canMove && !isLockingPiece,
      restartExistingTimer: true,
      resetCounterWhenAirborne: false,
    });

    const softDropController = blockStacking.createSoftDropController({
      lifecycle,
      pauseController,
      intervalMs: SOFT_DROP_INTERVAL,
      throttleMs: SOFT_DROP_THROTTLE,
      canStart: () => gameStarted && canMove && !isLockingPiece,
      canContinue: () => gameStarted && canMove && !isLockingPiece,
      onStart() {
        isSoftDropping = true;
        window.playSoundEffect("softdrop", "aud/se/titris/softdrop.mp3");
      },
      onStep() {
        if (!collision(0, 1)) {
          currentPiece.row++;
          lockController.reset();
          updateScore();
        } else {
          lockController.syncGroundedState();
        }
      },
      onEnd() {
        isSoftDropping = false;
      },
      onClear() {
        isSoftDropping = false;
      },
      shouldStartLock: () =>
        gameStarted && canMove && !isLockingPiece && collision(0, 1),
      onStartLock: () => lockController.syncGroundedState(),
    });

    function dropPiece() {
      if (!canMove) return;
      while (!collision(0, 1)) {
        currentPiece.row++;
      }
      updateScore();
      window.playSoundEffect("harddrop", "aud/se/titris/harddrop.mp3");
      addScreenShake(2.2, 140);
      addImpactFlash(90);
      lockController.start(); // Start lock delay instead of immediate lock
    }

    function lockPiece() {
      if (isLockingPiece || !canMove) return;
      isLockingPiece = true;
      isResolvingLock = true;
      canMove = false;

      // Increment turn counter
      ejTurnCounter++;

      // Check for 10-turn respect penalty while E/J present
      if (eddiePresent || javierPresent) {
        turnsSinceLineClearWithEJ++;

        if (turnsSinceLineClearWithEJ >= 10) {
          // Randomly pick one present character to lose respect
          const presentChars = [];
          if (eddiePresent) presentChars.push("eddie");
          if (javierPresent) presentChars.push("javier");

          const unluckyChar =
            presentChars[Math.floor(Math.random() * presentChars.length)];

          if (unluckyChar === "eddie") {
            showToast(randomMessage(EDDIE_MESSAGES.respectDown), "bad", 2200);
            showToast("💔 Eddie respect -1 (10 turns, no lines)", "bad", 2000);
            changeRelationship("eddie", "respect", -1);
          } else {
            showToast(randomMessage(JAVIER_MESSAGES.respectDown), "bad", 2200);
            showToast("💔 Javier respect -1 (10 turns, no lines)", "bad", 2000);
            changeRelationship("javier", "respect", -1);
          }

          turnsSinceLineClearWithEJ = 0; // Reset counter
        }
      } else {
        turnsSinceLineClearWithEJ = 0; // Reset if neither present
      }

      for (let r = 0; r < currentPiece.shape.length; r++) {
        for (let c = 0; c < currentPiece.shape[r].length; c++) {
          if (currentPiece.shape[r][c]) {
            let newY = currentPiece.row + r;
            if (newY < 0) {
              isLockingPiece = false;
              endGame("Game Over - Board Overflowed!");
              return;
            }
            board[newY][currentPiece.col + c] = currentPiece.color;
          }
        }
      }

      boardDirty = true;
      window.playSoundEffect("drop", "aud/se/titris/drop.mp3");

      resetInputs();

      removeFullRows().then(() => {
        applyGravity().then(() => {
          checkVictoryCondition();

          if (!gameStarted) {
            isResolvingLock = false;
            return;
          }

          if (timeExpiredPending || gameTime <= 0) {
            isResolvingLock = false;
            endGame("Game Over - Time's Up!");
            return;
          }

          if (!isVictory()) {
            isLockingPiece = false;
            isResolvingLock = false;
            spawnNewPiece();
          }
        });
      });
    }

    function moveDown() {
      if (!gameStarted || !canMove) return;
      if (
        blockStacking.movePiece({
          piece: currentPiece,
          dx: 0,
          dy: 1,
          collision,
        })
      ) {
        lockController.reset();
        return;
      }
      lockController.syncGroundedState();
    }

    function handleDownStart() {
      softDropController.start();
    }

    function handleDownEnd() {
      softDropController.end();
    }

    function resetInputs() {
      softDropController.clear();
      lockController.clear();
      lockController.resetCounter();
    }

    function moveLeft() {
      if (!gameStarted || !canMove) return;
      if (
        blockStacking.movePiece({
          piece: currentPiece,
          dx: -1,
          dy: 0,
          collision,
        })
      ) {
        lockController.reset();
        playMoveSfx();
      }
    }

    function moveRight() {
      if (!gameStarted || !canMove) return;
      if (
        blockStacking.movePiece({
          piece: currentPiece,
          dx: 1,
          dy: 0,
          collision,
        })
      ) {
        lockController.reset();
        playMoveSfx();
      }
    }

    function rotate() {
      if (!gameStarted || !canMove) return;

      const rotated = blockStacking.rotateClockwise(currentPiece.shape);

      let kick = 0;

      let tempPiece = {
        ...currentPiece,
        shape: rotated,
      };

      if (collision(0, 0, tempPiece)) {
        kick = currentPiece.col > COLS / 2 ? -1 : 1;
      }

      if (!collision(kick, 0, tempPiece)) {
        currentPiece.shape = rotated;
        currentPiece.col += kick;
        lockController.reset();
        window.playSoundEffect("rotate", "aud/se/titris/rotate.mp3");
        addScreenShake(1.0, 80);
        addImpactFlash(45);
      }
    }

    const FRAME_RATE = 60;
    let lastGameOverCheck = 0;
    const GAME_OVER_CHECK_INTERVAL = 400;

    function drawLineClearOverlay(now) {
      if (!lineClearEffect) return;

      const t = (now - lineClearEffect.start) / lineClearEffect.duration;
      const p = clampNumber(t, 0, 1);

      context.save();

      const wipeW = canvasCssWidth * p;
      for (const r of lineClearEffect.rows) {
        const y = r * BLOCK_SIZE;

        context.fillStyle = `rgba(255,255,255,${0.08 + 0.18 * (1 - p)})`;
        context.fillRect(0, y, wipeW, BLOCK_SIZE);

        if (p < 0.55) {
          context.fillStyle = `rgba(255,255,255,${0.06 * (1 - p / 0.55)})`;
          context.fillRect(0, y, canvasCssWidth, BLOCK_SIZE);
        }
      }

      context.restore();

      if (p >= 1) lineClearEffect = null;
    }

    function drawImpactFlashOverlay(now) {
      if (now >= impactFlashUntil) return;
      const remaining = impactFlashUntil - now;
      const a = clampNumber(remaining / 90, 0, 1) * 0.07;

      context.save();
      context.fillStyle = `rgba(255,255,255,${a})`;
      context.fillRect(0, 0, canvasCssWidth, canvasCssHeight);
      context.restore();
    }

    const frameLoop = blockStacking.createFrameLoop({
      lifecycle,
      pauseController,
      fps: FRAME_RATE,
      shouldRun: () => gameStarted,
      tick: ({ timestamp, elapsed }) => gameLoop(timestamp, elapsed),
    });

    function gameLoop(timestamp, elapsed) {
      if (!gameStarted) return;

      // In case DPR changes mid-session (dragging between monitors)
      resizeController.checkDpr();

      updateScreenShake(elapsed);

      context.setTransform(DPR, 0, 0, DPR, 0, 0);
      context.clearRect(0, 0, canvasCssWidth, canvasCssHeight);

      context.save();
      context.translate(shakeX, shakeY);

      drawBoard();
      drawLineClearOverlay(timestamp);
      drawImpactFlashOverlay(timestamp);

      if (canMove && !isLockingPiece) {
        drawGhostPiece();
        drawPiece();

        const effectiveSpeed = getEffectiveFallSpeedMs();
        if (!isSoftDropping && timestamp - lastMoveDownTime > effectiveSpeed) {
          moveDown();
          lastMoveDownTime = timestamp;
        }

        lockController.syncGroundedState();
      }

      context.restore();

      if (timestamp - lastGameOverCheck > GAME_OVER_CHECK_INTERVAL) {
        if (isGameOver()) {
          frameLoop.stop();
          endGame("Game Over - Board Overflowed!");
          return;
        }
        lastGameOverCheck = timestamp;
      }
    }

    let lastInstantDropTime = 0;
    const INSTANT_DROP_COOLDOWN = 500; // 500ms cooldown for instant drop

    function handleAction(action) {
      if (!action) return;

      switch (action) {
        case "left":
          moveLeft();
          break;
        case "right":
          moveRight();
          break;
        case "down":
          if (!isSoftDropping) {
            handleDownStart();
          }
          break;
        case "rotate":
          rotate();
          break;
        case "drop":
          handleInstantDrop();
          break;
      }
    }

    function showInputButtonState(svgButtonName, action) {
      const button = svgButtonElements[svgButtonName];
      if (button) {
        button.className = button.className.replace("normal", "active");
        if (buttonTimeouts[action]) clearTimeout(buttonTimeouts[action]);
        buttonTimeouts[action] = setTimeout(() => {
          button.className = button.className.replace("active", "normal");
          buttonTimeouts[action] = null;
        }, 300);
      }
    }

    function handleInstantDrop() {
      if (!gameStarted || !canMove) return;
      const currentTime = Date.now();
      if (currentTime - lastInstantDropTime > INSTANT_DROP_COOLDOWN) {
        lastInstantDropTime = currentTime;
        dropPiece();
      }
    }

    function createStartButton() {
      const startButton = document.createElement("button");
      startButton.textContent = "Play";
      startButton.className = "buttonlink";
      startButton.style.position = "absolute";
      startButton.style.left = "50%";
      startButton.style.top = "50%";
      startButton.style.transform = "translate(-50%, -50%)";
      startButton.style.zIndex = "1000";

      listen(startButton, "click", () => {
        startButton.style.display = "none";
        const rightOptions = document.querySelector(
          'tw-hook[name="rightoptions"]',
        );
        if (rightOptions) {
          rightOptions.innerHTML = "";
        }
        const instructionsElement = elements.instructions;
        if (instructionsElement) {
          instructionsElement.style.opacity = "0";
          setTimeout(() => {
            instructionsElement.style.display = "none";
          }, 500);
        }
        setupControls();
        startGame();
        Harlowe.variable("$minigame_started", true);
      });

      elements.root.appendChild(startButton);
    }

    messageDisplay = blockStacking.createMessageDisplay({
      lifecycle,
      getElement: () => elements.instructions,
      shouldDisplay: () => gameStarted,
    });

    setEndButtonVisible(false);
    createStartButton();
  }

  window.BPStackedCleanup = cleanupTitris;
  // See the note in backpage-pillman.js: Harlowe replaces the passage's rendered nodes after the
  // inline (js:) mount call runs, so mounting synchronously hands the block-stacking engine a
  // #board-stacking-container that is about to be discarded, and the cabinet renders as a dead
  // playfield over the backdrop video with the score and timer stuck at their initial Twee values.
  // Deferred by one task so we bind the surviving node.
  // NOTE: this wrapper must live OUT here, not inside mount(): in there, `setTimeout` is shadowed by
  // the pause controller's own scheduler (const setTimeout = pauseController.setTimeout).
  function mountDeferred() { window.setTimeout(mount, 0); }

  window.BPStacked = { mount: mountDeferred, cleanup: cleanupTitris };
})();
