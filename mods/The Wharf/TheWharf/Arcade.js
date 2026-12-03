(function () {
  "use strict";

  function api() { return window.XLowe || window.Harlowe || null; }

  function storyGet(name, fallback) {
    try {
      var a = api();
      var v = a && typeof a.variable === "function" ? a.variable(name) : undefined;
      return v === undefined || v === null ? fallback : v;
    } catch (e) { return fallback; }
  }

  function plain(value) {
    if (value instanceof Map) { var o = {}; value.forEach(function (v, k) { o[k] = plain(v); }); return o; }
    if (Array.isArray(value)) return value.map(plain);
    return value;
  }

  function gameInfo(game) {
    var all = plain(storyGet("$arcade_games", {})) || {};
    var g = all[game] || {};
    return { cabinet: String(g.cabinet || ""), title: String(g.title || game), deck: Array.isArray(g.deck) ? g.deck : [], keyboard: String(g.keyboard || "false"), score: String(g.score || "") };
  }

  function toStory(value) {
    if (Array.isArray(value)) return value.filter(function (v) { return v !== undefined && v !== null; }).map(toStory);
    if (value && typeof value === "object") {
      var out = new Map();
      Object.keys(value).forEach(function (k) {
        if (value[k] !== undefined && value[k] !== null) out.set(String(k), toStory(value[k]));
      });
      return out;
    }
    if (typeof value === "number" && !isFinite(value)) return 0;
    return value;
  }

  function storySet(name, value) {
    try { var a = api(); if (a && typeof a.variable === "function") a.variable(name, toStory(value)); } catch (e) {}
  }

  function storyGoto(passage) {
    try { var a = api(); if (a && typeof a.goto === "function") { a.goto(passage); return; } } catch (e) {}
    try { if (window.Harlowe && typeof window.Harlowe.goto === "function") window.Harlowe.goto(passage); } catch (e) {}
  }

  var STYLE = ".xcl-arcade-shell{position:fixed;inset:0;z-index:2147483000;width:100vw;height:100vh;overflow:hidden;background:#000}" +
    ".xcl-arcade-shell iframe{position:absolute;inset:0;display:block;width:100%;height:100%;border:0;background:#000}" +
    ".xcl-arcade-shell .xcl-arcade-msg{position:absolute;left:0;right:0;top:45%;text-align:center;color:#f0f8e6;font:700 18px Helvetica,Arial,sans-serif}";

  var current = null;

  function cab(file) { return new URL("img/dragonmods/wharf/arcade/cabinet/" + file, window.location.href).href; }

  function close(result) {
    if (!current) return;
    var c = current;
    current = null;
    window.removeEventListener("message", c.onMessage);
    if (c.url) { try { URL.revokeObjectURL(c.url); } catch (e) {} }
    if (c.shell) c.shell.remove();
    storySet("$arcade_result", {
      cabinet: c.cabinet,
      game: c.game,
      outcome: String(result.outcome || "left"),
      score: Number(result.score) || 0,
      scored: Number(result.score) >= 0 ? "true" : "false",
      screen: (result.screen || []).map(String),
      error: String(result.error || "")
    });
    var back = document.querySelector(".xcl-arcade-return tw-link, .xcl-arcade-return .enchantment-link, .xcl-arcade-return tw-expression[name='link']");
    if (back) { back.click(); return; }
    storyGoto(c.returnPassage);
  }

  function launch() {
    if (current) return;
    var game = String(storyGet("$arcade_game", ""));
    var info = gameInfo(game);
    var cabinet = info.cabinet || String(storyGet("$arcade_cabinet", "classics"));
    var beat = Number(storyGet("$arcade_beat", 0)) || 0;
    var returnPassage = String(storyGet("$arcade_return", "arcade lobby"));
    if (!document.getElementById("xcl-arcade-style")) {
      var st = document.createElement("style");
      st.id = "xcl-arcade-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }
    var shell = document.createElement("div");
    shell.className = "xcl-arcade-shell";
    var msg = document.createElement("div");
    msg.className = "xcl-arcade-msg";
    msg.textContent = "Powering up the cabinet...";
    shell.appendChild(msg);
    document.body.appendChild(shell);

    current = { cabinet: cabinet, game: game, returnPassage: returnPassage, shell: shell, url: null, frame: null, onMessage: null };
    var c = current;

    c.onMessage = function (event) {
      if (!c.frame || event.source !== c.frame.contentWindow) return;
      var data = event.data || {};
      if (data.source !== "xcl-arcade") return;
      if (data.type === "arcade:ready") {
        msg.remove();
        c.frame.contentWindow.postMessage({
          target: "xcl-arcade", type: "arcade:init", game: game, title: info.title, deck: info.deck, keyboard: info.keyboard,
          score: info.score === "xp" ? "" : info.score, beat: beat,
          screen: [cab(game + "Screen.jpg"), cab("Screen.jpg")],
          controls: [cab(game + "Controls.jpg"), cab("Controls.jpg")]
        }, "*");
        focus();
      }
      if (data.type === "arcade:result" || data.type === "arcade:exit") close(data);
    };
    window.addEventListener("message", c.onMessage);

    function focus() {
      try { c.frame.focus(); c.frame.contentWindow.focus(); } catch (e) {}
    }
    shell.addEventListener("pointerdown", focus);

    var src = new URL("img/dragonmods/wharf/arcade/bundles/" + cabinet + ".txt", window.location.href).href;
    fetch(src).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    }).then(function (html) {
      if (current !== c) return;
      c.url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
      var frame = document.createElement("iframe");
      frame.title = "Arcade cabinet";
      frame.setAttribute("allow", "autoplay; fullscreen");
      c.frame = frame;
      frame.addEventListener("load", focus);
      frame.src = c.url;
      shell.appendChild(frame);
    }).catch(function (e) {
      close({ outcome: "unavailable", error: e && e.message });
    });
  }

  window.ArcadeCart = { launch: launch, leave: function () { if (current && current.frame) current.frame.contentWindow.postMessage({ target: "xcl-arcade", type: "arcade:leave" }, "*"); } };
})();
