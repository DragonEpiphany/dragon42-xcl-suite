;/* Home Computer Expanded - hce-games.js
   Solitaire (Klondike, draw one) and Minesweeper, the two programs every 1998 desktop shipped with.
   Each mounts into a `[data-hce-game]` root that the twee page prints, keeps no save state beyond
   a best time / win count in $hce_games (a datamap), and tells Aphrodite when you win or lose.

   The leading `;` guards against a preceding mod file that ends without one. */
(function () {
  try {
    const ROOT = window;
    if (ROOT.HCE_GAMES) { return; }
    const CSS = `
.hce-game{font-family:system-ui,"Segoe UI",Roboto,sans-serif;color:inherit;user-select:none}
/* "gbar", not "bar": base paints .bar as a striped white meter */
.hce-game .gbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px}
.hce-game .gbar b{font-size:15px}
.hce-game .gbar .sp{flex:1}
.hce-game .gbar .lcd{font-family:ui-monospace,Consolas,monospace;font-size:14px;padding:4px 10px;border-radius:4px;background:#000;color:#ff3b3b;letter-spacing:.08em;min-width:56px;text-align:center}
.hce-game button.gb{font:inherit;font-size:12.5px;font-weight:700;padding:6px 12px;border-radius:6px;border:1px solid color-mix(in srgb,currentColor 35%,transparent);background:color-mix(in srgb,currentColor 10%,transparent);color:inherit;cursor:pointer}
.hce-game button.gb:hover{background:color-mix(in srgb,currentColor 18%,transparent)}
.hce-game button.gb.on{background:#ffd23f;color:#000;border-color:#b8960c}
.hce-ms .c{touch-action:manipulation;-webkit-user-select:none;-webkit-touch-callout:none}
.hce-sol .card,.hce-sol .pile{touch-action:manipulation;-webkit-touch-callout:none}
/* a finger needs a bigger cell; the board still fits the width through zoom */
@media (pointer:coarse){.hce-ms{--ms-cell:32px}.hce-ms .c{font-size:17px}}
.hce-game .note{font-size:12.5px;opacity:.75;margin:8px 0 0}
/* Minesweeper */
.hce-ms{--ms-cell:24px;display:inline-block;padding:10px;border-radius:8px;background:#c0c0c0;border:3px solid;border-color:#fff #808080 #808080 #fff;color:#000}
.hce-ms .hud{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px;margin-bottom:8px;border:2px solid;border-color:#808080 #fff #fff #808080}
.hce-ms .hud .lcd{font-family:ui-monospace,Consolas,monospace;font-size:20px;background:#000;color:#f00;padding:2px 6px;min-width:52px;text-align:center;border:1px inset #808080}
.hce-ms .face{width:32px;height:32px;font-size:18px;line-height:1;display:grid;place-items:center;background:#c0c0c0;border:2px outset #fff;cursor:pointer}
.hce-ms .face:active{border-style:inset}
.hce-ms .grid{display:grid;gap:0;border:3px solid;border-color:#808080 #fff #fff #808080}
.hce-ms .c{width:var(--ms-cell);height:var(--ms-cell);display:grid;place-items:center;font:bold 14px Verdana,Arial,sans-serif;background:#c0c0c0;border:2px outset #fff;cursor:pointer;box-sizing:border-box}
.hce-ms .c.o{border:1px solid #808080;border-width:0 0 1px 1px;background:#c0c0c0;cursor:default}
.hce-ms .c.m{background:#f00}
.hce-ms .c.f::after{content:"🚩";font-size:13px}
.hce-ms .c.x::after{content:"❌";font-size:12px}
.hce-ms .c.n1{color:#0000ff}.hce-ms .c.n2{color:#008000}.hce-ms .c.n3{color:#ff0000}.hce-ms .c.n4{color:#000080}.hce-ms .c.n5{color:#800000}.hce-ms .c.n6{color:#008080}.hce-ms .c.n7{color:#000}.hce-ms .c.n8{color:#808080}
/* Solitaire */
.hce-sol{display:inline-block;padding:14px;border-radius:10px;background:#0a7a3a;background-image:radial-gradient(circle at 50% 30%,rgba(255,255,255,.12),transparent 60%);border:2px solid #064d24;color:#fff;min-width:560px}
.hce-sol .row{display:flex;gap:10px;margin-bottom:14px}
.hce-sol .row.tab{align-items:flex-start;min-height:300px}
.hce-sol .pile{position:relative;width:70px;height:98px;border-radius:6px;border:1px dashed rgba(255,255,255,.35);flex:none}
.hce-sol .pile.stack{height:auto;min-height:98px;border:0}
.hce-sol .card{position:absolute;left:0;top:0;width:70px;height:98px;border-radius:6px;background:#fff;color:#111;border:1px solid #333;box-shadow:0 1px 2px rgba(0,0,0,.4);cursor:pointer;font:bold 15px "Segoe UI",Arial,sans-serif;box-sizing:border-box}
.hce-sol .card.red{color:#c8102e}
.hce-sol .card .tl{position:absolute;left:5px;top:3px;line-height:1.05;text-align:center}
.hce-sol .card .br{position:absolute;right:5px;bottom:3px;line-height:1.05;text-align:center;transform:rotate(180deg)}
.hce-sol .card .mid{position:absolute;inset:0;display:grid;place-items:center;font-size:30px}
.hce-sol .card.back{background:#1d4ed8;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.18) 0 4px,transparent 4px 8px);border-color:#0b2a7a}
.hce-sol .card.sel{outline:3px solid #ffd23f;outline-offset:-1px}
.hce-sol .pile.stack .card{position:absolute}
.hce-sol .stock .card,.hce-sol .waste .card{position:absolute}
.hce-sol .hint{font-size:12px;opacity:.85;margin-top:4px}
`;
    function injectStyle() {
      if (document.getElementById("hce-games-style")) { return; }
      const s = document.createElement("style"); s.id = "hce-games-style"; s.textContent = CSS; document.head.appendChild(s);
    }
    function H() { return ROOT.XLowe || ROOT.Harlowe; }
    function stat(key, fallback) { try { const g = H().variable("$hce_games"); if (g && typeof g.get === "function") { const v = g.get(key); return v === undefined ? fallback : v; } } catch (e) {} return fallback; }
    function setStat(key, value) {
      try { let g = H().variable("$hce_games"); if (!(g && typeof g.get === "function")) { g = new Map(); } g.set(key, value); H().variable("$hce_games", g); } catch (e) {}
    }
    function say(key) { try { if (ROOT.HCE && typeof ROOT.HCE.say === "function") { ROOT.HCE.say(key); } } catch (e) {} }
    function el(tag, cls, text) { const n = document.createElement(tag); if (cls) { n.className = cls; } if (text !== undefined) { n.textContent = text; } return n; }
    const COARSE = (function () { try { return ROOT.matchMedia("(pointer:coarse)").matches; } catch (e) { return false; } })();
    /* A board keeps its pixel layout (the JS stacks cards and cells in px) and is shrunk as a whole
       to the width it has, with `zoom`, so a phone sees the same game smaller rather than a
       different one. Re-fit on resize and whenever the board is rebuilt. */
    function fitter(board, root) {
      function fit() {
        if (!document.contains(board)) { ROOT.removeEventListener("resize", fit); return; }
        board.style.zoom = "1";
        const avail = (root.clientWidth || board.parentElement.clientWidth || 0) - 2;
        const need = board.scrollWidth || board.offsetWidth;
        board.style.zoom = avail > 0 && need > avail ? String(Math.max(0.25, avail / need)) : "1";
      }
      ROOT.addEventListener("resize", fit);
      return fit;
    }

    /* ---------------- Minesweeper ---------------- */
    function mountMinesweeper(root) {
      const sizes = { beginner: [9, 9, 10], intermediate: [16, 16, 40], expert: [30, 16, 99] };
      let level = "beginner", W, Hh, M, cells, started, over, timer, t0, ticks, flags;
      const wrap = el("div", "hce-ms");
      const bar = el("div", "gbar");
      const title = el("b", "", "Minesweeper"); bar.appendChild(title);
      Object.keys(sizes).forEach(function (k) { const b = el("button", "gb", k[0].toUpperCase() + k.slice(1)); b.addEventListener("click", function () { level = k; reset(); }); bar.appendChild(b); });
      /* flag mode: a tap flags instead of clearing. The only way on a touch screen (a long
         press does it too); on a mouse the right button still works as it always did. */
      let flagMode = false;
      const flagBtn = el("button", "gb flagmode", "🚩 Flag");
      flagBtn.addEventListener("click", function () { flagMode = !flagMode; flagBtn.classList.toggle("on", flagMode); });
      bar.appendChild(flagBtn);
      bar.appendChild(el("span", "sp"));
      const best = el("span", "lcd", "");
      bar.appendChild(best);
      root.appendChild(bar); root.appendChild(wrap);
      const note = el("p", "note", COARSE ? "Tap to clear, hold or use Flag to mark a mine. The first tap is always safe. Aphrodite is keeping time." : "Left click clears, right click flags. The first click is always safe. Aphrodite is keeping time."); root.appendChild(note);
      const fit = fitter(wrap, root);
      const hud = el("div", "hud"); const lcdM = el("span", "lcd", "010"); const face = el("button", "face", "🙂"); const lcdT = el("span", "lcd", "000");
      hud.appendChild(lcdM); hud.appendChild(face); hud.appendChild(lcdT); wrap.appendChild(hud);
      const grid = el("div", "grid"); wrap.appendChild(grid);
      face.addEventListener("click", reset);
      function pad(n) { n = Math.max(-99, Math.min(999, n)); return (n < 0 ? "-" : "") + String(Math.abs(n)).padStart(3, "0"); }
      function showBest() { const b = stat("ms best " + level, 0); best.textContent = b ? "best " + b + "s" : "no best yet"; }
      function reset() {
        const s = sizes[level]; W = s[0]; Hh = s[1]; M = s[2]; started = false; over = false; ticks = 0; flags = 0; if (timer) { clearInterval(timer); timer = null; }
        cells = []; for (let i = 0; i < W * Hh; i++) { cells.push({ mine: false, open: false, flag: false, n: 0 }); }
        grid.innerHTML = ""; grid.style.gridTemplateColumns = "repeat(" + W + ",var(--ms-cell))";
        cells.forEach(function (c, i) {
          const d = el("div", "c"); d.setAttribute("data-i", i);
          let held = null, longed = false;
          d.addEventListener("click", function () { if (longed) { longed = false; return; } if (flagMode) { flag(i); } else { open(i); } });
          d.addEventListener("contextmenu", function (ev) { ev.preventDefault(); if (!longed) { flag(i); } longed = false; });
          d.addEventListener("dblclick", function () { chord(i); });
          /* long press (touch or mouse) flags; the click that follows the release is swallowed */
          d.addEventListener("pointerdown", function (ev) { if (ev.pointerType === "mouse" && ev.button !== 0) { return; } longed = false; held = setTimeout(function () { held = null; longed = true; flag(i); }, 450); });
          ["pointerup", "pointercancel", "pointerleave"].forEach(function (t) { d.addEventListener(t, function () { if (held) { clearTimeout(held); held = null; } }); });
          grid.appendChild(d);
        });
        face.textContent = "🙂"; lcdM.textContent = pad(M); lcdT.textContent = "000"; showBest();
        fit();
      }
      function around(i, fn) { const x = i % W, y = Math.floor(i / W); for (let dy = -1; dy <= 1; dy++) { for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) { continue; } const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < Hh) { fn(ny * W + nx); } } } }
      function place(safe) {
        const banned = {}; banned[safe] = true; around(safe, function (j) { banned[j] = true; });
        let placed = 0; while (placed < M) { const i = Math.floor(Math.random() * W * Hh); if (banned[i] || cells[i].mine) { continue; } cells[i].mine = true; placed++; }
        cells.forEach(function (c, i) { let n = 0; around(i, function (j) { if (cells[j].mine) { n++; } }); c.n = n; });
        started = true; t0 = Date.now(); timer = setInterval(function () { if (!document.contains(root)) { clearInterval(timer); return; } ticks = Math.min(999, Math.floor((Date.now() - t0) / 1000)); lcdT.textContent = pad(ticks); }, 250);
      }
      function paint(i) { const c = cells[i], d = grid.children[i]; d.className = "c" + (c.open ? " o" : "") + (c.flag ? " f" : "") + (c.open && c.n ? " n" + c.n : ""); d.textContent = c.open && c.n && !c.mine ? String(c.n) : ""; if (c.open && c.mine) { d.classList.add("m"); d.textContent = "💣"; } }
      function open(i) {
        if (over) { return; } const c = cells[i]; if (c.flag || c.open) { return; }
        if (!started) { place(i); }
        if (c.mine) { lose(i); return; }
        const stack = [i];
        while (stack.length) { const k = stack.pop(); const ck = cells[k]; if (ck.open || ck.flag) { continue; } ck.open = true; paint(k); if (ck.n === 0) { around(k, function (j) { if (!cells[j].open) { stack.push(j); } }); } }
        check();
      }
      function chord(i) { const c = cells[i]; if (!c.open || !c.n || over) { return; } let f = 0; around(i, function (j) { if (cells[j].flag) { f++; } }); if (f !== c.n) { return; } around(i, function (j) { if (!cells[j].flag && !cells[j].open) { open(j); } }); }
      function flag(i) { if (over) { return; } const c = cells[i]; if (c.open) { return; } c.flag = !c.flag; flags += c.flag ? 1 : -1; lcdM.textContent = pad(M - flags); paint(i); }
      function lose(hit) {
        over = true; clearInterval(timer); face.textContent = "😵";
        cells.forEach(function (c, i) { if (c.mine && !c.flag) { c.open = true; paint(i); } else if (c.flag && !c.mine) { grid.children[i].classList.add("x"); } });
        grid.children[hit].classList.add("m");
        say("minesweeper lose");
      }
      function check() {
        let left = 0; cells.forEach(function (c) { if (!c.open && !c.mine) { left++; } });
        if (left) { return; }
        over = true; clearInterval(timer); face.textContent = "😎";
        const t = Math.max(1, Math.floor((Date.now() - t0) / 1000)); const b = stat("ms best " + level, 0);
        if (!b || t < b) { setStat("ms best " + level, t); }
        setStat("ms wins", (Number(stat("ms wins", 0)) || 0) + 1); showBest();
        cells.forEach(function (c, i) { if (c.mine && !c.flag) { c.flag = true; paint(i); } }); lcdM.textContent = "000";
        say("minesweeper win");
      }
      reset();
    }

    /* ---------------- Solitaire (Klondike, draw one) ---------------- */
    function mountSolitaire(root) {
      const SUITS = ["♠", "♥", "♦", "♣"], RED = { "♥": 1, "♦": 1 }, RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
      let stock, waste, found, tab, sel, moves, won;
      const bar = el("div", "gbar"); const title = el("b", "", "Solitaire"); bar.appendChild(title);
      const btnNew = el("button", "gb", "Deal again"); bar.appendChild(btnNew); bar.appendChild(el("span", "sp"));
      const lcd = el("span", "lcd", "0"); bar.appendChild(lcd);
      root.appendChild(bar);
      const board = el("div", "hce-sol"); root.appendChild(board);
      const note = el("p", "note", (COARSE ? "Tap a card, then where it goes. Double tap sends it home." : "Click a card, then where it goes. Double click sends it home.") + " Draw one at a time, like the office copy."); root.appendChild(note);
      const fit = fitter(board, root);
      btnNew.addEventListener("click", deal);
      function card(s, r) { return { s: s, r: r, up: false }; }
      function deal() {
        const deck = []; SUITS.forEach(function (s) { RANKS.forEach(function (r, i) { deck.push(card(s, i + 1)); }); });
        for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
        tab = []; for (let c = 0; c < 7; c++) { const col = []; for (let k = 0; k <= c; k++) { const cd = deck.pop(); cd.up = k === c; col.push(cd); } tab.push(col); }
        stock = deck; waste = []; found = [[], [], [], []]; sel = null; moves = 0; won = false; render();
      }
      function color(c) { return RED[c.s] ? "red" : "black"; }
      function canFound(c, f) { const top = f[f.length - 1]; return (!top && c.r === 1) || (top && top.s === c.s && c.r === top.r + 1); }
      function canTab(c, col) { const top = col[col.length - 1]; return (!top && c.r === 13) || (top && top.up && color(top) !== color(c) && c.r === top.r - 1); }
      function label(c) { return RANKS[c.r - 1] + "\n" + c.s; }
      function cardEl(c, extra) {
        const d = el("div", "card " + color(c) + (extra || ""));
        if (!c.up) { d.classList.add("back"); return d; }
        const tl = el("span", "tl"); tl.innerHTML = RANKS[c.r - 1] + "<br>" + c.s; const br = el("span", "br"); br.innerHTML = RANKS[c.r - 1] + "<br>" + c.s; const mid = el("span", "mid", c.s);
        d.appendChild(tl); d.appendChild(mid); d.appendChild(br); return d;
      }
      function isSel(where, i, k) { return sel && sel.where === where && sel.i === i && sel.k === k; }
      function render() {
        board.innerHTML = "";
        const top = el("div", "row");
        const stockP = el("div", "pile stock"); if (stock.length) { const b = cardEl({ s: "♠", r: 1, up: false }); stockP.appendChild(b); } else { stockP.textContent = ""; }
        stockP.addEventListener("click", function () { if (stock.length) { const c = stock.pop(); c.up = true; waste.push(c); } else { while (waste.length) { const c = waste.pop(); c.up = false; stock.push(c); } } sel = null; moves++; render(); });
        top.appendChild(stockP);
        const wasteP = el("div", "pile waste");
        if (waste.length) { const c = waste[waste.length - 1]; const d = cardEl(c, isSel("waste", 0, 0) ? " sel" : ""); d.addEventListener("click", function (ev) { ev.stopPropagation(); pick("waste", 0, waste.length - 1); }); d.addEventListener("dblclick", function (ev) { ev.stopPropagation(); autoHome("waste", 0); }); wasteP.appendChild(d); }
        top.appendChild(wasteP);
        top.appendChild(el("div", "pile", "")).style.border = "0";
        found.forEach(function (f, i) {
          const p = el("div", "pile found"); p.innerHTML = "<span style='position:absolute;inset:0;display:grid;place-items:center;font-size:26px;opacity:.35'>" + SUITS[i] + "</span>";
          if (f.length) { const d = cardEl(f[f.length - 1]); p.appendChild(d); }
          p.addEventListener("click", function () { drop("found", i); });
          top.appendChild(p);
        });
        board.appendChild(top);
        const row = el("div", "row tab");
        tab.forEach(function (col, i) {
          const p = el("div", "pile stack"); p.style.height = (98 + Math.max(0, col.length - 1) * 24) + "px";
          col.forEach(function (c, k) {
            const d = cardEl(c, isSel("tab", i, k) || (sel && sel.where === "tab" && sel.i === i && k > sel.k) ? " sel" : ""); d.style.top = (k * 24) + "px";
            d.addEventListener("click", function (ev) { ev.stopPropagation(); if (c.up) { pick("tab", i, k); } else if (k === col.length - 1) { c.up = true; render(); } });
            d.addEventListener("dblclick", function (ev) { ev.stopPropagation(); if (c.up && k === col.length - 1) { autoHome("tab", i); } });
            p.appendChild(d);
          });
          p.addEventListener("click", function () { drop("tab", i); });
          row.appendChild(p);
        });
        board.appendChild(row);
        lcd.textContent = String(moves);
        if (!won && found.every(function (f) { return f.length === 13; })) { won = true; setStat("sol wins", (Number(stat("sol wins", 0)) || 0) + 1); const h = el("div", "hint", "You won in " + moves + " moves. The cards bounce in your head; the office copy did that too."); board.appendChild(h); say("solitaire win"); }
        fit();
      }
      function pick(where, i, k) {
        if (sel && sel.where === where && sel.i === i && sel.k === k) { sel = null; render(); return; }
        if (sel) { drop(where, i); return; }
        sel = { where: where, i: i, k: k }; render();
      }
      function take() {
        if (!sel) { return null; }
        if (sel.where === "waste") { return [waste.pop()]; }
        const col = tab[sel.i]; const run = col.splice(sel.k); return run;
      }
      function putBack(run) { if (sel.where === "waste") { waste.push(run[0]); } else { tab[sel.i] = tab[sel.i].concat(run); } }
      function drop(where, i) {
        if (!sel) { return; }
        if (sel.where === where && sel.i === i) { sel = null; render(); return; }
        const run = take(); const first = run[0];
        let ok = false;
        if (where === "found") { ok = run.length === 1 && canFound(first, found[i]); if (ok) { found[i].push(first); } }
        else if (where === "tab") { ok = canTab(first, tab[i]); if (ok) { tab[i] = tab[i].concat(run); } }
        if (!ok) { putBack(run); sel = null; render(); return; }
        if (sel.where === "tab") { const col = tab[sel.i]; if (col.length && !col[col.length - 1].up) { col[col.length - 1].up = true; } }
        sel = null; moves++; render();
      }
      function autoHome(where, i) {
        const c = where === "waste" ? waste[waste.length - 1] : tab[i][tab[i].length - 1]; if (!c) { return; }
        for (let f = 0; f < 4; f++) { if (canFound(c, found[f])) { sel = { where: where, i: i, k: where === "waste" ? waste.length - 1 : tab[i].length - 1 }; drop("found", f); return; } }
      }
      deal();
    }

    function scan() {
      injectStyle();
      document.querySelectorAll("[data-hce-game]").forEach(function (root) {
        if (root.hasAttribute("data-hce-wired")) { return; }
        root.setAttribute("data-hce-wired", "1");
        root.classList.add("hce-game");
        const which = root.getAttribute("data-hce-game");
        try { if (which === "minesweeper") { mountMinesweeper(root); } else if (which === "solitaire") { mountSolitaire(root); } } catch (e) { try { console.error("[hce-games]", e); } catch (err) {} }
      });
    }
    function install() {
      const api = ROOT.XLowe || ROOT.Harlowe;
      if (!api) { return false; }
      const prev = ROOT.__hceGamesScan;
      if (prev) { document.removeEventListener("xlowe:render", prev); if (typeof api.offRender === "function") { try { api.offRender(prev); } catch (e) {} } }
      ROOT.__hceGamesScan = scan;
      if (typeof api.onRender === "function") { api.onRender(scan); }
      document.addEventListener("xlowe:render", scan);
      scan();
      return true;
    }
    if (!install()) { let tries = 0; const timer = setInterval(function () { if (install() || ++tries > 120) { clearInterval(timer); } }, 250); }
    ROOT.HCE_GAMES = Object.freeze({ scan: scan });
  } catch (e) {
    try { console.error("HCE games failed to load", e); } catch (e2) {}
  }
})();
