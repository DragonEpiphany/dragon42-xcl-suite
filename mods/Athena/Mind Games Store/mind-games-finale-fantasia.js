/* Finale Fantasia - the Mind Games turn-based boss battle.
 *
 * Rules only. The screen frame, the skip links, the state bridge and the win / lose hand-back live
 * in the arcade harness (mind-games-arcade.js + .twee), which loads before this file.
 *
 * Turn-based on purpose: no animation loop, so no rAF lifecycle to leak and no separate
 * "Real Time Minigames: Disabled" path. Pacing between turns is setTimeout, and every deferred
 * callback re-checks S first, so teardown is safe.
 *
 * The fight is meant to be genuinely winnable by understanding it rather than by luck. Three rules
 * carry it, and all three are visible on screen:
 *
 *   1. The boss holds an elemental barrier, shown as a coloured aura. Fire > Ice > Bolt > Fire.
 *      While it is up, steel barely scratches him. Cast the element that beats the aura and it
 *      shatters, leaving him open for two turns - that opening is where the damage comes from.
 *      Cast the aura's OWN element and you heal him instead. Intellect decides whether the aura is
 *      labelled or you have to learn the colours.
 *   2. He telegraphs his big attacks a turn ahead. Defend on that turn and they are halved.
 *   3. The limit gauge fills from damage taken, so the fight hands you your own comeback.
 */
