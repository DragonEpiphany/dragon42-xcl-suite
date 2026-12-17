/* Paradise Mall Expanded - "The Long Reach", the shoplifting minigame.
 *
 * A genuinely new minigame rather than a reskin of a base one, because nothing in the base
 * set models the actual act: reach, freeze, reach again. It is a self-contained module that
 * owns nothing but its own container, which is the sanctioned way to add one.
 *
 * The loop: hold to reach for the item and the concealment bar fills. The assistant's
 * attention cycles away -> tell -> looking. The TELL is your window to let go. Still reaching
 * when their eyes land on you and the attempt fails. Fill the bar before your nerve runs out.
 *
 * Difficulty comes in entirely through $pmx_game_params so Twee owns the tuning:
 *   target      concealment needed          (scales UP with item value)
 *   fill        concealment per second      (scales DOWN with item value)
 *   lookMin/Max ms between glances          (scale DOWN with item value)
 *   tell        ms of warning before a look (scales UP with skill level)
 *   look        ms they stare for
 *   nerve       ms before you lose your bottle
 *   label       what you are reaching for
 *
 * Accessibility parity with the base minigames is the modder's job once you hand-roll one, so
 * the Twee side owns the "Real Time Minigames: Disabled" path and a always-available skip; this
 * module only ever runs when the player actually wants to play it.
 *
 * Wrapped in a top-level try/catch: the loader concatenates every mod's JS into one script, so
 * an uncaught throw here would abort every file loaded after it, across other people's mods.
 */