;(function () {
  "use strict";
  try {
    if (!window.GE || !window.GE.mgArcade) return;

    window.GE.mgArcade.register("finale-fantasia", function (A) {

      /* Fire > Ice > Bolt > Fire. BEATS[aura] is the element you should cast against that aura. */
      var ELEMENTS = ["fire", "ice", "bolt"];
      var LABEL = { fire: "Fire", ice: "Ice", bolt: "Bolt" };
      var BEATS = { ice: "fire", bolt: "ice", fire: "bolt" };
      var MP_COST = 6;

      var S = null;   /* live battle state, or null when torn down */

      /* ---- logging -------------------------------------------------------- */
      function say(text, cls) {
        S.log.push({ t: text, c: cls || "" });
        /* Sized to the turn: four events land per turn, and a shorter window would evict the
           player's own action before they could read it. */
        while (S.log.length > 5) S.log.shift();
      }

      /* ---- party ---------------------------------------------------------- */
      function living() { return S.party.filter(function (m) { return m.hp > 0 && !m.gone; }); }
      function hurtest() {
        var l = living();
        if (!l.length) return null;
        return l.slice().sort(function (a, b) { return (a.hp / a.max) - (b.hp / b.max); })[0];
      }

      function damageMember(m, amount) {
        if (m.gone) return 0;
        var before = m.hp;
        m.hp = A.clamp(m.hp - amount, 0, m.max);
        var dealt = before - m.hp;
        /* The gauge is fed by suffering, which is the genre's entire emotional arc. */
        S.limit = A.clamp(S.limit + dealt / 9, 0, 100);
        if (m.hp === 0 && before > 0) say(m.name + " goes down.", "mgff-bad");
        return dealt;
      }

      function hitParty(amount, label) {
        var l = living();
        if (!l.length) return;
        var mult = S.defending ? 0.5 : 1;
        var total = 0;
        l.forEach(function (m) { total += damageMember(m, Math.round(amount * mult)); });
        say(label + (S.defending ? " The party braces. " : " ") + total + " damage across the party.",
            S.defending ? "" : "mgff-bad");
      }

      /* ---- the boss ------------------------------------------------------- */
      function reroll(reason) {
        S.aura = A.pick(ELEMENTS.filter(function (e) { return e !== S.aura; }));
        /* Intellect buys the label. Without it the colour is still there to be learned. */
        S.auraKnown = Math.random() < Math.min(0.75, 0.09 * S.intellect);
        S.auraAge = 0;
        if (reason) say(reason, "mgff-tell");
      }

      function bossTurn() {
        if (!S || S.over) return;

        /* The scripted beat is checked BEFORE the stagger branch so it always lands, even against
           a player who keeps him permanently off balance. It is the joke the genre is owed and it
           should not be possible to play well enough to miss it. */
        var aero = S.party[2];
        if (!S.descended && S.turn >= 5 && aero && !aero.gone) {
          S.descended = true;
          aero.gone = true;
          aero.hp = 0;
          S.tell = null;
          say(S.boss + " drops from somewhere above the camera. " + aero.name + " does not get up.",
              "mgff-big");
          return;
        }

        /* Staggered he is weakened, not helpless. An earlier build had him skip his turn entirely,
           which let a player with MP chain breaks and lock him out of the whole fight: a perfect
           run took zero damage and never saw Descend, Supernova or a Limit Break. He now still
           swings, at half force, and simply cannot telegraph or re-raise until it lapses. */
        if (S.stagger > 0) {
          S.stagger--;
          if (S.stagger === 0) reroll(S.boss + " gathers himself and raises a new barrier.");
          var reelTarget = A.pick(living());
          if (reelTarget) {
            var reelDmg = damageMember(reelTarget,
              Math.round(A.rnd(80, 130) * 0.5 * (S.defending ? 0.5 : 1)));
            say(S.boss + " is still reeling, but lashes out at " + reelTarget.name +
                " for " + reelDmg + ".", "mgff-good");
          }
          return;
        }

        /* Supernova: the late-game clock. Charges in the open, then lands hard. */
        if (S.turn >= 16 && !S.novaCharging && !S.novaDone) {
          S.novaCharging = 2;
          S.tell = "SUPERNOVA is charging. Two turns.";
          say(S.boss + " folds his wing and the room starts to go white.", "mgff-big");
          return;
        }
        if (S.novaCharging > 0) {
          S.novaCharging--;
          if (S.novaCharging === 0) {
            S.novaDone = true;
            S.tell = null;
            say("SUPERNOVA.", "mgff-big");
            hitParty(A.rnd(300, 380), "The system takes its time about it.");
            return;
          }
          S.tell = "SUPERNOVA lands next turn. Brace.";
          say("The light keeps getting worse.", "mgff-tell");
          return;
        }

        /* A telegraphed swing landing this turn. */
        if (S.tell) {
          S.tell = null;
          hitParty(A.rnd(170, 240), S.boss + " brings the blade down.");
          return;
        }

        var roll = Math.random();
        if (roll < 0.3) {
          S.tell = S.boss + " raises the blade above his head.";
          say(S.boss + " raises the blade above his head.", "mgff-tell");
        } else if (roll < 0.45) {
          reroll(S.boss + " changes his guard. The aura shifts.");
        } else {
          var target = A.pick(living());
          if (!target) return;
          var dealt = damageMember(target, Math.round(A.rnd(80, 130) * (S.defending ? 0.5 : 1)));
          say(S.boss + " cuts at " + target.name + " for " + dealt + ".", "mgff-bad");
        }
      }

      /* ---- companions ----------------------------------------------------- */
      function alliesTurn() {
        if (!S || S.over) return;
        var gunner = S.party[1];
        if (gunner.hp > 0 && !gunner.gone) {
          var d = A.rnd(30, 55);
          S.bossHp = A.clamp(S.bossHp - d, 0, S.bossMax);
          say(gunner.name + " unloads for " + d + ".");
        }
        var healer = S.party[2];
        if (healer.hp > 0 && !healer.gone) {
          var t = hurtest();
          if (t && t.hp < t.max * 0.6) {
            var h = A.rnd(150, 210);
            t.hp = A.clamp(t.hp + h, 0, t.max);
            say(healer.name + " patches " + (t === healer ? "herself" : t.name) + " for " + h + ".", "mgff-good");
          } else {
            var c = A.rnd(15, 30);
            S.bossHp = A.clamp(S.bossHp - c, 0, S.bossMax);
            say(healer.name + " chips in for " + c + ".");
          }
        }
      }

      /* ---- player actions ------------------------------------------------- */
      function doAttack() {
        var hero = S.party[0];
        if (hero.hp <= 0) { say(S.hero + " cannot swing. He is down.", "mgff-bad"); return; }
        /* Steel does very little against a raised barrier. This is what makes reading the aura the
           point of the fight rather than a decoration: attacking through the barrier loses the race
           against his damage, and breaking it first wins. */
        if (S.stagger > 0) {
          var big = A.rnd(85, 120);
          S.bossHp = A.clamp(S.bossHp - big, 0, S.bossMax);
          say(S.hero + " swings into the opening for " + big + "!", "mgff-good");
          return;
        }
        var d = A.rnd(35, 55);
        S.bossHp = A.clamp(S.bossHp - d, 0, S.bossMax);
        say(S.hero + " swings the enormous sword. The barrier soaks most of it. " + d + " damage.");
      }

      function doMagic(el) {
        if (S.mp < MP_COST) { say("Not enough MP.", "mgff-bad"); return; }
        S.mp -= MP_COST;
        if (S.stagger > 0) {
          var open = A.rnd(120, 160);
          S.bossHp = A.clamp(S.bossHp - open, 0, S.bossMax);
          say(LABEL[el] + " hits him with nothing in the way for " + open + ".", "mgff-good");
          return;
        }
        if (el === S.aura) {
          var healed = A.rnd(100, 140);
          S.bossHp = A.clamp(S.bossHp + healed, 0, S.bossMax);
          say(LABEL[el] + " pours straight into the barrier. " + S.boss + " recovers " + healed + ".", "mgff-bad");
          return;
        }
        if (el === BEATS[S.aura]) {
          var shatter = A.rnd(180, 230);
          S.bossHp = A.clamp(S.bossHp - shatter, 0, S.bossMax);
          S.stagger = 2;
          say(LABEL[el] + " shatters the barrier for " + shatter + "! He is wide open.", "mgff-good");
          return;
        }
        var mid = A.rnd(85, 120);
        S.bossHp = A.clamp(S.bossHp - mid, 0, S.bossMax);
        say(LABEL[el] + " gets through for " + mid + ".");
      }

      function doPotion() {
        if (S.potions <= 0) { say("No potions left.", "mgff-bad"); return; }
        var t = hurtest();
        if (!t) return;
        S.potions--;
        var h = A.rnd(260, 340);
        t.hp = A.clamp(t.hp + h, 0, t.max);
        say(t.name + " drinks a potion and recovers " + h + ".", "mgff-good");
      }

      function doPhoenix() {
        if (S.phoenix <= 0) { say("No Phoenix Downs left.", "mgff-bad"); return; }
        var down = S.party.filter(function (m) { return m.hp <= 0 && !m.gone; })[0];
        var gone = S.party.filter(function (m) { return m.gone; })[0];
        if (!down) {
          if (gone) { say("It's too late for that.", "mgff-tell"); return; }
          say("Nobody needs it.", "mgff-bad");
          return;
        }
        S.phoenix--;
        down.hp = Math.round(down.max * 0.4);
        say(down.name + " is back on her feet.", "mgff-good");
      }

      function doDefend() {
        S.defending = true;
        say("The party braces for impact.");
      }

      function doLimit() {
        if (S.limit < 100) { say("The gauge is not full.", "mgff-bad"); return; }
        var hero = S.party[0];
        if (hero.hp <= 0) { say(S.hero + " is in no condition for a cinematic.", "mgff-bad"); return; }
        S.limit = 0;
        var d = A.rnd(340, 440);
        S.bossHp = A.clamp(S.bossHp - d, 0, S.bossMax);
        say(A.pick([
          S.hero + " performs fifteen consecutive sword strikes. You cannot skip this. " + d + " damage.",
          "The camera spirals. Something explodes that was not there before. " + d + " damage.",
          S.hero + " leaps off a piece of scenery that does not exist. " + d + " damage."
        ]), "mgff-big");
      }

      /* ---- turn pump ------------------------------------------------------ */
      function act(kind, arg) {
        if (!S || S.over || S.busy) return;
        S.busy = true;
        S.menu = null;
        S.defending = false;

        if (kind === "attack") doAttack();
        else if (kind === "magic") doMagic(arg);
        else if (kind === "potion") doPotion();
        else if (kind === "phoenix") doPhoenix();
        else if (kind === "defend") doDefend();
        else if (kind === "limit") doLimit();

        render();
        if (checkEnd()) return;

        setTimeout(function () {
          if (!S || S.over) return;
          alliesTurn();
          render();
          if (checkEnd()) return;

          setTimeout(function () {
            if (!S || S.over) return;
            bossTurn();
            S.turn++;
            S.auraAge++;
            if (S.stagger === 0 && S.auraAge >= 4) reroll(S.boss + "'s guard drifts to a new element.");
            render();
            if (checkEnd()) return;
            S.busy = false;
            render();
          }, 750);
        }, 700);
      }

      function checkEnd() {
        if (S.bossHp <= 0) { finish(true); return true; }
        if (!living().length) { finish(false); return true; }
        return false;
      }

      function finish(won) {
        S.over = true;
        S.busy = true;
        S.menu = null;
        say(won ? S.boss + " comes apart. The music swells for far too long."
                : "The party is wiped out. The screen goes grey.",
            won ? "mgff-big" : "mgff-bad");
        render();
        if (won) A.won(); else A.lost();
      }

      /* ---- rendering ------------------------------------------------------ */
      function bar(cls, frac) {
        var b = A.el("div", "mgff-bar " + cls);
        var i = document.createElement("i");
        i.style.width = A.clamp(Math.round(frac * 100), 0, 100) + "%";
        b.appendChild(i);
        return b;
      }

      function cmd(label, sub, handler, opts) {
        var b = A.el("button", "mgff-cmd" + (opts && opts.ready ? " mgff-ready" : ""));
        b.type = "button";
        b.appendChild(document.createTextNode(label));
        if (sub) b.appendChild(A.el("small", null, sub));
        if (S.over || S.busy || (opts && opts.disabled)) b.disabled = true;
        else b.addEventListener("click", handler);
        return b;
      }

      function render() {
        var root = S && S.root;
        if (!A.alive(root)) return;
        root.innerHTML = "";

        /* enemy */
        var ebox = A.el("div", "mgff-box mgff-enemy");
        var nameRow = A.el("div");
        nameRow.appendChild(A.el("span", "mgff-bossname", S.boss));
        nameRow.appendChild(S.stagger > 0
          ? A.el("span", "mgff-aura mgff-aura-open", "BARRIER DOWN")
          : A.el("span", "mgff-aura mgff-aura-" + S.aura,
                 S.auraKnown ? (LABEL[S.aura] + " barrier") : "barrier"));
        ebox.appendChild(nameRow);
        ebox.appendChild(bar("mgff-boss", S.bossHp / S.bossMax));
        root.appendChild(ebox);

        /* log */
        var log = A.el("div", "mgff-box mgff-log");
        S.log.forEach(function (l) { log.appendChild(A.el("div", l.c, l.t)); });
        root.appendChild(log);

        /* party */
        var party = A.el("div", "mgff-party");
        S.party.forEach(function (m) {
          var box = A.el("div", "mgff-box mgff-member" +
            (m.gone ? " mgff-gone" : (m.hp <= 0 ? " mgff-down" : "")));
          var row = A.el("div", "mgff-mname");
          row.appendChild(A.el("span", null, m.name));
          row.appendChild(A.el("span", null, m.gone ? "--" : m.hp + "/" + m.max));
          box.appendChild(row);
          var frac = m.hp / m.max;
          box.appendChild(bar(frac > 0.5 ? "mgff-hp" : (frac > 0.2 ? "mgff-hurt" : "mgff-crit"), frac));
          party.appendChild(box);
        });
        root.appendChild(party);

        /* resources */
        var res = A.el("div", "mgff-box");
        var resRow = A.el("div", "mgff-mname");
        resRow.appendChild(A.el("span", null, "Limit"));
        resRow.appendChild(A.el("span", null,
          "MP " + S.mp + "   Potion x" + S.potions + "   Phoenix x" + S.phoenix));
        res.appendChild(resRow);
        res.appendChild(bar("mgff-limit", S.limit / 100));
        root.appendChild(res);

        /* menu */
        var menu = A.el("div", "mgff-menu");
        if (S.menu === "magic") {
          ELEMENTS.forEach(function (e) {
            menu.appendChild(cmd(LABEL[e], MP_COST + " MP", function () { act("magic", e); },
              { disabled: S.mp < MP_COST }));
          });
        } else if (S.menu === "item") {
          menu.appendChild(cmd("Potion", "x" + S.potions, function () { act("potion"); },
            { disabled: S.potions <= 0 }));
          menu.appendChild(cmd("Phoenix Down", "x" + S.phoenix, function () { act("phoenix"); },
            { disabled: S.phoenix <= 0 }));
        } else {
          menu.appendChild(cmd("Attack", "sword", function () { act("attack"); }));
          menu.appendChild(cmd("Magic", S.mp + " MP", function () { S.menu = "magic"; render(); },
            { disabled: S.mp < MP_COST }));
          menu.appendChild(cmd("Item", (S.potions + S.phoenix) + " left", function () { S.menu = "item"; render(); },
            { disabled: (S.potions + S.phoenix) <= 0 }));
          menu.appendChild(cmd("Defend", "halve the hit", function () { act("defend"); }));
          menu.appendChild(cmd("Limit Break", S.limit >= 100 ? "READY" : Math.floor(S.limit) + "%",
            function () { act("limit"); }, { disabled: S.limit < 100, ready: S.limit >= 100 }));
        }
        root.appendChild(menu);

        if (S.menu && !S.over && !S.busy) {
          var back = A.el("div", "mgff-back");
          var b = A.el("button", "mgff-cmd", "Back");
          b.type = "button";
          b.addEventListener("click", function () { S.menu = null; render(); });
          back.appendChild(b);
          root.appendChild(back);
        }
      }

      return {
        start: function (root) {
          var read = A.reader(A.getVar("$mg_ff_config", null));
          var hero = String(read("hero", "Fog"));
          var bossMax = Number(read("boss hp", 1550)) || 1550;
          S = {
            root: root,
            hero: hero,
            boss: String(read("boss", "Soapiroth")),
            intellect: Number(read("intellect", 4)) || 4,
            bossMax: bossMax, bossHp: bossMax,
            party: [
              { name: hero,       hp: 700, max: 700, gone: false },
              { name: "Barrette", hp: 600, max: 600, gone: false },
              { name: "Aerosol",  hp: 450, max: 450, gone: false }
            ],
            mp: 24, potions: 3, phoenix: 2,
            limit: 0, turn: 1, auraAge: 0, stagger: 0,
            aura: A.pick(ELEMENTS), auraKnown: false,
            tell: null, defending: false, descended: false,
            novaCharging: 0, novaDone: false,
            menu: null, busy: false, over: false,
            log: []
          };
          S.auraKnown = Math.random() < Math.min(0.75, 0.09 * S.intellect);
          say(S.boss + " is waiting at the top of the stairs.", "mgff-tell");
          render();
        },
        destroy: function () { S = null; }
      };
    });
  } catch (e) {
    try { console.error("Mind Games: Finale Fantasia failed to initialise", e); } catch (_) {}
  }
})();