try {
  (function () {
    if (typeof window === "undefined") return;
    var GE = (window.GE = window.GE || {});

    var LOOP = null;

    function num(value, fallback) {
      var n = Number(value);
      return isFinite(n) ? n : fallback;
    }

    function readParams() {
      var p = null;
      try {
        p = window.Harlowe && window.Harlowe.variable("$pmx_game_params");
      } catch (e) {
        p = null;
      }
      var get = function (key, fallback) {
        if (p && typeof p.get === "function" && p.has(key)) return p.get(key);
        return fallback;
      };
      return {
        target: num(get("target", 100), 100),
        fill: num(get("fill", 42), 42),
        lookMin: num(get("lookMin", 1900), 1900),
        lookMax: num(get("lookMax", 3200), 3200),
        tell: num(get("tell", 520), 520),
        look: num(get("look", 900), 900),
        nerve: num(get("nerve", 16000), 16000),
        // Concealment lost per second while NOT holding. This is what stops "nibble in tiny
        // safe bursts" from being the dominant strategy at every value: on a dear item you
        // have to commit to long holds that run right up to the tell, because pausing bleeds.
        decay: num(get("decay", 0), 0),
        label: String(get("label", "the item")),
      };
    }

    function finish(result) {
      stop();
      try {
        window.Harlowe.variable("$pmx_game_result", result);
        window.Harlowe.goto("pmx steal outcome");
      } catch (e) {
        /* If the bridge is gone the Twee side still has its skip link. */
      }
    }

    function stop() {
      if (!LOOP) return;
      try {
        if (LOOP.raf) window.cancelAnimationFrame(LOOP.raf);
      } catch (e) {}
      try {
        LOOP.detach();
      } catch (e) {}
      LOOP = null;
    }

    function mount(selector) {
      stop();

      var root =
        typeof selector === "string"
          ? document.querySelector(selector)
          : selector;
      if (!root) return;

      var P = readParams();

      root.innerHTML =
        '<div class="pmx-lr" style="max-width:540px;margin:0 auto;user-select:none;-webkit-user-select:none;touch-action:manipulation;">' +
        '<div class="pmx-lr-status" style="text-align:center;font-weight:bold;padding:.55em .4em;border-radius:6px;margin-bottom:.5em;transition:background-color .12s,color .12s;"></div>' +
        '<div style="font-size:.85em;opacity:.85;margin-bottom:.15em;">Concealing <span class="pmx-lr-label"></span></div>' +
        '<div style="background:#2a2a2a;border-radius:5px;height:20px;overflow:hidden;margin-bottom:.6em;">' +
        '<div class="pmx-lr-progress" style="height:100%;width:0%;background:linear-gradient(90deg,#e84393,#fd79a8);transition:width .07s linear;"></div>' +
        "</div>" +
        '<div style="font-size:.85em;opacity:.85;margin-bottom:.15em;">Nerve</div>' +
        '<div style="background:#2a2a2a;border-radius:5px;height:10px;overflow:hidden;margin-bottom:.7em;">' +
        '<div class="pmx-lr-nerve" style="height:100%;width:100%;background:#f6c945;"></div>' +
        "</div>" +
        '<button class="pmx-lr-hold" type="button" style="display:block;width:100%;padding:1.1em;font-size:1.05em;font-weight:bold;border-radius:8px;border:2px solid #666;background:#333;color:#eee;cursor:pointer;">HOLD TO REACH</button>' +
        '<div style="text-align:center;font-size:.8em;opacity:.7;margin-top:.45em;">Hold the button or the space bar. Let go before they look up.</div>' +
        "</div>";

      var elStatus = root.querySelector(".pmx-lr-status");
      var elProgress = root.querySelector(".pmx-lr-progress");
      var elNerve = root.querySelector(".pmx-lr-nerve");
      var elHold = root.querySelector(".pmx-lr-hold");
      root.querySelector(".pmx-lr-label").textContent = P.label;

      var state = {
        progress: 0,
        nerve: P.nerve,
        phase: "away",
        phaseLeft: P.lookMin + Math.random() * (P.lookMax - P.lookMin),
        holding: false,
        last: 0,
        done: false,
      };

      function setHolding(on) {
        if (state.done) return;
        state.holding = on;
        elHold.style.background = on ? "#5a2a3a" : "#333";
        elHold.style.borderColor = on ? "#e84393" : "#666";
      }

      function onDown(e) {
        if (e && e.preventDefault) e.preventDefault();
        setHolding(true);
      }
      function onUp() {
        setHolding(false);
      }
      function onKeyDown(e) {
        if (e.code === "Space" || e.key === " ") {
          e.preventDefault();
          setHolding(true);
        }
      }
      function onKeyUp(e) {
        if (e.code === "Space" || e.key === " ") {
          e.preventDefault();
          setHolding(false);
        }
      }

      elHold.addEventListener("mousedown", onDown);
      elHold.addEventListener("touchstart", onDown, { passive: false });
      window.addEventListener("mouseup", onUp);
      window.addEventListener("touchend", onUp);
      window.addEventListener("blur", onUp);
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup", onKeyUp);

      function detach() {
        elHold.removeEventListener("mousedown", onDown);
        elHold.removeEventListener("touchstart", onDown);
        window.removeEventListener("mouseup", onUp);
        window.removeEventListener("touchend", onUp);
        window.removeEventListener("blur", onUp);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
      }

      var LOOKS = {
        away: {
          text: "They are busy at the till.",
          bg: "#1e3a24",
          fg: "#9be8a8",
        },
        tell: {
          text: "Something has caught their attention...",
          bg: "#4a3a12",
          fg: "#ffd970",
        },
        looking: {
          text: "LOOKING RIGHT AT YOU",
          bg: "#4d1620",
          fg: "#ff9aa8",
        },
      };

      function paint() {
        var look = LOOKS[state.phase];
        elStatus.textContent = look.text;
        elStatus.style.background = look.bg;
        elStatus.style.color = look.fg;
        // Bleeding back reads as amber, so losing ground is visible rather than mysterious.
        var bleeding = !state.holding && P.decay > 0 && state.progress > 0;
        elProgress.style.background = bleeding
          ? "linear-gradient(90deg,#b06a1a,#e8a33d)"
          : "linear-gradient(90deg,#e84393,#fd79a8)";
        elProgress.style.width =
          Math.max(0, Math.min(100, (state.progress / P.target) * 100)) + "%";
        elNerve.style.width =
          Math.max(0, Math.min(100, (state.nerve / P.nerve) * 100)) + "%";
      }

      function nextPhase() {
        if (state.phase === "away") {
          state.phase = "tell";
          state.phaseLeft = P.tell;
        } else if (state.phase === "tell") {
          state.phase = "looking";
          state.phaseLeft = P.look;
        } else {
          state.phase = "away";
          state.phaseLeft =
            P.lookMin + Math.random() * Math.max(1, P.lookMax - P.lookMin);
        }
      }

      function tick(now) {
        if (state.done) return;
        // The player can leave this screen without the game resolving: "Skip the minigame
        // (roll instead)", "Do not risk it", a browser back, any (cs:) out of the passage.
        // Nothing tore the loop down, so it kept ticking against a detached DOM and later
        // called finish() -> Harlowe.goto("pmx steal outcome"), yanking the player out of
        // whatever scene they had moved on to. It hijacked the security settlement mid-scene.
        // If our own node is no longer in the document, this attempt is abandoned, not lost:
        // stop silently and never navigate.
        if (!root || !document.contains(root)) {
          state.done = true;
          stop();
          return;
        }
        if (!state.last) state.last = now;
        // Clamp dt so a throttled or backgrounded tab cannot teleport the clock
        // and lose the attempt for the player while they are not even looking.
        var dt = Math.min(120, now - state.last);
        state.last = now;

        state.phaseLeft -= dt;
        if (state.phaseLeft <= 0) nextPhase();

        if (state.holding) {
          state.progress += (P.fill * dt) / 1000;
          if (state.phase === "looking") {
            state.done = true;
            paint();
            return finish("fail");
          }
        } else if (P.decay > 0 && state.progress > 0) {
          state.progress = Math.max(0, state.progress - (P.decay * dt) / 1000);
        }

        state.nerve -= dt;
        if (state.nerve <= 0) {
          state.done = true;
          paint();
          return finish("fail");
        }

        if (state.progress >= P.target) {
          state.done = true;
          state.progress = P.target;
          paint();
          return finish("pass");
        }

        paint();
        LOOP.raf = window.requestAnimationFrame(tick);
      }

      LOOP = { raf: 0, detach: detach };
      paint();
      LOOP.raf = window.requestAnimationFrame(tick);
    }

    GE.PMXLongReach = { mount: mount, stop: stop };
  })();
} catch (e) {
  if (window.console && window.console.warn) {
    window.console.warn("Paradise Mall Expanded: Long Reach failed to load.", e);
  }
}
