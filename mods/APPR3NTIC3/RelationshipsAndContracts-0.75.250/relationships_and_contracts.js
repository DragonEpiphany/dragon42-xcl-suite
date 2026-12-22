/* Relationships & Contracts 0.75.250 - JavaScript.
   GE.RC.status(id), .partners(), .end(id): set $rc_in, run the passage of the same name, return $rc_out as a plain object.
   GE.RC.on(type, fn) / off(type, fn): hear events ("*" for all): steady, breakup, moved in, moved out, signed, baby, feel.
   Below that: the phone apps (📜 Contracts, 💞 Partner, 💕 Us and Alexia's contract page), moved from Phone System Expanded in
   0.74.65. They add themselves to window.PSEPhoneApps, so they show only when Phone System Expanded is installed. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  W.GE = W.GE || {};
  var VERSION = "0.75.250";
  function H() { return W.XLowe || W.Harlowe; }
  function v(n, d) { try { var x = H().variable(n); return x === undefined || x === null ? d : x; } catch (e) { return d; } }
  function setv(n, x) { try { H().variable(n, x); } catch (e) {} }
  function toMap(o) { if (o instanceof Map || o === null || typeof o !== "object" || Array.isArray(o)) return Array.isArray(o) ? o.map(toMap) : o; var m = new Map(); Object.keys(o).forEach(function (k) { m.set(k, toMap(o[k])); }); return m; }
  function plain(x) { if (x instanceof Map) { var o = {}; x.forEach(function (val, k) { o[k] = plain(val); }); return o; } if (Array.isArray(x)) return x.map(plain); return x; }
  function run(passage, input) {
    setv("$rc_in", toMap(input || {}));
    try { var h = H(); if (h.displayPassage) h.displayPassage(passage); else if (h.execute) h.execute('(display:"' + passage + '")'); } catch (e) { return { status: "error", error: String(e && e.message || e) }; }
    return plain(v("$rc_out", new Map([["status", "off"]])));
  }
  var listeners = {};
  function emit() {
    var log = v("$rc_evlog", []); if (!Array.isArray(log)) return;
    var ev = log.length ? plain(log[log.length - 1]) : null; if (!ev) return;
    [ev.type, "*"].forEach(function (t) { (listeners[t] || []).slice().forEach(function (fn) { try { fn(ev); } catch (e) { if (W.console) console.warn("[Relationships & Contracts] listener failed", e); } }); });
  }
  W.GE.RC = {
    version: VERSION,
    status: function (id) { return run("rc status", { id: id }); },
    partners: function () { return run("rc partners", {}); },
    end: function (id) { return run("rc end", { id: id }); },
    on: function (t, fn) { (listeners[t] = listeners[t] || []).push(fn); return fn; },
    off: function (t, fn) { listeners[t] = (listeners[t] || []).filter(function (f) { return f !== fn; }); },
    events: function () { return plain(v("$rc_evlog", [])); },
    _emit: emit
  };
})();

/* 0.74.237 (player feedback): Lover's Contract terms that can't both be true are either-or now (ticking one unticks the other), and
   the considerations' labels follow the Who / On top picks, so they read right when you're the one it's done to, the girl, or the dom.
   Some get a short explanation underneath. Used by the partner panel and Alexia's page. Same rules as the passage "rc lc tfix". */
(function () {
  var W = window;
  function grp(k, who) {
    switch (k) {
      case "pill": return [["tell", "surprise"]];
      case "spank": return [["fun", "pun"], ["hand", "tools"]];
      case "exhib": return [["risky", "seen"]];
      case "open": return [["all", "dadt"]];
      case "breed": return [who === "her" ? ["bfher", "bfme"] : ["bfme", "bfher"]];
      case "breedf": return [["herpick", "youpick"]];
      case "cuck": return [["room", "watch", "tell"]];
      case "film": return [["priv", "xfans"]];
      case "sph": return [["priv", "girls"]];
    }
    return [];
  }
  /* 0.74.264: groups that must keep at least one ticked, with the one ticked when none is. Every either-or group but the baby
     factory (neither = no baby factory), plus dress-up's "At home" / "Out in public" (one or both). */
  function need(k, who) {
    switch (k) {
      case "pill": return [[["tell", "surprise"], "tell"]];
      case "spank": return [[["fun", "pun"], "fun"], [["hand", "tools"], "hand"]];
      case "exhib": return [[["risky", "seen"], "risky"]];
      case "open": return [[["all", "dadt"], "all"]];
      case "breedf": return [[["herpick", "youpick"], "herpick"]];
      case "cuck": return [[["room", "watch", "tell"], "tell"]];
      case "film": return [[["priv", "xfans"], "priv"]];
      case "sph": return [[["priv", "girls"], "priv"]];
      case "fem": return [[["home", "out"], "home"]];
    }
    return [];
  }
  function fix(k, cs, who) { var out = (cs || []).slice(); grp(k, who).forEach(function (g) { var on = g.filter(function (x) { return out.indexOf(x) >= 0; }); if (on.length > 1) out = out.filter(function (x) { return g.indexOf(x) < 0 || x === on[0]; }); }); need(k, who).forEach(function (n) { if (!n[0].some(function (x) { return out.indexOf(x) >= 0; })) out.push(n[1]); }); return out; }
  function mates(k, id) { var r = []; grp(k, "").forEach(function (g) { if (g.indexOf(id) >= 0) r = r.concat(g.filter(function (x) { return x !== id; })); }); return r; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* c: n (their name), p ("him"/"her"), alx, who ("me" = done to you, "her" = done to them, "both"), top ("her"/"you"/"switch"). */
  function lab(k, id, base, c) {
    var n = c.n || "them", he = c.p === "him" ? "he" : "she", him = c.p === "him" ? "him" : "her", his = c.p === "him" ? "his" : "her";
    var me = c.who === "me", her = c.who === "her", L = base, H = "";
    var pick = "Either-or: ticking one unticks the other. One of them always stays ticked.";
    if (k === "pill") {
      if (id === "tell") { L = me ? "Tell me what it is first" : her ? "Tell " + n + " what it is first" : "Say what it is first"; H = pick; }
      if (id === "surprise") { L = me ? "Surprise me" : her ? "Surprise " + n : "Surprise whoever takes it"; H = "No name, no hints. " + pick; }
      if (id === "nowork") L = me ? "Not on my workdays" : her ? "Not on " + n + "'s workdays" : "Not on workdays";
    } else if (k === "cuck") {
      if (id === "tell") { L = me ? "Not there: tell me about it after" : her ? "Not there: " + n + " hears about it after" : "Not there: the other one hears about it after"; H = "Pick one of these three: told after, watching, or in the room."; }
      if (id === "watch") L = me ? "I watch (from the door, or on video)" : her ? n + " watches (from the door, or on video)" : "The other one watches (from the door, or on video)";
      if (id === "room") L = me ? "I'm in the room, up close" : her ? n + "'s in the room, up close" : "The other one's in the room, up close";
      if (id === "picks") { L = me ? n + " picks who" : her ? "I pick who" : "Whoever goes out picks who"; H = "Unticked, " + (me ? "you pick for " + him : her ? n + " picks for you" : "the one staying home picks") + "."; }
      if (id === "girls") H = "The other person is always a girl.";
    } else if (k === "breed") {
      if (id === "bfme") { L = "Baby factory: me (" + n + " keeps me pregnant)"; H = "Only one of you can be the baby factory. Leave both unticked for no baby factory."; }
      if (id === "bfher") { L = "Baby factory: " + n + " (I keep " + him + " pregnant)"; H = "Only one of you can be the baby factory. Leave both unticked for no baby factory."; }
    } else if (k === "breedf") {
      if (id === "herpick") { L = n + " picks the guy"; H = pick; }
      if (id === "youpick") { L = "I pick the guy"; H = pick; }
    } else if (k === "swap") {
      if (id === "preg") { L = "Pregnancy: " + n + " brings the hypo"; H = "The hypo is a fertility shot. You'll be in " + his + " body, so you could end up pregnant."; }
      if (id === "chair") { L = "The chair and " + n + "'s questions"; H = "You're strapped into a chair and " + he + " asks you three questions. Your answers change how the night ends."; }
      if (id === "keep") H = "Otherwise it wears off by morning.";
      if (id === "sea") H = "At the motel, instead of at home.";
    } else if (k === "sph") {
      if (id === "priv") H = "Either private, or in front of friends. Ticking one unticks the other. One of them always stays ticked.";
      if (id === "girls") L = me ? "In front of " + n + "'s friends" : her ? "In front of my friends" : "In front of friends";
      if (id === "caged") L = me ? "Only while I'm caged" : her ? "Only while " + n + "'s caged" : "Only while caged";
    } else if (k === "fem") {
      if (id === "home") { L = "At home"; H = "Tick one or both. Both = at home and out in public. At least one stays ticked."; }
      if (id === "out") { L = "Out in public"; H = "Tick one or both. Both = at home and out in public. At least one stays ticked."; }
    } else if (k === "spank") {
      if (id === "pun") H = "Only when someone earned it. " + pick;
      if (id === "fun") H = "Punishment, or just because. " + pick;
      if (id === "hand") H = pick;
      if (id === "tools") H = "A hairbrush, a spoon, a paddle. " + pick;
    } else if (k === "exhib") {
      if (id === "risky") H = "Somewhere you could get caught, but nobody actually sees. " + pick;
      if (id === "seen") H = "Somebody really sees. Word can get around. " + pick;
      if (id === "looksy") H = me || !her ? "Your Looksy page counts: lewd and nude posts are on the contract, not behind " + n + "'s back." : "Posting on Looksy counts as showing off.";
    } else if (k === "open") {
      if (id === "all") H = "Every date gets told, the next day. " + pick;
      if (id === "dadt") H = "Nobody asks, nobody tells. " + pick;
    } else if (k === "film") {
      if (id === "faces") H = "Your faces show on camera. Unticked, the camera keeps faces out of the shot.";
      if (id === "priv") H = "Stays on your phones. Never posted anywhere. " + pick;
      if (id === "xfans") H = "Clips can go up on X-Fans. With faces on, people can recognize you (reputation). " + pick;
      if (id === "del") H = "Either of you can ask for a clip to be deleted.";
    } else if (k === "ptw") {
      if (id === "anytime") { L = me ? n + " can use it any evening at home" : her ? "Any evening at home (only works for a word in your head)" : "Any evening at home, not just contract nights"; H = "Living together: now and then " + he + " just says it in the kitchen. How often is in Mod Options (Relationships & Contracts, Advanced)."; }
      if (id === "sex") H = "While someone's under, it can end in bed.";
      if (id === "obey") H = "Kneel, fetch, say nice things. Nothing that leaves the room.";
      if (id === "forget") H = "Ticked: whoever was under remembers lying down and nothing after. Unticked: it comes back like a dream.";
      if (id === "safe") H = "Saying the contract's safeword (or \"red\") during the install brings you straight back up.";
    } else if (k === "fogkeep") {
      if (id === "drink") H = "Sweet, fizzy and pink. Nothing in it but sugar and suggestion.";
      if (id === "video") H = "The sparkly, giggly video on the TV (with the ARN media pack, you see the clip).";
      if (id === "outfit") L = me ? "I dress the part (pink, short)" : her ? n + " dresses the part (pink, short)" : "Dress the part (pink, short)";
      if (id === "talk") H = "Giggles, \"like\" every few words, nothing longer than two syllables. Slip, lose a kiss.";
      if (id === "pet") { L = me ? n + " gives me a bimbo pet name" : her ? "I give " + n + " a bimbo pet name" : "A bimbo pet name"; H = "Bubbles, Sprinkles, Glitter..."; }
      if (id === "pub") H = "The next day you go out like that, still giggly.";
      if (id === "long") H = "Three days of −2 Intellect instead of two.";
    } else if (k === "slow") {
      if (id === "steps") H = "Of the rows you both ticked, the ones done to you open in three steps (unticked rows stay off whatever step you are on). 1: dress-up, pills, spanking, bondage. 2: strap-on, cage, small-penis teasing, Hypno VR (the headset), being seen, filming, Blue, clone play. 3: harsh femdom, nanomachines, cuckolding, the bull, body swap, Bimbo Keeper, the trigger word, blended tech. The next step opens after a few contract nights (4, then 9 more), while your score is 40 or more. A row whose How often is Often opens one step early. Unticked: everything you both signed is open from the start.";
      if (id === "crawl") H = "Twice as many nights between steps. Needs One step at a time.";
      if (id === "talk") { L = "Talk first: pills and shrinking"; H = "Only if you both ticked a pill, Hypno VR, nanomachine, cage or size row. Before the first of those nights, " + n + " sits down with you and goes through every kind of pill (that list becomes your pill hard-nos) and, as a guy, what shrinking is okay: never, only if it comes back, or anything."; }
      if (id === "soft") H = "A no to a contract row is always forgiven, no sleeping attacks, " + (c.alx ? "her punishments are a talk, " : "") + "no misreads, a keyholder lets you out more often, and getting caught breaking the X-Fans rule ends in a talk, not a spanking.";
      if (id === "claim") H = "The femdoms who text you orders, tribute and walks, and the Coven group chat, back off. " + n + " is the only one who gets to.";
    } else if (k === "work") {
      if (id === "clients") H = "Only paying clients at work are \"just work\". A free hookup is still cheating.";
      if (id === "noreg") H = "Nobody gets to become a regular client.";
      if (id === "cut") { L = me ? n + " gets a cut of what I make" : her ? "I get a cut of what " + n + " makes" : "Whoever isn't working gets a cut"; if (c.alx && !her) H = "$20 on the days you work."; }
    }
    return { l: L, h: H };
  }
  function ctxOf(box) {
    var root = box.closest(".alxlc-pgin") || box.closest(".ax-note") || document, w = box.querySelector(".rc-lct") ? box : root;
    var sel = function (nm) { var x = root.querySelector("input[name$='-" + nm + "']:checked"); return x ? x.value : ""; };
    var d = (root.querySelector(".rc-lct") || {}).dataset || {};
    return { root: root, k: d.lck || "", c: { n: d.lcn || "", p: d.lcp || "her", alx: d.lca === "1", who: sel("who") || "both", top: sel("top") || "switch" } };
  }
  function relabel(root, k, c) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-lcl]"), function (s) { var id = s.getAttribute("data-lcl"), r = lab(k, id, s.getAttribute("data-lcb") || s.textContent, c); s.textContent = r.l; var hh = root.querySelector("[data-lch='" + id + "']"); if (hh) hh.textContent = r.h; });
  }
  function block(k, cd, cs, who, top, nm, attr, alx) {
    var c = { n: nm.her || "them", p: nm.herp || "her", alx: !!alx, who: who, top: top }, on = fix(k, cs, who);
    var note = grp(k, who).length ? "<div style='opacity:.6;font-size:11px;margin:2px 0 4px'>Some of these are either-or: ticking one unticks the other, and one of them always stays ticked (clicking the ticked one does nothing).</div>" : need(k, who).length ? "<div style='opacity:.6;font-size:11px;margin:2px 0 4px'>At least one of At home / Out in public stays ticked.</div>" : "";
    return "<div class='ax-sec'>Considerations</div><div class='rc-lct' data-lck='" + esc(k) + "' data-lcn='" + esc(c.n) + "' data-lcp='" + esc(c.p) + "' data-lca='" + (alx ? "1" : "0") + "'>" + note +
      cd.map(function (x) { var r = lab(k, x[0], x[1], c);
        return "<label style='display:flex;gap:8px;align-items:flex-start;margin:6px 0;cursor:pointer'><input type='checkbox' " + attr + "='" + esc(x[0]) + "'" + (on.indexOf(x[0]) >= 0 ? " checked" : "") + " style='margin:3px 0 0;width:18px;min-width:18px;height:18px;flex:0 0 18px;appearance:auto;-webkit-appearance:checkbox;display:inline-block'><span style='flex:1'><span data-lcl='" + esc(x[0]) + "' data-lcb='" + esc(x[1]) + "'>" + esc(r.l) + "</span><span data-lch='" + esc(x[0]) + "' style='display:block;opacity:.7;font-size:12px'>" + esc(r.h) + "</span></span></label>"; }).join("") + "</div>";
  }
  /* 0.75.121: How often (every row's terms) and the Slow burn status line. */
  function wtBlock(name, cur) {
    var r = function (val, label) { return "<label style='display:inline-flex;gap:5px;align-items:center;margin:3px 10px 3px 0;cursor:pointer'><input type='radio' name='" + name + "' value='" + val + "'" + (cur === val ? " checked" : "") + " style='appearance:auto;-webkit-appearance:radio;width:16px;height:16px'> " + label + "</label>"; };
    return "<div class='ax-sec'>How often</div>" + r("fav", "⭐ Often") + r("", "Normal") + r("rare", "🐢 Rarely") + "<div style='opacity:.6;font-size:11px;margin:0 0 4px'>How often this row comes up on contract nights, morning surprises and in bed. Often: about 2.5 times as often" + "; Rarely: about a third.</div>";
  }
  function sbLine(id, on) {
    if (!on) return "";
    try { var h = W.XLowe || W.Harlowe; h.variable("$rc_sb_id", id); h.execute('(display:"rc sb status")'); var t = h.variable("$rc_sb_txt"); t = t == null ? "" : String(t);
      return t ? "<div class='ax-note' style='font-size:12px;opacity:.85;margin-top:6px'>🕯️ " + String(t).replace(/[&<>"']/g, function (x) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[x]; }) + "</div>" : ""; } catch (e) { return ""; }
  }
  W.RC_LCT = { grp: grp, need: need, fix: fix, lab: lab, block: block, wt: wtBlock, sb: sbLine };
  if (!W.__rcLctBound && typeof document !== "undefined") {
    W.__rcLctBound = true;
    document.addEventListener("change", function (e) {
      var t = e.target; if (!t || !t.closest) return;
      var wrap = t.closest(".alxlc-pgin") || t.closest(".ax-note"); if (!wrap) return; var lct = wrap.querySelector(".rc-lct"); if (!lct) return;
      var k = lct.dataset.lck || "", x = ctxOf(lct);
      if (t.type === "checkbox" && lct.contains(t) && t.checked) {
        var id = t.getAttribute("data-cklc-tc") || t.getAttribute("data-alxlc-tc") || "";
        mates(k, id).forEach(function (m) { var o = lct.querySelector("input[data-cklc-tc='" + m + "'],input[data-alxlc-tc='" + m + "']"); if (o) o.checked = false; });
      }
      if (t.type === "checkbox" && lct.contains(t) && !t.checked) {
        /* 0.74.264: the last ticked box of a must-pick group can't be unticked. */
        var id2 = t.getAttribute("data-cklc-tc") || t.getAttribute("data-alxlc-tc") || "";
        need(k, x.c.who).forEach(function (n) { if (n[0].indexOf(id2) < 0) return; var any = n[0].some(function (m) { var o = lct.querySelector("input[data-cklc-tc='" + m + "'],input[data-alxlc-tc='" + m + "']"); return o && o.checked; }); if (!any) t.checked = true; });
      }
      if (t.type === "radio") relabel(lct, k, x.c);
    }, true);
  }
})();

/* (Moved from Crimes & Karma in 0.72.70.) 0.72.47: dating, D2: the "📜 Contracts" app (Phone System Expanded) — a Lover's Contract with your partner(s). Every action goes
   through the passage "pse lc do" ($pse_lc_req). Works on whichever going-steady system runs (see "pse dt load"). */
(function () {
  try {
    const H = () => window.XLowe || window.Harlowe;
    function plain(x) { if (x instanceof Map) { const o = {}; x.forEach((val, k) => { o[k] = plain(val); }); return o; } if (Array.isArray(x)) return x.map(plain); return x; }
    function v(n) { try { return plain(window.Harlowe.variable(n)); } catch (e) { return undefined; } }
    function setv(n, x) { try { window.Harlowe.variable(n, x); } catch (e) {} }
    function toMap(x) { if (Array.isArray(x)) return x.map(toMap); if (x && typeof x === "object" && !(x instanceof Map)) { const m = new Map(); Object.keys(x).forEach(k => m.set(k, toMap(x[k]))); return m; } return x; }
    function run(code) { try { H().execute(code); return true; } catch (e) { console.warn("[Phone System Expanded] contracts", e); return false; } }
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
    const PC = [["mind", "🧠", "Mind & will"], ["bimbo", "💖", "Bimbo"], ["libido", "🔥", "Libido & cravings"], ["fertility", "🍼", "Fertility"], ["show", "👀", "Showing off"], ["shrink", "📏", "Shrinking"], ["soft", "💪", "Going soft"], ["long", "⏳", "Long stays"], ["strings", "🔗", "Strings attached"], ["extreme", "☠️", "Extreme"]];
    let sel = "", msg = "", pills = false, rowOpen = "", petOpen = false;
    /* 0.72.66: terms panels (Who, On top, considerations) and pet names + safeword, for every partner. */
    function radio(name, val, on, label) { return "<label style='display:inline-flex;gap:5px;align-items:center;margin:3px 10px 3px 0;cursor:pointer'><input type='radio' name='" + name + "' value='" + esc(val) + "'" + (on ? " checked" : "") + " style='appearance:auto;-webkit-appearance:radio;width:16px;height:16px'> " + label + "</label>"; }
    function cbox(attr, on, label) { return "<label style='display:flex;gap:8px;align-items:flex-start;margin:6px 0;cursor:pointer'><input type='checkbox' " + attr + (on ? " checked" : "") + " style='margin:3px 0 0;width:18px;min-width:18px;height:18px;flex:0 0 18px;appearance:auto;-webkit-appearance:checkbox;display:inline-block'><span style='flex:1'>" + label + "</span></label>"; }
    function rowPanel(id, k, lc, rows, th) {
      setv("$pse_lc_id", id); run('(display:"pse lc tdefs")(display:"pse lc names")');
      const cd = (v("$pse_lc_cd") || {})[k] || [], def = (v("$pse_lc_cdef") || {})[k] || [], nm = v("$pse_lc_nm") || {}, band = nm.band || "mid";
      const r = rows.find(x => x.k === k) || { n: k, e: "" }; const t = (lc.terms || {})[k]; const set = !!(t && t.set);
      const who = set ? t.who : band === "sub" ? "me" : band === "dom" ? "her" : "both", top = set ? t.top : band === "sub" ? "her" : band === "dom" ? "you" : "switch", cs = set ? (t.c || []) : def;
      const you = esc(nm.you || "You") + " " + esc(nm.youi || ""), her = esc(nm.her || "Them") + " " + esc(nm.heri || "");
      return "<div class='ax-note' style='border-radius:10px;padding:8px 10px;background:" + th + "'><b>" + esc(r.e) + " " + esc(r.n) + "</b><br><span style='opacity:.75;font-size:12px'>" + (set ? "Your terms for this one." : "Not saved yet: this is only a suggestion, from who's in charge. Change anything, then press Save.") + "</span>" +
        (k === "slow" ? "<div class='ax-note' style='opacity:.75;font-size:12px'>" + esc(nm.her || "They") + " sets the pace with you. Pick what Slow burn means for you two.</div><div class='ax-note' style='opacity:.75;font-size:12px;margin-top:4px'>Slow burn never adds anything to your contract and never pushes a row you left unticked. It only works on rows you both already ticked: the bigger ones wait their turn, then open by themselves. Rows done only to " + esc(nm.herp || "them") + ", and rows not named below (praise, breeding, seeing others, work...), are never held back.</div><input type='radio' name='cklc-who' value='me' checked style='display:none'><input type='radio' name='cklc-top' value='her' checked style='display:none'>" + (window.RC_LCT ? window.RC_LCT.sb(id, true) : "") : k === "sqbull" ? "<div class='ax-sec'>Who it's done to</div><div class='ax-note' style='opacity:.75;font-size:12px'>Always you: " + esc(nm.her || "They") + " books the bull, runs the night, and you stand beside him. Nothing to pick here.</div><input type='radio' name='cklc-who' value='me' checked style='display:none'><input type='radio' name='cklc-top' value='her' checked style='display:none'>" : k === "blue" ? "<div class='ax-sec'>Who takes it</div><div class='ax-note' style='opacity:.75;font-size:12px'>Always " + esc(nm.her || "them") + ": the Blue makes a girl a guy for a while. On top decides who leads in bed with him.</div><input type='radio' name='cklc-who' value='her' checked style='display:none'>" : k === "open" ? "<div class='ax-sec'>Who can see other people</div><div class='ax-note' style='opacity:.75;font-size:12px'>Both of you. This one always goes both ways.</div>" : k === "cuck" ? "<div class='ax-sec'>Who sees someone else</div>" + radio("cklc-who", "me", who === "me", esc(nm.her || "They") + " sees others, you watch") + radio("cklc-who", "both", who === "both", "Either of us") + radio("cklc-who", "her", who === "her", "You see others, " + esc(nm.her || "They") + " watches") : "<div class='ax-sec'>Who it's done to</div>" + radio("cklc-who", "me", who === "me", "On me (" + you + ")") + radio("cklc-who", "both", who === "both", "Both of us") + radio("cklc-who", "her", who === "her", "On " + esc(nm.herp || "them") + " (" + her + ")")) +
        (k === "slow" ? "" : (k === "sqbull" ? "" : "<div class='ax-sec'>Who's on top</div>" + radio("cklc-top", "her", top === "her", her) + radio("cklc-top", "you", top === "you", you) + radio("cklc-top", "switch", top === "switch", "🔄 Switch")) + (window.RC_LCT && window.RC_LCT.wt ? window.RC_LCT.wt("cklc-wt", set ? (t.wt || "") : "") : "")) +
        (cd.length ? (window.RC_LCT ? window.RC_LCT.block(k, cd, cs, who, top, nm, "data-cklc-tc", false) : "<div class='ax-sec'>Considerations</div>" + cd.map(c => cbox("data-cklc-tc='" + esc(c[0]) + "'", cs.indexOf(c[0]) >= 0, esc(c[1]))).join("")) : "") +
        "<button class='ax-btn ax-big' data-cklc-tok='" + esc(k) + "' style='width:100%;margin-top:8px'>✍ Save these terms</button> <button class='ax-btn' data-cklc-pclose='1' style='width:100%;margin-top:4px'>Back</button></div>";
    }
    function petPanel(id, lc, th) {
      setv("$pse_lc_id", id); run('(display:"pse lc tdefs")(display:"pse lc band")');
      const band = v("$pse_lc_band") || "mid", pet = lc.pet || {}, day = Number(v("$day")) || 0;
      const pick = (arr, n, seed) => { const a = arr.slice(); let x = seed; for (let i = a.length - 1; i > 0; i--) { x = (x * 9301 + 49297) % 233280; const j = Math.floor(x / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
      const mine = pick(v("$pse_lc_petme") || v(band === "sub" ? "$pse_lc_petsub" : band === "dom" ? "$pse_lc_petdom" : "$pse_lc_petmid") || [], 10, day + 1), theirs = pick(v("$pse_lc_pether") || v(band === "sub" ? "$pse_lc_petdom" : band === "dom" ? "$pse_lc_petsub" : "$pse_lc_petmid") || [], 10, day + 7), safes = pick(v("$pse_lc_safes") || [], 10, day + 3);
      const field = (fid, cur, list) => "<div style='display:flex;gap:6px;align-items:center;margin:4px 0;flex-wrap:wrap'><select data-cklc-psel='" + fid + "'><option value=''>(none)</option>" + list.map(p => "<option" + (p === cur ? " selected" : "") + ">" + esc(p) + "</option>").join("") + "<option value='__type'" + (cur && list.indexOf(cur) < 0 ? " selected" : "") + ">Type my own…</option></select><input type='text' maxlength='30' data-cklc-ptxt='" + fid + "' placeholder='type it' value='" + esc(cur && list.indexOf(cur) < 0 ? cur : "") + "' style='width:9em'></div>";
      return "<div class='ax-note' style='border-radius:10px;padding:8px 10px;background:" + th + "'><b>💬 Pet names & safeword</b><br><span style='opacity:.75;font-size:12px'>Optional. Pick one, type your own, or leave it at (none).</span>" +
        "<div class='ax-sec'>What they call you</div>" + field("you", pet.you || "", mine) + "<div class='ax-sec'>What you call them</div>" + field("her", pet.her || "", theirs) + "<div class='ax-sec'>Safeword</div>" + field("safe", lc.safe || "", safes) +
        "<button class='ax-btn ax-big' data-cklc-petok='1' style='width:100%;margin-top:8px'>✍ Save</button> <button class='ax-btn' data-cklc-pclose='1' style='width:100%;margin-top:4px'>Back</button></div>";
    }
    /* 0.72.69: Alexia (Alexia Revenge Nights) has a tab here too, once your contract with her is signed. Her tab is drawn by that mod. */
    const AX = () => { const a = window.ALXREV_LC_APP; try { return a && a.has && a.has() ? a : null; } catch (e) { return null; } };
    function partners() { run('(display:"pse dt who")'); const S = v("$pse_dt_S") || {}; const l = (v("$pse_dt_ids") || []).map(id => Object.assign({ id: id }, S[id] || {})); if (AX()) l.unshift({ id: "alexia", name: "Alexia", alx: true }); return l; }
    function req(o) { setv("$pse_lc_req", toMap(o)); run('(display:"pse lc do")'); msg = String(v("$pse_lc_msg") || ""); }
    const apps = (window.PSEPhoneApps = window.PSEPhoneApps || []);
    const app = {
      id: "ck-lc", icon: "📜", label: "Contracts",
      /* 0.75.234: the phone's Back button closes an open row, the pet names or the pill list first */
      onBack: api => { if (sel === "alexia" && AX()) return AX().onBack ? AX().onBack(api) : false; if (!pills && !rowOpen && !petOpen) return false; pills = false; rowOpen = ""; petOpen = false; api.rerender(); return true; },
      show: () => { try { run('(display:"pse dt load")'); return (v("$pse_dt_on") === true || !!AX()) && partners().length > 0; } catch (e) { return false; } },
      render: api => {
        const th = ((api && api.theme) || {}).them || "rgba(255,255,255,.10)";
        const ps = partners(); if (!ps.length) return "<div class='ax-note'>No partner yet.</div>";
        if (!ps.some(p => p.id === sel)) sel = ps[0].id;
        const p = ps.find(x => x.id === sel); const lc = p.lc || {}; const day = Number(v("$day")) || 0;
        run('(display:"pse lc rows")'); const rows = v("$pse_lc_rows") || []; const nm = esc(p.name || "Them");
        /* 0.75.250: .alxnano is always at least one screen high. On Alexia's tab this box only holds the name tabs (or nothing) and her
           page follows it, so it pushed her contract a whole screen down. It takes only the height it needs there. */
        let h = "<div class='alxnano'" + (p.alx && AX() ? " style='min-height:0'" : "") + ">" + (msg ? "<div class='ax-note' style='margin-bottom:6px'>" + esc(msg) + "</div>" : "");
        if (ps.length > 1) h += "<div style='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px'>" + ps.map(x => { const xl = x.lc || {}, np = (xl.pend || []).length; /* 0.75.33: 💬 = something to talk about, ✍ = not signed yet, on every tab */ return "<button class='ax-btn' data-cklc-sel='" + esc(x.id) + "'" + (x.id === sel ? " style='font-weight:700'" : "") + ">" + esc(x.name || x.id) + (x.alx ? "" : (!xl.signed ? " ✍" : np ? " 💬" + np : "")) + "</button>"; }).join("") + "</div>";
        if (p.alx && AX()) return h + "</div>" + AX().render(api);
        if (rowOpen) { run('(display:"pse lc rows")'); return h + rowPanel(sel, rowOpen, lc, v("$pse_lc_rows") || [], th) + "</div>"; }
        if (petOpen) return h + petPanel(sel, lc, th) + "</div>";
        if (pills) {
          const no = lc.pno || [];
          h += "<div class='ax-note' style='border-radius:10px;padding:8px 10px;background:" + th + "'><b>💊 Pill hard-nos with " + nm + "</b><br><span style='opacity:.75;font-size:12px'>Groups " + nm + " can never pick for you.</span>";
          PC.forEach(c => { h += "<label style='display:flex;gap:8px;margin:6px 0'><input type='checkbox' data-cklc-pk='" + c[0] + "'" + (no.indexOf(c[0]) >= 0 ? " checked" : "") + "> " + c[1] + " " + c[2] + "</label>"; });
          return h + "<button class='ax-btn ax-big' data-cklc-pok='1' style='width:100%;margin-top:6px'>Save</button> <button class='ax-btn' data-cklc-pclose='1' style='width:100%;margin-top:4px'>Back</button></div></div>";
        }
        if (!lc.signed) {
          h += "<div class='ax-note' style='border-radius:10px;padding:8px 10px;background:" + th + "'>📜 <b>A Lover's Contract with " + nm + "</b><br><span style='opacity:.75'>Check what you're into. They'll go over it and answer: what's checked on <b>both</b> sides is what happens.</span></div>";
          rows.forEach(r => { h += "<label title='" + esc(r.d) + "' style='display:flex;gap:8px;align-items:flex-start;margin:5px 0'><input type='checkbox' data-cklc-row='" + esc(r.k) + "'><span>" + (r.t === "them" ? "🟪" : r.t === "you" ? "🟦" : "⬜") + " " + esc(r.e) + " " + esc(r.n) + "<br><span style='opacity:.6;font-size:11px'>" + esc(r.d) + "</span></span></label>"; });
          h += "<label style='display:block;margin:6px 0'><input type='checkbox' data-cklc-kinky='1'> Kinky (leave empty for Sweet)</label><label style='display:block;margin:6px 0'><input type='checkbox' data-cklc-kids='1'> Children? (check for yes)</label>";
          return h + "<button class='ax-btn ax-big' data-cklc-sign='1' style='width:100%;padding:8px'>✍ Send it to " + nm + "</button></div>";
        }
        const you = lc.you || {}, them = lc.them || {}, asked = Number(lc.req) === day, pend = lc.pend || [];
        h += "<div class='ax-note' style='border-radius:10px;padding:8px 10px;background:" + th + "'>📜 <b>Lover's Contract with " + nm + "</b><br><span style='opacity:.75'>Signed day " + esc(lc.day) + ". Style: <b>" + (lc.kinky ? "Kinky" : "Sweet") + "</b> <button class='ax-btn' data-cklc-op='style' style='font-size:11px;padding:1px 5px'>✍</button> · Children: <b>" + (lc.kids ? "yes" : "no") + "</b> <button class='ax-btn' data-cklc-op='kids' style='font-size:11px;padding:1px 5px'>✍</button></span></div>" + (window.RC_LCT && window.RC_LCT.sb ? window.RC_LCT.sb(sel, !!((lc.you || {}).slow && (lc.them || {}).slow)) : "");
        pend.forEach(q => { const r = rows.find(x => x.k === q.k) || { e: "", n: q.k };
          if (q.kind === "tobj") { h += "<div class='ax-note'>💬 " + nm + " doesn't like your terms for <b>" + esc(r.e + " " + r.n) + "</b>: <button class='ax-btn' data-cklc-tobj='" + esc(q.k) + "' data-ch='mid'>🤝 Meet in the middle</button> <button class='ax-btn' data-cklc-tobj='" + esc(q.k) + "' data-ch='hers'>Let " + nm + " have it</button> <button class='ax-btn' data-cklc-tobj='" + esc(q.k) + "' data-ch='keep'>💋 Keep yours (Charm 9)</button></div>"; return; }
          if (q.kind === "want") h += "<div class='ax-note'>💭 " + nm + " would love <b>" + esc(r.e + " " + r.n) + "</b>. <button class='ax-btn' data-cklc-want='" + esc(q.k) + "' data-how='yes'>✔ Yes</button> <button class='ax-btn' data-cklc-want='" + esc(q.k) + "' data-how='maybe' title='They ask again in a week or so'>🤔 Not sure</button> <button class='ax-btn' data-cklc-want='" + esc(q.k) + "' data-how='firm' title='They never ask about it again, unless you change that row yourself'>✋ Firm no</button></div>";
          else h += "<div class='ax-note'>💬 " + nm + " wants to talk about <b>" + esc(r.e + " " + r.n) + "</b> (" + (q.kind === "no" ? "11" : "9") + "): <button class='ax-btn' data-cklc-arg='" + esc(q.k) + "' data-stat='charm'>💋 Charm</button> <button class='ax-btn' data-cklc-arg='" + esc(q.k) + "' data-stat='intellect'>🧠 Intellect</button> <button class='ax-btn' data-cklc-arg='" + esc(q.k) + "' data-stat='fitness'>💪 Fitness</button></div>"; });
        h += "<div style='display:grid;grid-template-columns:1fr auto auto auto;gap:4px 8px;align-items:center;margin-top:6px'><b style='font-size:11px;opacity:.7'>Kink</b><b style='font-size:11px;opacity:.7'>You</b><b style='font-size:11px;opacity:.7'>" + nm + "</b><span></span>";
        const firm = lc.firm || {};
        rows.forEach(r => { const y = !!you[r.k], s = !!them[r.k];
          h += "<span title='" + esc(r.d) + "'>" + (r.t === "them" ? "🟪" : r.t === "you" ? "🟦" : "⬜") + " " + esc(r.e) + " " + esc(r.n) + "</span><span style='text-align:center'>" + (y ? "✔️" : firm[r.k] ? "<span title='Firm no: they will not ask about this again unless you change it yourself'>✋</span>" : "<span style='opacity:.35'>✖</span>") + "</span><span style='text-align:center'>" + (s ? "✔️" : "<span style='opacity:.35'>✖</span>") + "</span><span>" + (asked || pend.some(q => q.k === r.k) ? "" : "<button class='ax-btn' data-cklc-ask='" + esc(r.k) + "' style='font-size:11px;padding:2px 6px'>" + (y ? "✍ Take off" : "✍ Ask") + "</button>") + ((y && s) ? " <button class='ax-btn' data-cklc-terms='" + esc(r.k) + "' title='Terms' style='font-size:11px;padding:2px 7px'>" + (((lc.terms || {})[r.k] || {}).set ? "›" : "› ✨") + "</button>" : "") + "</span>"; });
        h += "</div><button class='ax-btn ax-big' data-cklc-pet='1' style='display:block;width:100%;margin:8px 0 0;padding:8px'>💬 Pet names & safeword ›</button><div class='ax-note' style='opacity:.6;font-size:11px'>› opens a row's terms. ✨ = not set yet (works both ways).</div><button class='ax-btn ax-big' data-cklc-pills='1' style='display:block;width:100%;margin:8px 0 4px;padding:8px'>💊 Pill hard-nos" + ((lc.pno || []).length ? " (" + lc.pno.length + ")" : "") + " ›</button>";
        return h + (asked ? "<div class='ax-note' style='opacity:.7'>You asked for a change today. One a day.</div>" : "") + "</div>";
      },
      mounted: (scr, api) => { if (sel === "alexia" && AX() && AX().mounted) AX().mounted(scr, api); },
      onClick: (e, api) => {
        const t = e.target.closest ? e.target : null; if (!t) return false; const rr = () => { if (api && api.rerender) api.rerender(); };
        const c = q => t.closest(q);
        if (c("[data-cklc-sel]")) { sel = c("[data-cklc-sel]").dataset.cklcSel; msg = ""; pills = false; rowOpen = ""; petOpen = false; rr(); return true; } /* 0.75.33: a row's terms or the pet-name panel no longer stays open when you switch to another partner */
        if (sel === "alexia" && AX()) return AX().onClick(e, api);
        if (c("[data-cklc-sign]")) { const scr = document.querySelector("#pseph .ax-scr") || document; const ks = Array.from(scr.querySelectorAll("[data-cklc-row]")).filter(x => x.checked).map(x => x.dataset.cklcRow);
          const kin = !!(scr.querySelector("[data-cklc-kinky]") || {}).checked, kid = !!(scr.querySelector("[data-cklc-kids]") || {}).checked;
          req({ id: sel, op: "sign", rows: ks.join(","), kinky: kin, kids: kid }); rr(); return true; }
        if (c("[data-cklc-arg]")) { const b = c("[data-cklc-arg]"); req({ id: sel, op: "argue", k: b.dataset.cklcArg, stat: b.dataset.stat }); rr(); return true; }
        if (c("[data-cklc-want]")) { const b = c("[data-cklc-want]"); req({ id: sel, op: "want", k: b.dataset.cklcWant, how: b.dataset.how || "firm", yes: b.dataset.how === "yes" }); rr(); return true; }
        if (c("[data-cklc-ask]")) { req({ id: sel, op: "ask", k: c("[data-cklc-ask]").dataset.cklcAsk }); rr(); return true; }
        if (c("[data-cklc-op]")) { req({ id: sel, op: c("[data-cklc-op]").dataset.cklcOp }); rr(); return true; }
        if (c("[data-cklc-pills]")) { pills = true; msg = ""; rr(); return true; }
        if (c("[data-cklc-pclose]")) { pills = false; rowOpen = ""; petOpen = false; rr(); return true; }
        if (c("[data-cklc-terms]")) { rowOpen = c("[data-cklc-terms]").dataset.cklcTerms; msg = ""; rr(); return true; }
        if (c("[data-cklc-pet]")) { petOpen = true; msg = ""; rr(); return true; }
        if (c("[data-cklc-tobj]")) { const b = c("[data-cklc-tobj]"); req({ id: sel, op: "tobj", k: b.dataset.cklcTobj, choice: b.dataset.ch }); rr(); return true; }
        if (c("[data-cklc-tok]")) { const scr = document.querySelector("#pseph .ax-scr") || document; const q = sq => { const x = scr.querySelector(sq); return x ? x.value : ""; };
          const cs = Array.from(scr.querySelectorAll("[data-cklc-tc]")).filter(x => x.checked).map(x => x.dataset.cklcTc);
          setv("$pse_lc_req", toMap({ id: sel, op: "terms", k: c("[data-cklc-tok]").dataset.cklcTok, who: q("input[name=cklc-who]:checked"), top: q("input[name=cklc-top]:checked"), wt: q("input[name=cklc-wt]:checked"), c: cs.join(",") })); run('(display:"pse lc terms do")'); msg = String(v("$pse_lc_msg") || ""); rowOpen = ""; rr(); return true; }
        if (c("[data-cklc-petok]")) { const scr = document.querySelector("#pseph .ax-scr") || document;
          const val = fid => { const se = scr.querySelector("[data-cklc-psel='" + fid + "']"), tx = scr.querySelector("[data-cklc-ptxt='" + fid + "']"); const sv = se ? se.value : "", tv = tx ? tx.value.trim() : ""; return tv ? tv : (sv === "__type" ? "" : sv); };
          setv("$pse_lc_req", toMap({ id: sel, op: "pet", you: val("you"), her: val("her") })); run('(display:"pse lc terms do")'); const m1 = String(v("$pse_lc_msg") || "");
          setv("$pse_lc_req", toMap({ id: sel, op: "safe", w: val("safe") })); run('(display:"pse lc terms do")'); msg = m1 + " " + String(v("$pse_lc_msg") || ""); petOpen = false; rr(); return true; }
        if (c("[data-cklc-tc]") || c("input[name=cklc-who]") || c("input[name=cklc-top]") || c("[data-cklc-psel]") || c("[data-cklc-ptxt]")) return false;
        if (c("[data-cklc-pok]")) { const scr = document.querySelector("#pseph .ax-scr") || document; const ks = Array.from(scr.querySelectorAll("[data-cklc-pk]")).filter(x => x.checked).map(x => x.dataset.cklcPk); req({ id: sel, op: "pno", list: ks.join(",") }); pills = false; rr(); return true; }
        return false;
      }
    };
    const i = apps.findIndex(a => a && a.id === app.id); if (i >= 0) apps[i] = app; else apps.push(app);
  } catch (e) { try { console.error("[Phone System Expanded] contracts app:", e); } catch (e2) {} }
})();

/* 0.72.53: dating, D8: the "💞 Partner" app — everything about you and your partner(s) at a glance (read-only). */
(function () {
  try {
    const H = () => window.XLowe || window.Harlowe;
    function plain(x) { if (x instanceof Map) { const o = {}; x.forEach((val, k) => { o[k] = plain(val); }); return o; } if (Array.isArray(x)) return x.map(plain); return x; }
    function v(n) { try { return plain(window.Harlowe.variable(n)); } catch (e) { return undefined; } }
    function run(code) { try { H().execute(code); return true; } catch (e) { return false; } }
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
    const num = (x, d) => (typeof x === "number" && isFinite(x)) ? x : d;
    function bar(val, max, col) { const p = Math.max(0, Math.min(100, Math.round(100 * val / max))); return "<div style='height:8px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden;margin:3px 0 6px'><div style='height:100%;width:" + p + "%;background:" + col + "'></div></div>"; }
    function sec(t, body, th) { return "<div class='ax-note' style='border-radius:10px;padding:8px 10px;margin:6px 0;background:" + th + "'><b>" + t + "</b><div style='margin-top:4px;font-size:13px;line-height:1.45'>" + body + "</div></div>"; }
    let sel = "";
    const apps = (window.PSEPhoneApps = window.PSEPhoneApps || []);
    const app = {
      id: "ck-partner", icon: "💞", label: "Partner",
      show: () => { try { run('(display:"pse dt who")'); return v("$pse_dt_on") === true && (v("$pse_dt_ids") || []).length > 0; } catch (e) { return false; } },
      render: api => {
        const th = ((api && api.theme) || {}).them || "rgba(255,255,255,.10)";
        run('(display:"pse dt who")'); run('(display:"pse lc rows")');
        const S = v("$pse_dt_S") || {}, ids = v("$pse_dt_ids") || [], rows = v("$pse_lc_rows") || [], day = num(v("$day"), 0);
        if (!ids.length) return "<div class='ax-note'>No partner yet.</div>";
        if (ids.indexOf(sel) < 0) sel = ids[0];
        const p = S[sel] || {}, lc = p.lc || {}, nm = esc(p.name || "Them"), tr = num(p.trust, 6), since = num(p.since, day);
        let h = "<div class='alxnano'>";
        if (ids.length > 1) h += "<div style='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px'>" + ids.map(i => "<button class='ax-btn' data-ckp-sel='" + esc(i) + "'" + (i === sel ? " style='font-weight:700'" : "") + ">" + esc((S[i] || {}).name || i) + "</button>").join("") + "</div>";
        const rs = num(p.rs, tr * 10), band = rs >= 96 ? "Unshakable" : rs >= 81 ? "Pretty solid" : rs >= 61 ? "Normal, but good" : rs >= 41 ? "Needs work" : rs >= 21 ? "Shaky ground" : "A hope and a dream";
        const mood = rs >= 81 ? "💖 " + band : rs >= 61 ? "😊 " + band : rs >= 41 ? "😐 " + band : rs >= 21 ? "😟 " + band : "💔 " + band;
        h += "<div style='display:flex;gap:10px;align-items:center;margin-bottom:4px'>" + (p.img ? "<img src='" + esc(p.img) + "' style='width:56px;height:56px;border-radius:50%;object-fit:cover' onerror=\"this.style.display='none'\">" : "") + "<div><b style='font-size:16px'>" + nm + "</b><br><span style='opacity:.8'>" + mood + "</span></div></div>";
        const seen = (p.moved || p.key) ? 0 : day - Math.max(num(p.seen, -1), since);
        const att = num(p.att, 0);
        h += sec("💞 How they feel", "You two: <b>" + rs + "/100</b> · " + band + bar(rs, 100, rs >= 61 ? "#e75480" : rs >= 41 ? "#e0a030" : "#b3261e") + "Trust: <b>" + tr + "/10</b>" + (att >= 6 ? " · 💝 You're an attentive lover." : att <= -6 ? " · 🥀 They think you're an inattentive lover." : "") + "<br>Together <b>" + (day - since) + " days</b> (since day " + since + ") · " + num(p.dates, 0) + " date" + (num(p.dates, 0) === 1 ? "" : "s") + "<br>" + (seen <= 0 ? "Saw them today." : "Last time together: " + seen + " day" + (seen === 1 ? "" : "s") + " ago." + (seen >= 5 ? " <b style='color:#ff8a8a'>They're noticing.</b>" : "")) + (p.owe ? "<br>You owe them, next time you're together." : ""), th);
        const ms = []; if (p.ms7) ms.push("🗓️ One week"); if (p.ms30) ms.push("🥂 One month"); if (p.ring) ms.push("💍 Promise ring"); if (p.moved) ms.push("🏠 Living together"); else if (p.key) ms.push("🔑 Their key"); if (p.wpub) ms.push("📸 Public"); if (p.open) ms.push("🫶 Seeing other people");
        h += sec("✨ Milestones", ms.length ? ms.join(" · ") : "<span style='opacity:.7'>Nothing yet. Give it time.</span>", th);
        const hm = v("$pse_dt_home"); if (hm && hm.id === sel) { const st = num(hm.strain, 0); const where = hm.mode === "theirs" ? "You live at their place." : "They live with you.";
          h += sec("🏠 Home", where + (hm.mode === "theirs" ? " Rent: " + (hm.paid ? "paid this week." : "<b style='color:#ff8a8a'>due</b>.") : "") + "<br>Strain: <b>" + st + "/10</b>" + bar(st, 10, st >= 7 ? "#b3261e" : st >= 4 ? "#e0a030" : "#4caf50") + (st >= 7 ? "<b style='color:#ff8a8a'>🧊 The cold war.</b> Make it up to them (their card)." : st >= 4 ? "Tense. One more bad week and it's a cold war." : "Home's good."), th); }
        if (lc.signed) { const you = lc.you || {}, them = lc.them || {}; const both = rows.filter(r => you[r.k] && them[r.k]).map(r => r.e + " " + r.n);
          h += sec("📜 The contract", "Style: <b>" + (lc.kinky ? "Kinky" : "Sweet") + "</b> · Children: <b>" + (lc.kids ? "yes" : "no") + "</b><br>" + (both.length ? "Both checked: " + esc(both.join(", ")) : "<span style='opacity:.7'>Nothing checked by both of you.</span>") + ((lc.pend || []).length ? "<br>💬 " + lc.pend.length + " thing" + (lc.pend.length === 1 ? "" : "s") + " to talk about (Contracts app)." : "") + ((lc.pno || []).length ? "<br>💊 Pill hard-nos: " + lc.pno.length : ""), th); }
        else h += sec("📜 The contract", "<span style='opacity:.7'>Not written yet. Contracts app.</span>", th);
        const kids = p.kidnames || [];
        if (p.preg && !kids.length) h += sec("🤰 The baby", "On the way (since day " + esc(p.preg) + ").", th);
        if (kids.length) h += sec("👶 Your kids", esc(kids.join(", ")), th);
        const w = num(p.word, 0); h += sec("🗣️ Word around town", p.wpub ? "Public. You posted it." : w >= 3 ? "People know you two are together." : w > 0 ? "A few people have noticed." : "Nobody knows. Yet.", th);
        return h + "</div>";
      },
      onClick: (e, api) => { const b = e.target.closest && e.target.closest("[data-ckp-sel]"); if (b) { sel = b.dataset.ckpSel; if (api && api.rerender) api.rerender(); return true; } return false; }
    };
    const i = apps.findIndex(a => a && a.id === app.id); if (i >= 0) apps[i] = app; else apps.push(app);
  } catch (e) { try { console.error("[Phone System Expanded] partner app:", e); } catch (e2) {} }
})();

/* (Moved from Alexia Revenge Nights in PSE 0.72.72.) 0.20.104: Together with Alexia, the Lover's Contract app. Shows the contract (both columns, style, children) while you're together
   and it's signed. "✍ Ask her" on a row texts her a change request through "pse alx lc do". */
(function () {
  try {
    const H = () => window.Harlowe;
    function plain(x) { if (x instanceof Map) { const o = {}; x.forEach((val, k) => { o[k] = plain(val); }); return o; } if (Array.isArray(x)) return x.map(plain); return x; }
    function v(n) { try { return plain(H().variable(n)); } catch (e) { return undefined; } }
    function setv(n, x) { try { H().variable(n, x); } catch (e) {} }
    function toMap(x) { if (Array.isArray(x)) return x.map(toMap); if (x && typeof x === "object" && !(x instanceof Map)) { const m = new Map(); Object.keys(x).forEach(k => m.set(k, toMap(x[k]))); return m; } return x; }
    function run(code) { try { (window.XLowe || window.Harlowe).execute(code); return true; } catch (e) { console.warn("[Phone System Expanded] Alexia contract", e); return false; } }
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
    let msg = "", pillsOpen = false, pillsIn = false, chasOpen = false, rowOpen = "", petOpen = false;
    const apps = (window.PSEPhoneApps = window.PSEPhoneApps || []);
    function add(x) { const i = apps.findIndex(a => a && a.id === x.id); if (i >= 0) apps[i] = x; else apps.push(x); }
    /* 0.20.109: the pill hard-nos page. Slides in from the right over 90% of the screen (sticky inside the app's scroll area, so it
       goes away with the app). */
    function pillsPage(lc) {
      run('(display:"pse alx lc pcats")');
      const cats = v("$alxrev_lc_pcats") || []; const no = lc.pno || [], fav = lc.pfav || [];
      const day = Number(v("$day")) || 0; const done = Number(lc["pno day"]) === day; const talk = lc.talk && typeof lc.talk === "object";
      let h = "<div class='alxlc-pg' style='position:sticky;top:0;z-index:6;height:0;overflow:visible'><div class='alxlc-pgin' style='position:absolute;right:-2px;top:0;width:90%;box-sizing:border-box;overflow:auto;padding:10px 10px 14px;border-radius:14px 0 0 14px;box-shadow:-6px 0 18px rgba(0,0,0,.45);transform:translateX(105%);transition:transform .28s ease'>" +
        "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:6px'><b>💊 Pill hard-nos</b><button class='ax-btn' data-alxlc-pclose='1'>✕</button></div>" +
        "<div class='ax-note' style='opacity:.75;font-size:12px'>Check every group she can <b>never</b> use on you. When you confirm, she gets her say at bedtime: she may cross some off and star her favorites (you can argue each one). ⭐ = her favorite.</div>";
      cats.forEach(c => {
        const x = c.k === "extreme";
        h += "<label style='display:flex;gap:8px;align-items:flex-start;margin:7px 0;cursor:pointer'><input type='checkbox' data-alxlc-pk='" + esc(c.k) + "'" + (no.indexOf(c.k) >= 0 ? " checked" : "") + ((done || talk) ? " disabled" : "") + " style='margin:3px 0 0;width:18px;min-width:18px;height:18px;flex:0 0 18px;appearance:auto;-webkit-appearance:checkbox;display:inline-block'><span style='flex:1'><b>" + esc(c.e) + " " + esc(c.n) + "</b>" +
          (x ? " <span style='background:#b3261e;color:#fff;border-radius:6px;padding:0 5px;font-size:10px;font-weight:700'>EXTREME</span>" : "") + (fav.indexOf(c.k) >= 0 ? " ⭐" : "") +
          "<br><span style='opacity:.8;font-size:12px'>" + esc(c.d) + "</span><br><span style='opacity:.55;font-size:11px'>" + esc(c.ex) + "</span></span></label>";
      });
      h += (talk ? "<div class='ax-note'>💭 She wants to go over it in person first. Bedtime.</div>" : done ? "<div class='ax-note' style='opacity:.7'>You gave her a list today. One a day.</div>" : "<button class='ax-btn ax-big' data-alxlc-pok='1' style='display:block;width:100%;margin-top:8px;padding:8px'>✍ Confirm my hard-nos</button>") + "</div></div>";
      return h;
    }
    /* 0.22.0: the chastity terms page (same slide-in as the pill hard-nos). Caging goes both ways: what's okay on you, and on her. */
    function chasPage() {
      run('(display:"pse alx chas init")');
      const ch = v("$alxrev_chas") || {}; const T = ch.terms || {};
      const DEV = [["cage", "🔒 Cage", "When there's something to cage: you as a guy, her on Purple."], ["belt", "⛓️ Chastity belt", "When there isn't: you as a girl, her off Purple. No belt yet? She'll get one (1 to 3 days)."]];
      const Q = [["perm", "📱 Ask before finishing?", "Orgasm permission, no device: a text, and a yes or a no."], ["edge", "🌊 Edging rules?", "Close every night, never over, and tell about it."], ["touch", "🙅 No touching?", "Hands off. Her girls keep watch, if Exhibitionism is on the contract."]];
      const side = (w, title) => { const t = T[w] || {}; let h = "<div class='ax-sec' style='margin-top:10px'>" + title + "</div>";
        DEV.forEach(r => { h += "<label style='display:flex;gap:8px;align-items:flex-start;margin:6px 0;cursor:pointer'><input type='checkbox' data-alxlc-ck='" + w + ":" + r[0] + "'" + (t[r[0]] ? " checked" : "") + " style='margin:3px 0 0;width:18px;min-width:18px;height:18px;flex:0 0 18px;appearance:auto;-webkit-appearance:checkbox;display:inline-block'><span style='flex:1'><b>" + r[1] + "</b> good?<br><span style='opacity:.75;font-size:12px'>" + r[2] + "</span></span></label>"; });
        h += "<div class='ax-note' style='opacity:.7;font-size:11px;margin-top:4px'>Other ideas, if you're both up for them:</div>";
        Q.forEach(r => { h += "<label style='display:flex;gap:8px;align-items:flex-start;margin:6px 0;cursor:pointer'><input type='checkbox' data-alxlc-ck='" + w + ":" + r[0] + "'" + (t[r[0]] ? " checked" : "") + " style='margin:3px 0 0;width:18px;min-width:18px;height:18px;flex:0 0 18px;appearance:auto;-webkit-appearance:checkbox;display:inline-block'><span style='flex:1'><b>" + r[1] + "</b><br><span style='opacity:.75;font-size:12px'>" + r[2] + "</span></span></label>"; });
        return h; };
      const lk = x => x && x.on ? x.kind : "";
      const nm = { cage: "a cage", belt: "a belt", perm: "the permission rule", edge: "edging rules", touch: "no touching" };
      let h = "<div class='alxlc-pg' style='position:sticky;top:0;z-index:6;height:0;overflow:visible'><div class='alxlc-pgin' style='position:absolute;right:-2px;top:0;width:90%;box-sizing:border-box;overflow:auto;padding:10px 10px 14px;border-radius:14px 0 0 14px;box-shadow:-6px 0 18px rgba(0,0,0,.45);transform:translateX(105%);transition:transform .28s ease'>" +
        "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:6px'><b>🔒 Chastity terms</b><button class='ax-btn' data-alxlc-pclose='1'>✕</button></div>" +
        "<div class='ax-note' style='opacity:.75;font-size:12px'>Caging goes both ways. Check what's okay on each of you. The device fits the body you have at the time.</div>" +
        (lk(ch.her) ? "<div class='ax-note'>🔐 She's on <b>" + esc(nm[lk(ch.her)] || "something") + "</b> until day " + esc(ch.her.until) + ".</div>" : "") +
        (lk(ch.you) ? "<div class='ax-note'>🔐 You're on <b>" + esc(nm[lk(ch.you)] || "something") + "</b> until day " + esc(ch.you.until) + ".</div>" : "") +
        side("you", "🟦 On you") + side("her", "🟪 On her") +
        "<button class='ax-btn ax-big' data-alxlc-cok='1' style='display:block;width:100%;margin-top:8px;padding:8px'>✍ Save our terms</button></div></div>";
      return h;
    }
    /* 0.23.0: each row's terms (Who, On top, considerations), and pet names + safeword. Same slide-in page. */
    function pgOpen(title) { return "<div class='alxlc-pg' style='position:sticky;top:0;z-index:6;height:0;overflow:visible'><div class='alxlc-pgin' style='position:absolute;right:-2px;top:0;width:90%;box-sizing:border-box;overflow:auto;padding:10px 10px 14px;border-radius:14px 0 0 14px;box-shadow:-6px 0 18px rgba(0,0,0,.45);transform:translateX(105%);transition:transform .28s ease'><div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:6px'><b>" + title + "</b><button class='ax-btn' data-alxlc-pclose='1'>✕</button></div>"; }
    const PGCLOSE = "</div></div>";
    function radio(name, val, on, label) { return "<label style='display:inline-flex;gap:5px;align-items:center;margin:3px 10px 3px 0;cursor:pointer'><input type='radio' name='" + name + "' value='" + esc(val) + "'" + (on ? " checked" : "") + " style='appearance:auto;-webkit-appearance:radio;width:16px;height:16px'> " + label + "</label>"; }
    function cbox(attr, on, label, sub) { return "<label style='display:flex;gap:8px;align-items:flex-start;margin:6px 0;cursor:pointer'><input type='checkbox' " + attr + (on ? " checked" : "") + " style='margin:3px 0 0;width:18px;min-width:18px;height:18px;flex:0 0 18px;appearance:auto;-webkit-appearance:checkbox;display:inline-block'><span style='flex:1'>" + label + (sub ? "<br><span style='opacity:.75;font-size:12px'>" + sub + "</span>" : "") + "</span></label>"; }
    function rowPage(k, lc, rows) {
      run('(display:"pse alx lc tdefs")(display:"pse alx lc band")(display:"pse alx lc names")');
      const cd = (v("$alxrev_lc_cd") || {})[k] || []; const def = (v("$alxrev_lc_cdef") || {})[k] || [];
      const nm = v("$alxrev_lc_nm") || {}; const band = nm.band || "mid";
      const r = rows.find(x => x.k === k) || { n: k, e: "" };
      const t = (lc.terms || {})[k]; const set = !!(t && t.set);
      const who = set ? t.who : band === "sub" ? "me" : band === "dom" ? "her" : "both";
      const top = set ? t.top : band === "sub" ? "her" : band === "dom" ? "you" : "switch";
      const cs = set ? (t.c || []) : def;
      const you = esc(nm.you || "You") + " " + esc(nm.youi || ""), her = esc(nm.her || "Alexia") + " " + esc(nm.heri || "♀");
      let h = pgOpen(esc(r.e) + " " + esc(r.n)) +
        "<div class='ax-note' style='opacity:.75;font-size:12px'>" + (set ? "Your terms for this one." : "Not saved yet: this is only a suggestion, from how things are between you (" + (band === "sub" ? "she's in charge" : band === "dom" ? "you're in charge" : "pretty even") + "). Change anything, then press Save.") + "</div>" +
        (k === "slow" ? "<div class='ax-note' style='opacity:.75;font-size:12px'>" + esc(nm.her || "Alexia") + " sets the pace with you. Pick what Slow burn means for you two.</div><div class='ax-note' style='opacity:.75;font-size:12px;margin-top:4px'>Slow burn never adds anything to your contract and never pushes a row you left unticked. It only works on rows you both already ticked: the bigger ones wait their turn, then open by themselves. Rows done only to " + esc(nm.herp || "them") + ", and rows not named below (praise, breeding, seeing others, work...), are never held back.</div><input type='radio' name='alxlc-who' value='me' checked style='display:none'><input type='radio' name='alxlc-top' value='her' checked style='display:none'>" + (window.RC_LCT ? window.RC_LCT.sb("alexia", true) : "") : k === "sqbull" ? "<div class='ax-sec'>Who it's done to</div><div class='ax-note' style='opacity:.75;font-size:12px'>Always you: " + esc(nm.her || "Alexia") + " books the bull, runs the night, and you stand beside him. Nothing to pick here.</div><input type='radio' name='alxlc-who' value='me' checked style='display:none'><input type='radio' name='alxlc-top' value='her' checked style='display:none'>" : k === "blue" ? "<div class='ax-sec'>Who takes it</div><div class='ax-note' style='opacity:.75;font-size:12px'>Always " + esc(nm.her || "Alexia") + ": she takes the Blue and is Alex for a while. On top decides who leads in bed with him.</div><input type='radio' name='alxlc-who' value='her' checked style='display:none'>" : k === "swap" ? "<div class='ax-sec'>How it goes</div><div class='ax-note' style='opacity:.75;font-size:12px'>This one is always " + esc(nm.her || "Alexia") + "'s game: you each take a clone pill, " + (nm.herp === "him" ? "he" : "she") + " ends up in your body and runs the night.</div><input type='radio' name='alxlc-who' value='me' checked style='display:none'><input type='radio' name='alxlc-top' value='her' checked style='display:none'>" : k === "open" ? "<div class='ax-sec'>Who can see other people</div><div class='ax-note' style='opacity:.75;font-size:12px'>Both of you. This one always goes both ways.</div>" : k === "cuck" ? "<div class='ax-sec'>Who sees someone else</div>" + radio("alxlc-who", "me", who === "me", esc(nm.her || "Alexia") + " sees others, you watch") + radio("alxlc-who", "both", who === "both", "Either of us") + radio("alxlc-who", "her", who === "her", "You see others, " + esc(nm.her || "Alexia") + " watches") : "<div class='ax-sec'>Who it's done to</div>" + radio("alxlc-who", "me", who === "me", "On me (" + you + ")") + radio("alxlc-who", "both", who === "both", "Both of us") + radio("alxlc-who", "her", who === "her", "On " + esc(nm.herp || "her") + " (" + her + ")")) +
        (k === "swap" || k === "slow" || k === "sqbull" ? "" : "<div class='ax-sec'>Who's on top</div>" + radio("alxlc-top", "her", top === "her", her) + radio("alxlc-top", "you", top === "you", you) + radio("alxlc-top", "switch", top === "switch", "🔄 Switch")) + (k === "slow" ? "" : (window.RC_LCT && window.RC_LCT.wt ? window.RC_LCT.wt("alxlc-wt", set ? (t.wt || "") : "") : "")) +
        (cd.length ? (window.RC_LCT ? window.RC_LCT.block(k, cd, cs, who, top, nm, "data-alxlc-tc", true) : "<div class='ax-sec'>Considerations</div>" + cd.map(c => cbox("data-alxlc-tc='" + esc(c[0]) + "'", cs.indexOf(c[0]) >= 0, esc(c[1]), "")).join("")) : "");
      if (k === "cage") {
        run('(display:"pse alx chas init")');
        const ch = v("$alxrev_chas") || {}; const T = ch.terms || {};
        const DEV = [["cage", "🔒 Cage good?", "When there's something to cage: you as a guy, her on Purple."], ["belt", "⛓️ Chastity belt good?", "When there isn't. No belt yet? She'll get one (1 to 3 days)."], ["perm", "📱 Ask before finishing?", "Orgasm permission, no device."], ["edge", "🌊 Edging rules?", "Close every night, never over."], ["touch", "🙅 No touching?", "Hands off. Her girls keep watch with Exhibitionism."]];
        ["you", "her"].forEach(w => { h += "<div class='ax-sec'>" + (w === "you" ? "🟦 On " + you : "🟪 On " + her) + "</div>" + DEV.map(d => cbox("data-alxlc-ck='" + w + ":" + d[0] + "'", !!(T[w] || {})[d[0]], "<b>" + d[1] + "</b>", d[2])).join(""); });
      }
      h += "<button class='ax-btn ax-big' data-alxlc-tok='" + esc(k) + "' style='display:block;width:100%;margin-top:10px;padding:8px'>✍ Save these terms</button>" + PGCLOSE;
      return h;
    }
    function petPage(lc) {
      run('(display:"pse alx lc tdefs")(display:"pse alx lc band")');
      const band = (v("$alxrev_lc_band") || "mid"); const pet = lc.pet || {}; const day = Number(v("$day")) || 0;
      const pick = (arr, n, seed) => { const a = arr.slice(); let x = seed; for (let i = a.length - 1; i > 0; i--) { x = (x * 9301 + 49297) % 233280; const j = Math.floor(x / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
      const mine = pick(v("$alxrev_lc_petme") || v(band === "sub" ? "$alxrev_lc_petsub" : band === "dom" ? "$alxrev_lc_petdom" : "$alxrev_lc_petmid") || [], 10, day + 1);
      const hers = pick(v("$alxrev_lc_pether") || v(band === "sub" ? "$alxrev_lc_petdom" : band === "dom" ? "$alxrev_lc_petsub" : "$alxrev_lc_petmid") || [], 10, day + 7);
      const safes = pick(v("$alxrev_lc_safes") || [], 10, day + 3);
      const field = (id, cur, list, ph) => "<div style='display:flex;gap:6px;align-items:center;margin:4px 0;flex-wrap:wrap'><select data-alxlc-psel='" + id + "'><option value=''>(none)</option>" + list.map(p => "<option" + (p === cur ? " selected" : "") + ">" + esc(p) + "</option>").join("") + "<option value='__type'" + (cur && list.indexOf(cur) < 0 ? " selected" : "") + ">Type my own…</option></select><input type='text' maxlength='30' data-alxlc-ptxt='" + id + "' placeholder='" + esc(ph) + "' value='" + esc(cur && list.indexOf(cur) < 0 ? cur : "") + "' style='width:9em'></div>";
      return pgOpen("💬 Pet names & safeword") +
        "<div class='ax-note' style='opacity:.75;font-size:12px'>Optional. Pick one, type your own, or leave it at (none).</div>" +
        "<div class='ax-sec'>What she calls you</div>" + field("you", pet.you || "", mine, "type it") +
        "<div class='ax-sec'>What you call her</div>" + field("her", pet.her || "", hers, "type it") +
        "<div class='ax-sec'>Safeword</div>" + field("safe", lc.safe || "", safes, "type it") +
        "<div class='ax-note' style='opacity:.65;font-size:11px'>If either of you says the safeword, it stops. It shows up where a scene has a way out.</div>" +
        "<button class='ax-btn ax-big' data-alxlc-petok='1' style='display:block;width:100%;margin-top:10px;padding:8px'>✍ Save</button>" + PGCLOSE;
    }
    function slidePills(scr, on, then) {
      const pg = scr && scr.querySelector(".alxlc-pgin"); if (!pg) { if (then) then(); return; }
      try { const sr = scr.getBoundingClientRect(), pr = pg.getBoundingClientRect(); pg.style.height = Math.max(200, Math.floor(sr.bottom - pr.top - 6)) + "px"; } catch (e) { pg.style.height = Math.max(200, scr.clientHeight - 40) + "px"; }
      let bg = ""; try { bg = getComputedStyle(scr).backgroundColor; } catch (e) {}
      if (!bg || bg === "rgba(0, 0, 0, 0)" || bg === "transparent") { try { bg = getComputedStyle(document.getElementById("pseph")).backgroundColor; } catch (e) {} }
      pg.style.background = (!bg || bg === "rgba(0, 0, 0, 0)" || bg === "transparent") ? "#241a2b" : bg;
      if (on) { if (pillsIn) { pg.style.transition = "none"; pg.style.transform = "translateX(0)"; } else { requestAnimationFrame(() => requestAnimationFrame(() => { pg.style.transform = "translateX(0)"; })); pillsIn = true; } }
      else { pg.style.transform = "translateX(105%)"; setTimeout(() => { pillsIn = false; if (then) then(); }, 280); }
    }
    /* 0.24.0: Alexia's contract lives in the "📜 Contracts" app (Phone System Expanded since 0.24.1; her tab uses this page). This app
       never shows on its own: without that app her contract is closed off. */
    const lcApp = ({
      id: "alxrev-lc", icon: "📜", label: "Lover's Contract",
      onBack: api => { if (!pillsOpen && !chasOpen && !rowOpen && !petOpen) return false; slidePills(document.querySelector("#pseph .ax-scr"), false, () => { pillsOpen = false; chasOpen = false; rowOpen = ""; petOpen = false; if (api && api.rerender) api.rerender(); }); return true; },
      has: () => { const lc = v("$alxrev_lc"); return v("$pse_alx_on") === true && v("$alxrev_gf_on") === true && !!(lc && lc.signed); },
      show: () => false,
      render: api => {
        run('(display:"pse alx lc rows")');
        const t = (api && api.theme) || { them: "rgba(255,255,255,.12)" };
        const lc = v("$alxrev_lc") || {}; const rows = v("$alxrev_lc_rows") || []; const you = lc.you || {}, her = lc.her || {};
        const day = Number(v("$day")) || 0; const talk = lc.talk && typeof lc.talk === "object" ? lc.talk : null; const asked = Number(lc["req day"]) === day;
        const tag = x => x === "her" ? "🟪" : x === "you" ? "🟦" : "⬜";
        const mark = b => b ? "✔️" : "<span style='opacity:.35'>✖</span>";
        const btn = (k, lab) => (asked || talk) ? "" : "<button class='ax-btn' data-alxlc='" + esc(k) + "' style='font-size:11px;padding:2px 6px'>" + lab + "</button>";
        let h = (pillsOpen ? pillsPage(lc) : chasOpen ? chasPage() : rowOpen ? rowPage(rowOpen, lc, rows) : petOpen ? petPage(lc) : "") + "<div class='alxnano'>" + (msg ? "<div class='ax-note alxnano-msg'>" + esc(msg) + "</div>" : "") +
          "<div class='ax-note' style='border-radius:10px;padding:8px 10px;background:" + t.them + "'>📜 <b>Lover's Contract</b><br><span style='opacity:.75'>Signed day " + esc(lc.day) + ", in pink gel pen. Only what's checked on <b>both</b> sides happens. 🟪 she's on top · 🟦 you're on top · ⬜ either.</span></div>";
        if (talk) h += "<div class='ax-note'>💭 She wants to talk about <b>" + esc(((rows.find(r => r.k === talk.k) || {}).n) || "something") + "</b> in person. Go see her at bedtime.</div>";
        else if (asked) h += "<div class='ax-note' style='opacity:.7'>You asked her for a change today. One a day.</div>";
        h += "<div style='display:grid;grid-template-columns:1fr auto auto auto;gap:4px 8px;align-items:center;margin-top:6px'><b style='font-size:11px;opacity:.7'>Kink</b><b style='font-size:11px;opacity:.7'>You</b><b style='font-size:11px;opacity:.7'>Her</b><span></span>";
        rows.forEach(r => {
          const y = !!you[r.k], s = !!her[r.k];
          h += "<span title='" + esc(r.d) + "'>" + tag(r.t) + " " + esc(r.e) + " " + esc(r.n) + "</span><span style='text-align:center'>" + (!y && (lc.firm || {})[r.k] ? "<span title='Firm no: she will not ask about this again unless you ask to add it yourself'>✋</span>" : mark(y)) + "</span><span style='text-align:center'>" + mark(s) + "</span><span>" + btn(r.k, y ? "✍ Take off" : "✍ Ask to add") + ((y && s) ? " <button class='ax-btn' data-alxlc-row='" + esc(r.k) + "' title='Terms' style='font-size:11px;padding:2px 7px'>" + (((lc.terms || {})[r.k] || {}).set ? "›" : "› ✨") + "</button>" : "") + "</span>";
        });
        h += "</div>" + (window.RC_LCT && window.RC_LCT.sb ? window.RC_LCT.sb("alexia", !!(you.slow && her.slow)) : "") + "<div class='ax-note' style='margin-top:8px'>Style: <b>" + (v("$alxrev_lc_kinky") ? "Kinky" : "Sweet") + "</b> " + btn("style", "✍ Change") + "<br>Children: <b>" + (v("$alxrev_lc_kids") ? "yes" : "no") + "</b> " + btn("kids", "✍ Change") + "</div>" +
          "<button class='ax-btn ax-big' data-alxlc-pills='1' style='display:block;width:100%;margin:8px 0 4px;padding:8px'>💊 Pill hard-nos" + ((lc.pno || []).length ? " (" + (lc.pno || []).length + ")" : "") + " ›</button>" +
          "<button class='ax-btn ax-big' data-alxlc-pet='1' style='display:block;width:100%;margin:4px 0 4px;padding:8px'>💬 Pet names & safeword ›</button>" +
          "<div class='ax-note' style='opacity:.6;font-size:11px'>› opens a row's terms: who it's done to, who's on top, and the details. ✨ = not set yet (works both ways). Chastity terms are under 🔒 Caging.</div>" +
          "<div class='ax-note' style='opacity:.55;font-size:11px'>Taking something off is always fine with her. Adding something: she says yes, or wants to talk about it in person. ✋ = your firm no: she won't ask about it again unless you ask to add it yourself.</div></div>";
        return h;
      },
      mounted: (scr, api) => { if (pillsOpen || chasOpen || rowOpen || petOpen) slidePills(scr || document.querySelector("#pseph .ax-scr"), true); },
      onClick: (e, api) => {
        const scr = document.querySelector("#pseph .ax-scr");
        if (e.target.closest && e.target.closest("[data-alxlc-pills]")) { pillsOpen = true; pillsIn = false; msg = ""; if (api && api.rerender) api.rerender(); setTimeout(() => slidePills(document.querySelector("#pseph .ax-scr"), true), 0); return true; }
        if (e.target.closest && e.target.closest("[data-alxlc-chas]")) { chasOpen = true; pillsIn = false; msg = ""; if (api && api.rerender) api.rerender(); setTimeout(() => slidePills(document.querySelector("#pseph .ax-scr"), true), 0); return true; }
        const openPg = f => { f(); pillsIn = false; msg = ""; if (api && api.rerender) api.rerender(); setTimeout(() => slidePills(document.querySelector("#pseph .ax-scr"), true), 0); return true; };
        const rb = e.target.closest && e.target.closest("[data-alxlc-row]"); if (rb) return openPg(() => { rowOpen = rb.dataset.alxlcRow; });
        if (e.target.closest && e.target.closest("[data-alxlc-pet]")) return openPg(() => { petOpen = true; });
        if (e.target.closest && e.target.closest("[data-alxlc-pclose]")) { slidePills(scr, false, () => { pillsOpen = false; chasOpen = false; rowOpen = ""; petOpen = false; if (api && api.rerender) api.rerender(); }); return true; }
        const tk = e.target.closest && e.target.closest("[data-alxlc-tok]");
        if (tk) {
          const k = tk.dataset.alxlcTok; const q = s => { const x = scr.querySelector(s); return x ? x.value : ""; };
          const cs = Array.from(scr.querySelectorAll("[data-alxlc-tc]")).filter(x => x.checked).map(x => x.dataset.alxlcTc);
          setv("$alxrev_lc_req", toMap({ op: "terms", k: k, who: q("input[name=alxlc-who]:checked"), top: q("input[name=alxlc-top]:checked"), wt: q("input[name=alxlc-wt]:checked"), c: cs.join(",") }));
          run('(display:"pse alx lc terms do")'); msg = String(v("$alxrev_lc_msg") || "");
          if (k === "cage") {
            const all = Array.from(scr.querySelectorAll("[data-alxlc-ck]")).filter(x => x.checked).map(x => x.dataset.alxlcCk.split(":"));
            setv("$alxrev_chas_req", toMap({ you: all.filter(a => a[0] === "you").map(a => a[1]).join(","), her: all.filter(a => a[0] === "her").map(a => a[1]).join(",") }));
            run('(display:"pse alx chas terms set")');
          }
          slidePills(scr, false, () => { rowOpen = ""; if (api && api.rerender) api.rerender(); });
          return true;
        }
        if (e.target.closest && e.target.closest("[data-alxlc-petok]")) {
          const val = id => { const sel = scr.querySelector("[data-alxlc-psel='" + id + "']"); const tx = scr.querySelector("[data-alxlc-ptxt='" + id + "']"); const sv = sel ? sel.value : ""; const tv = tx ? tx.value.trim() : ""; return tv ? tv : (sv === "__type" ? "" : sv); };
          setv("$alxrev_lc_req", toMap({ op: "pet", you: val("you"), her: val("her") })); run('(display:"pse alx lc terms do")'); const m1 = String(v("$alxrev_lc_msg") || "");
          setv("$alxrev_lc_req", toMap({ op: "safe", w: val("safe") })); run('(display:"pse alx lc terms do")');
          msg = m1 + " " + String(v("$alxrev_lc_msg") || "");
          slidePills(scr, false, () => { petOpen = false; if (api && api.rerender) api.rerender(); });
          return true;
        }
        if (e.target.closest && (e.target.closest("[data-alxlc-tc]") || e.target.closest("input[name=alxlc-who]") || e.target.closest("input[name=alxlc-top]") || e.target.closest("[data-alxlc-psel]") || e.target.closest("[data-alxlc-ptxt]"))) return false;
        if (e.target.closest && e.target.closest("[data-alxlc-cok]")) {
          const all = Array.from(scr.querySelectorAll("[data-alxlc-ck]")).filter(x => x.checked).map(x => x.dataset.alxlcCk.split(":"));
          setv("$alxrev_chas_req", toMap({ you: all.filter(a => a[0] === "you").map(a => a[1]).join(","), her: all.filter(a => a[0] === "her").map(a => a[1]).join(",") }));
          run('(display:"pse alx chas terms set")');
          msg = String(v("$alxrev_chas_msg") || "");
          slidePills(scr, false, () => { chasOpen = false; if (api && api.rerender) api.rerender(); });
          return true;
        }
        if (e.target.closest && e.target.closest("[data-alxlc-ck]")) return false;
        if (e.target.closest && e.target.closest("[data-alxlc-pok]")) {
          const ks = Array.from(scr.querySelectorAll("[data-alxlc-pk]")).filter(x => x.checked).map(x => x.dataset.alxlcPk);
          setv("$alxrev_lc_req", toMap({ op: "pno", list: ks.join(",") }));
          run('(display:"pse alx lc do")');
          msg = String(v("$alxrev_lc_msg") || "");
          slidePills(scr, false, () => { pillsOpen = false; if (api && api.rerender) api.rerender(); });
          return true;
        }
        if (e.target.closest && e.target.closest("[data-alxlc-pk]")) return false;
        const b = e.target.closest && e.target.closest("[data-alxlc]"); if (!b) return false;
        setv("$alxrev_lc_req", toMap({ op: "chg", k: b.dataset.alxlc }));
        run('(display:"pse alx lc do")');
        msg = String(v("$alxrev_lc_msg") || "");
        if (api && api.rerender) api.rerender();
        return true;
      }
    });
    window.ALXREV_LC_APP = lcApp; add(lcApp);
  } catch (e) { console.error("[Phone System Expanded] Alexia contract app", e); }
})();

/* 0.20.123: Together with Alexia, step N: the "💕 Us" app (Phone System Expanded). Everything about the two of you at a glance:
   her trust and feelings, time together, milestones, the contract, the pill list, a pregnancy, who knows, your stepdad, her door,
   and her girls. Read-only. Shows while you're together, and after a break-up (scorned / revenge back). */
(function () {
  try {
    const H = () => window.Harlowe;
    function plain(x) { if (x instanceof Map) { const o = {}; x.forEach((val, k) => { o[k] = plain(val); }); return o; } if (Array.isArray(x)) return x.map(plain); return x; }
    function v(n) { try { return plain(H().variable(n)); } catch (e) { return undefined; } }
    function run(code) { try { (window.XLowe || window.Harlowe).execute(code); return true; } catch (e) { return false; } }
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
    const num = (x, d) => (typeof x === "number" && isFinite(x)) ? x : d;
    const apps = (window.PSEPhoneApps = window.PSEPhoneApps || []);
    function add(x) { const i = apps.findIndex(a => a && a.id === x.id); if (i >= 0) apps[i] = x; else apps.push(x); }
    function bar(val, max, col) { const p = Math.max(0, Math.min(100, Math.round(100 * val / max))); return "<div style='height:8px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden;margin:3px 0 6px'><div style='height:100%;width:" + p + "%;background:" + col + "'></div></div>"; }
    function sec(t, body, th) { return "<div class='ax-note' style='border-radius:10px;padding:8px 10px;margin:6px 0;background:" + th + "'><b>" + t + "</b><div style='margin-top:4px;font-size:13px;line-height:1.45'>" + body + "</div></div>"; }
    add({
      id: "alxrev-us", icon: "💕", label: "Us",
      show: () => { const g = v("$alxrev_gf"); return v("$pse_alx_on") === true && !!g && (v("$alxrev_gf_on") === true || num(g["scorned until"], -1) >= num(v("$day"), 0)); },
      render: api => {
        const th = ((api && api.theme) || {}).them || "rgba(255,255,255,.10)";
        run('(display:"pse alx gf preg wk")'); run('(display:"pse alx gf both")'); run('(display:"pse alx lc rows")'); run('(display:"alexia revenge nights gf purple")');
        const g = v("$alxrev_gf") || {}, lc = v("$alxrev_lc") || {}, day = num(v("$day"), 0), on = v("$alxrev_gf_on") === true;
        const rel = (v("$relationships") || {}).stepsis || {};
        let h = "<div class='alxnano'>";
        /* Header */
        const since = num(g.since, day), tr = num(g.trust, 6);
        const mood = !on ? "😈 Broken up. Scorned until day " + esc(g["scorned until"]) + "." : tr >= 8 ? "💖 Head over heels" : tr >= 5 ? "😊 Happy" : tr >= 3 ? "😟 Hurt" : "💔 On thin ice";
        h += "<div style='display:flex;gap:10px;align-items:center;margin-bottom:4px'><img src='img/npc/family/stepsis/alexia/portrait_" + (on ? (tr >= 5 ? "happy" : "upset") : "evil") + ".jpg' style='width:56px;height:56px;border-radius:50%;object-fit:cover' onerror=\"this.style.display='none'\"><div><b style='font-size:16px'>Alexia</b>" + (v("$alxrev_gf_purp") === true ? " <span style='background:#7b2cbf;color:#fff;border-radius:6px;padding:0 5px;font-size:10px'>PURPLE</span>" : "") + "<br><span style='opacity:.8'>" + mood + "</span></div></div>";
        if (on) {
          const seen = day - Math.max(num(g.seen, -1), since);
          let b = "Trust: <b>" + tr + "/10</b>" + bar(tr, 10, tr >= 5 ? "#e75480" : "#b3261e");
          if (typeof rel.attraction === "number") b += "Attraction " + rel.attraction + " · Friendship " + num(rel.friendship, 0) + " · Her dominance " + num(rel.dom, 0) + "<br>";
          b += "Together <b>" + (day - since) + " days</b> (since day " + since + ") · " + num(g.dates, 0) + " date" + (num(g.dates, 0) === 1 ? "" : "s") + "<br>";
          b += seen <= 0 ? "Saw her today." : "Last time together: " + seen + " day" + (seen === 1 ? "" : "s") + " ago." + (seen >= 5 ? " <b style='color:#ff8a8a'>She's noticing.</b>" : "");
          h += sec("💕 How she feels", b, th);
          const ms = [];
          if (g.ms7) ms.push("🗓️ One week"); if (g.ms30) ms.push("🥂 One month"); if (g.ring) ms.push("💍 Promise ring");
          if (g.moved) ms.push("🏠 Living together"); else if (g.shared) ms.push("🛏️ Sharing a room"); if (v("$alxrev_gf_ld") === true) ms.push("📞 Long distance");
          if (g["told dad"]) ms.push("👨 Your stepdad knows"); if (g.wpub) ms.push("📸 Public");
          h += sec("✨ Milestones", ms.length ? ms.join(" · ") : "<span style='opacity:.7'>Nothing yet. Give it time.</span>", th);
          if (g.moved || g.shared) { const st = num(g.strain, 0); h += sec("🏠 Living together", "Strain: <b>" + st + "/10</b>" + bar(st, 10, st >= 7 ? "#b3261e" : st >= 4 ? "#e0a030" : "#4caf50") + (st >= 7 ? "<b style='color:#ff8a8a'>🧊 The cold war.</b> Make it up to her (her card)." : st >= 4 ? "Tense. Careful." : "Home's good."), th); }
          /* Contract */
          const rows = v("$alxrev_lc_rows") || [], both = v("$alxrev_gf_both") || [];
          const names = rows.filter(r => both.indexOf(r.k) >= 0 || ((lc.you || {})[r.k] && (lc.her || {})[r.k])).map(r => r.e + " " + r.n);
          let c = lc.signed ? "Style: <b>" + (v("$alxrev_lc_kinky") ? "Kinky" : "Sweet") + "</b> · Children: <b>" + (v("$alxrev_lc_kids") ? "yes" : "no") + "</b><br>" + (names.length ? "Both checked: " + esc(names.join(", ")) : "<span style='opacity:.7'>Nothing kinky. Just you and her.</span>") : "<span style='opacity:.7'>Not signed yet.</span>";
          if (lc.signed) { run('(display:"pse alx lc pcats")'); const cats = v("$alxrev_lc_pcats") || []; const nm = k => { const x = cats.find(q => q.k === k); return x ? x.e + " " + x.n : k; };
            const no = lc.pno || [], fav = lc.pfav || [];
            c += "<br>💊 Pill hard-nos: " + (no.length ? esc(no.map(nm).join(", ")) : "none") + (fav.length ? "<br>⭐ Her favorites: " + esc(fav.map(nm).join(", ")) : ""); }
          h += sec("📜 The contract", c, th);
          /* Pregnancy and kids */
          const wk = num(v("$alxrev_gf_pwk"), -1), kids = g.kidnames || [];
          const pace = v("$ALXREV_GF_PREG_FAST") === true ? 1 : 3;
          if (wk >= 5 && (g.pb || []).indexOf("news") >= 0) { const scan = (g.pb || []).indexOf("scan") >= 0;
            h += sec("🤰 The baby", "<b>" + wk + " weeks</b>" + bar(wk, 40, "#f2a9c9") + "Due in about " + Math.max(0, (40 - wk) * pace) + " days." + (scan ? " It's a <b>" + esc(g.psex) + "</b>." : "") + "<br>Your stepdad: " + (g.pdad === "told" ? "knows" : g.pdad === "secret" ? "thinks it's some guy from school" : "doesn't know yet"), th); }
          if (kids.length) h += sec("👶 Your kids", esc(kids.join(", ")) + "<br><span style='opacity:.7'>At the city nursery. Visit any time.</span>", th);
          /* Word and home */
          const w = num(g.word, 0), kn = (g.wknow || []).length;
          let wd = g.wpub ? "Public. You posted it." : w >= 3 ? "A rumor. People are talking." : w > 0 ? "A few people have noticed." : "Nobody knows. Yet.";
          if (kn) wd += " (" + kn + " " + (kn === 1 ? "person knows" : "people know") + ")";
          if (v("$ALXREV_GF_WORD") !== false) h += sec("🗣️ Word around town", wd, th);
          const hm = [];
          const sus = num(g.sus, 0);
          hm.push(g["told dad"] ? "Your stepdad knows about you two." : "Your stepdad doesn't know." + (sus >= 8 ? " <b style='color:#ff8a8a'>He's about to ask.</b>" : sus >= 6 ? " He's suspicious." : sus >= 4 ? " He's started to notice." : ""));
          if (num(g.dwc, 0) > 0) hm.push("He's caught you " + g.dwc + " time" + (g.dwc === 1 ? "" : "s") + ".");
          if (g.door === "off") hm.push("🚪 Her door is off its hinges.");
          if (num(g.dwban, -1) >= day) hm.push("No nights together until day " + (g.dwban + 1) + ".");
          h += sec("🏠 Home", hm.join(" "), th);
          /* Her girls */
          const gg = v("$alxrev_gfg");
          if (gg && gg.met) { const op = gg.op || {}; const f = x => x >= 3 ? "💖" : x >= 1 ? "🙂" : x <= -3 ? "😠" : x <= -1 ? "😒" : "😐";
            h += sec("💅 Her girls", [["alxgirl kayla", "Kayla"], ["alxgirl bree", "Bree"], ["alxgirl mei", "Mei"]].map(p => f(num(op[p[0]], 0)) + " " + p[1] + " (" + num(op[p[0]], 0) + ")").join(" · "), th); }
        } else {
          h += sec("😈 It's over", "She's back to her old self, and she knows exactly where to push now. Scorned until day " + esc(g["scorned until"]) + ": her revenge comes twice as often.", th);
        }
        return h + "</div>";
      }
    });
  } catch (e) { try { console.error("[Alexia Revenge Nights] Us app:", e); } catch (e2) {} }
})();


/* 0.74.107: the 🏠 Home app. Your place with your partner at a glance: where, the bed, the rent and payday, the joint account,
   the house rules and this week's chores, strain, and what's going on today. Read-only. Shows while you live together. */
(function () {
  try {
    const H = () => window.XLowe || window.Harlowe;
    function plain(x) { if (x instanceof Map) { const o = {}; x.forEach((val, k) => { o[k] = plain(val); }); return o; } if (Array.isArray(x)) return x.map(plain); return x; }
    function v(n) { try { return plain(H().variable(n)); } catch (e) { return undefined; } }
    function run(code) { try { H().execute(code); return true; } catch (e) { return false; } }
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
    const num = (x, d) => (typeof x === "number" && isFinite(x)) ? x : d;
    function money(n) { n = Math.round(Number(n) || 0); return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString(); }
    function bar(val, max, col) { const p = Math.max(0, Math.min(100, Math.round(100 * val / max))); return "<div style='height:8px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden;margin:3px 0 6px'><div style='height:100%;width:" + p + "%;background:" + col + "'></div></div>"; }
    function sec(t, body, th) { return "<div class='ax-note' style='border-radius:10px;padding:8px 10px;margin:6px 0;background:" + th + "'><b>" + t + "</b><div style='margin-top:4px;font-size:13px;line-height:1.45'>" + body + "</div></div>"; }
    const apps = (window.PSEPhoneApps = window.PSEPhoneApps || []);
    const TIER = { 1: "Your first place", 2: "The condo over the bay", 3: "The big place" };
    const app = {
      id: "rc-home", icon: "🏠", label: "Home",
      show: () => { const hm = v("$pse_dt_home"); return !!hm && typeof hm === "object" && v("$pse_dt_on") !== false; },
      render: api => {
        const th = ((api && api.theme) || {}).them || "rgba(255,255,255,.10)";
        run('(display:"rc home snap")');
        const hm = v("$pse_dt_home") || {}, snap = v("$rc_home_snap") || {}, S = v("$pse_dt_S") || {}, day = num(v("$day"), 0);
        const p = S[hm.id] || {}, nm = esc(p.name || hm.name || "Your partner"), tier = num(hm.tier, 1), yours = hm.mode !== "theirs";
        let h = "<div class='alxnano'>";
        const pic = "img/" + (hm.bimg || "places/xpress/bedrooms/apartment garden complex.jpg");
        if (pic) h += "<img src='" + esc(pic) + "' style='width:100%;max-height:150px;object-fit:cover;border-radius:10px;margin-bottom:4px' onerror=\"this.style.display='none'\">";
        h += "<div style='display:flex;gap:10px;align-items:center;margin-bottom:4px'>" + (p.img ? "<img src='" + esc(p.img) + "' style='width:48px;height:48px;border-radius:50%;object-fit:cover' onerror=\"this.style.display='none'\">" : "") +
          "<div><b style='font-size:16px'>" + esc(TIER[tier] || TIER[1]) + "</b><br><span style='opacity:.8'>" + (yours ? nm + " lives with you" : "You live at " + nm + "'s") + " · since day " + esc(num(hm.day, day)) + " (" + Math.max(0, day - num(hm.day, day)) + " days)</span></div></div>";
        const st = num(hm.strain, 0);
        const bed = hm.bed === "split" ? "🛋️ Separate rooms" + (hm.bedwhy === "them" ? " (their call)" : hm.bedwhy === "you" ? " (your call)" : "") : "🛏️ Sharing a bed";
        h += sec("🏡 The place", bed + "<br>Strain: <b>" + st + "/10</b>" + bar(st, 10, st >= 7 ? "#b3261e" : st >= 4 ? "#e0a030" : "#4caf50") + (st >= 7 ? "🧊 The cold war." : st >= 4 ? "Tense." : "Calm.") +
          (p.married ? " · 💍 Married" : num(p.eng, -1) >= 0 ? " · 💍 Engaged" + (num(p.wedday, 0) >= day ? ", wedding day " + esc(p.wedday) : "") : "") +
          (snap.sunday && (p.rtr || []).indexOf && (p.rtr || []).indexOf("religious") >= 0 ? "<br>⛪ It's Sunday. Church first, everything else after." : "") +
          (num(hm.alone, -1) === day ? "<br>🌙 " + nm + " works late tonight." : ""), th);
        const rent = num(snap.rent, 250), ja = hm.ja || {}, owe = num(p.rentowe, 0);
        let mb = "Rent: <b>" + money(rent) + "</b> a week each" + (tier > 1 ? " (" + esc(TIER[tier]) + ")" : "") + ".<br>";
        mb += yours ? (owe > 0 ? "🧾 " + nm + " owes you <b>" + money(owe) + "</b>.<br>" : "🧾 " + nm + " is square with you.<br>") : (hm.paid ? "✅ Your half is paid this week.<br>" : "⏳ Your half is <b style='color:#ff8a8a'>due</b>.<br>");
        mb += "💼 " + esc(String(snap.job || "").trim() || "Between jobs") + (num(p.lastpay, 0) > 0 ? " · last check " + money(p.lastpay) : "") + (num(hm.payday, 0) > 0 ? " · payday " + (num(hm.payday, 0) <= day ? "today" : "day " + esc(hm.payday)) : "");
        if (num(hm.rbjcr, 0) > 0) mb += "<br>💋 Rent credit in trade: " + money(hm.rbjcr);
        if (ja.on) mb += "<br>💳 Joint account: <b>" + money(ja.bal) + "</b> (you put in " + money(ja.in) + ", took out " + money(ja.out) + ")";
        h += sec("💰 Money", mb + "<br><span style='opacity:.6;font-size:11px'>Details in Pelican Trust.</span>", th);
        const hr = hm.hr;
        if (hr && typeof hr === "object") {
          const ch = hr.ch === "you" ? "You do them" : hr.ch === "them" ? nm + " does them" : "Split down the middle";
          const gu = hr.gu === "ok" ? "Fine" : hr.gu === "no" ? "Never" : "Ask first";
          let rb = "🧹 Chores: <b>" + ch + "</b><br>🛏️ Overnight guests: <b>" + gu + "</b><br>📱 Phones: <b>" + (hr.ph === "open" ? "Open, no secrets" : "Private") + "</b><br>💞 Date night: <b>" + (hr.dn ? "Every week" : "Whenever") + "</b>";
          if (hr.ch !== "them") { const n = num(hm.hrch, 0); rb += "<br><br>This week: <b>" + Math.min(n, 3) + "/3</b> chore mornings" + bar(n, 3, n >= 3 ? "#4caf50" : "#e0a030") + (num(hm.hrchd, -1) === day ? "Done today. ✔️" : "Do your share from your bedroom in the morning.") + (num(hm.hrwk, 0) > 0 ? " Checked day " + esc(hm.hrwk) + "." : ""); }
          if (hr.dn) { const last = num(hm.hrdn, -99); rb += "<br>Last date night: " + (last < 0 ? "never" : last === day ? "tonight" : (day - last) + " days ago") + (day - last > 7 ? " <b style='color:#ff8a8a'>(overdue)</b>" : ""); }
          h += sec("📋 House rules", rb + "<br><span style='opacity:.6;font-size:11px'>Signed day " + esc(num(hm.hrday, day)) + ". Rewrite them at night every two weeks.</span>", th);
        } else h += sec("📋 House rules", "<span style='opacity:.7'>None yet. Sit down with " + nm + " one night and write some.</span>", th);
        const lt = hm.lt; if (lt && typeof lt === "object" && num(lt.day, -1) === day) h += sec("💌 Today", lt.done ? "You did the little thing today. 💕" : "Something small is waiting for you today. Look around the house.", th);
        return h + "</div>";
      }
    };
    const i = apps.findIndex(a => a && a.id === app.id); if (i >= 0) apps[i] = app; else apps.push(app);
  } catch (e) { try { console.error("[Relationships & Contracts] home app:", e); } catch (e2) {} }
})();

/* 0.74.169: Relationships & Contracts achievements. Registered on every page load, and put back if the game's list ever loses them
   (same approach as Alexia Revenge Nights). Given in the twee by "rc ach" ($rc_ach_k). */
(function () {
  function reg() {
    if (typeof window.achievements !== "function") return false;
    try {
      window.achievements("Relationships & Contracts",
        { name: "Mrs. & Mrs.", hint: "Marry a partner while you're both girls.", visible: "0", emoji: "💐", condition_name: "rc-mrsmrs",
          flavor: '(twirl:"Two brides, one bouquet toss, zero chill.","Nobody had to wear the tux.","The flower girl was confused. It was fine.")' },
        { name: "'Til Debt Do Us Part", hint: "Get divorced.", visible: "0", emoji: "💸", condition_name: "rc-divorce",
          flavor: '(twirl:"Married on a beach. Divorced in an office.","Half. Of everything.","The ring was nonrefundable too.")' },
        { name: "Baby Factory", hint: "Your partners have three babies with you.", visible: "0", emoji: "🏭", condition_name: "rc-babies",
          flavor: '(twirl:"The city\'s childcare knows you by name.","You\'re going to need a bigger fridge.","Three and counting.")' },
        { name: "Kept", hint: "Let a partner cover your rent four weeks running.", visible: "0", emoji: "🛋️", condition_name: "rc-kept",
          flavor: '(twirl:"Rent? Never heard of her.","Somebody\'s paying for that couch. Not you.","Lifestyle: subsidized.")' },
        { name: "Open Book", hint: "Tell a partner everything about a hookup, in person.", visible: "0", emoji: "📖", condition_name: "rc-openbook",
          flavor: '(twirl:"Every detail. Twice.","Honesty is a kink, actually.","They took notes.")' },
        { name: "Left Hanging", hint: "Get left tied up, and wait it out.", visible: "0", emoji: "🪢", condition_name: "rc-hanging",
          flavor: '(twirl:"Twenty minutes is a very long time.","You counted the ceiling tiles. Twice.","Good things come to those who wait. Tied up.")' },
        { name: "Footrest", hint: "Spend five femdom mornings at a partner's feet.", visible: "0", emoji: "🦶", condition_name: "rc-footrest",
          flavor: '(twirl:"Furniture, but make it romantic.","Ottoman of the year.","Your back has opinions.")' },
        { name: "Delete That", hint: "Get a partner to delete a video of you.", visible: "0", emoji: "🗑️", condition_name: "rc-delete",
          flavor: '(twirl:"Gone. Probably.","There\'s always a backup somewhere.","The internet never forgets. They did, though.")' },
        { name: "Teacher's Pet", hint: "Sign a Lover's Contract with every row checked.", visible: "0", emoji: "📋", condition_name: "rc-allrows",
          flavor: '(twirl:"All of the above.","You read the whole thing. And checked it all.","No limits. Just safewords.")' },
        { name: "Blue Monday", hint: "Take Blue Alex to bed.", visible: "0", emoji: "🔵", condition_name: "rc-bluebed",
          flavor: '(twirl:"Same eyes. New everything else.","It\'s still her. Mostly.","Don\'t tell Mom.")' },
        { name: "Gateway Approved", hint: "Win over a partner's whole friend group.", visible: "0", emoji: "🤝", condition_name: "rc-gateway",
          flavor: '(twirl:"The group chat likes you now.","You passed the vibe check.","Brunch invitations incoming.")' },
        { name: "Happily Ever After", hint: "Settle down for good with your spouse.", visible: "0", emoji: "🏡", condition_name: "rc-happyend",
          flavor: '(twirl:"The fence never did get painted.","Every anniversary, the lighthouse.","It\'s a happy life.")' },
        { name: "Lawyered Up", hint: "Win your divorce in court.", visible: "0", emoji: "⚖️", condition_name: "rc-dvwin",
          flavor: '(twirl:"He had a spreadsheet.","You kept everything with an engine.","Objection sustained. All of them.")' },
        { name: "Every Box Ticked", hint: "See every Lover's Contract row play out at least once.", visible: "0", emoji: "✅", condition_name: "rc-allscenes",
          flavor: '(twirl:"Completionist. In the bedroom.","You read the fine print. Then did it.","Nothing left to negotiate.")' }
      );
    } catch (e) { try { console.error("[Relationships & Contracts] achievements:", e); } catch (e2) {} }
    return true;
  }
  window.__rcAchReg = reg;
  function has() { try { var db = window.GE && window.GE.achievement_database; return !!(db && db.has("Relationships & Contracts|Mrs. & Mrs.")); } catch (e) { return true; } }
  function check() { if (!has()) reg(); }
  check();
  if (!window.__rcAchReg_watch) window.__rcAchReg_watch = setInterval(check, 4000);
})();

/* ── Settings export v5 (v4 0.75.37 / 0.28.37 export; v5 0.75.39 / 0.28.39 adds "Remember my options for new games", shared by every mod of ours: Alexia Revenge Nights, Crimes & Karma, Phone System Expanded,
   Relationships & Contracts, The Better Path, Femme Male, LESBIANED Patch, Squish Fix; whichever loads first defines it, a newer copy
   replaces an older one). Mod Options → "📤 Export settings (all our mods)" saves the Mod Options choices of EVERY one of these mods that is
   installed (only those choices: no save, no character) into one file, XCL-Settings_ALL_<date>_<player id>.json, and copies the same
   text to the clipboard. The file is an "xcl-settings-bundle": a list of the same per-mod records the v3 single-mod files held, so
   the author's "XCL Settings Stats.html" reads it (and still reads the old one-mod files). The player id is a random 8-letter tag kept in
   this computer's storage. XCLSettingsExport(mod, ver) still exports one mod, for older buttons. ── */
(function(){
	var V = 5;
	if (window.XCLSettingsExport && (window.XCLSettingsExport.v || 0) >= V) return;
	var RC_PSE = ["PSE_ALX_ON","PSE_DATE_ON","PSE_DT_NEGLECT","PSE_FEEL_ON","PSE_STEADY_ON"];
	var LZP = ["lzp_show","lzp_edit","lzp_men"];
	var NAMES = { ARN: "Alexia Revenge Nights", CK: "Crimes & Karma", PSE: "Phone System Expanded", RC: "Relationships & Contracts",
		BP: "The Better Path", FM: "Femme Male", LZP: "LESBIANED Patch", SQF: "Squish Fix" };
	var ORDER = ["PSE","CK","RC","ARN","BP","FM","LZP","SQF"];
	/* the options passage each mod always has: finds a mod installed in an older version that doesn't register itself */
	var OPTS = { ARN: "alexia revenge nights options", CK: "ck options", PSE: "pse options", RC: "rc options",
		BP: "bp options", FM: "femme male options", LZP: "lzp options", SQF: "squish fix options" };
	var mine = function(mod, k){
		if (mod === "LZP") return LZP.indexOf(k) >= 0;
		if (!/^[A-Z][A-Z0-9_]*$/.test(k) || /FORCE|DEBUG|_DEV\b|_DEV_|_ADV_/.test(k)) return false;
		if (mod === "ARN") return k.indexOf("ALXREV_") === 0;
		if (mod === "CK") return k.indexOf("CK_") === 0;
		if (mod === "RC") return k.indexOf("RC_") === 0 || RC_PSE.indexOf(k) >= 0;
		if (mod === "PSE") return k.indexOf("PSE_") === 0 && RC_PSE.indexOf(k) < 0;
		if (mod === "BP") return k.indexOf("BP_") === 0;
		if (mod === "FM") return k.indexOf("FM_") === 0;
		if (mod === "SQF") return k.indexOf("SQUISHFIX_") === 0;
		return false;
	};
	var plain = function(x, d){
		if (x === null || x === undefined) return null;
		var t = typeof x;
		if (t === "boolean" || t === "number" || t === "string") return x;
		if (d > 3) return null;
		if (Array.isArray(x)) return x.map(function(y){ return plain(y, d + 1); });
		if (x instanceof Map) { var o = {}; x.forEach(function(v, k){ o[String(k)] = plain(v, d + 1); }); return o; }
		return null;
	};
	var pid = function(){
		var id = null;
		try { id = localStorage.getItem("xcl.settings.player"); } catch(e) {}
		if (!id || !/^[a-z0-9]{8}$/.test(id)) {
			id = ""; var c = "abcdefghjkmnpqrstuvwxyz23456789";
			for (var i = 0; i < 8; i++) id += c.charAt(Math.floor(Math.random() * c.length));
			try { localStorage.setItem("xcl.settings.player", id); } catch(e) {}
		}
		return id;
	};
	var toast = function(msg){
		try {
			var d = document.createElement("div");
			d.textContent = msg;
			d.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:999999;background:#2b1840;color:#fff;border:2px solid #c77dff;border-radius:8px;padding:10px 16px;font-size:15px;max-width:80vw;box-shadow:0 4px 18px rgba(0,0,0,.5)";
			document.body.appendChild(d);
			setTimeout(function(){ d.remove(); }, 7000);
		} catch(e) {}
	};
	var vars = function(){
		var A = (window.XLowe && window.XLowe.API_ACCESS) || (window.Harlowe && window.Harlowe.API_ACCESS);
		return (A && A.STATE && A.STATE.variables) || {};
	};
	var passageNames = function(){
		var s = {};
		try {
			var A = (window.XLowe && window.XLowe.API_ACCESS) || (window.Harlowe && window.Harlowe.API_ACCESS);
			if (A && A.PASSAGES && A.PASSAGES.forEach) A.PASSAGES.forEach(function(p, k){ try { s[String((p && p.get && p.get("name")) || k)] = 1; } catch(e) {} });
		} catch(e) {}
		try { Array.prototype.forEach.call(document.querySelectorAll("tw-passagedata"), function(p){ s[p.getAttribute("name")] = 1; }); } catch(e) {}
		return s;
	};
	/* one mod's record, the same shape a v3 single-mod file had */
	var record = function(mod, ver, v, id, when){
		var s = {}, n = 0;
		Object.keys(v).sort().forEach(function(k){
			if (!mine(mod, k)) return;
			var p = plain(v[k], 0);
			if (p === null) return;
			s[k] = p; n++;
		});
		var defs = (window.XCLSettingsDefaults && window.XCLSettingsDefaults[mod]) || {};
		var changed = Object.keys(s).filter(function(k){ return (k in defs) && JSON.stringify(defs[k]) !== JSON.stringify(s[k]); });
		return { format: "xcl-settings", v: V, mod: mod, modName: NAMES[mod] || mod, modVersion: String(ver || ""), player: id,
			exported: when, changedCount: changed.length, changed: changed, settings: s, defaults: defs, _n: n };
	};
	var save = function(txt, name){
		try {
			var b = new Blob([txt], { type: "application/json" });
			var a = document.createElement("a");
			a.href = URL.createObjectURL(b); a.download = name; a.style.display = "none";
			document.body.appendChild(a); a.click();
			setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 4000);
		} catch(e) {}
		var copied = false;
		try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt); copied = true; } } catch(e) {}
		return copied;
	};
	/* old single-mod export, kept for buttons in older copies of our mods */
	var fn = function(mod, ver){
		try {
			var id = pid(), r = record(mod, ver, vars(), id, new Date().toISOString()), n = r._n; delete r._n;
			var name = "XCL-Settings_" + mod + "_" + String(ver || "x").replace(/[^0-9.]/g, "") + "_" + id + ".json";
			var copied = save(JSON.stringify(r, null, 1), name);
			toast("📤 " + (NAMES[mod] || mod) + ": " + n + " settings (" + r.changed.length + " changed from default) saved as " + name + (copied ? " (also copied to your clipboard)" : "") + ".");
			return name;
		} catch(e) { console.error("[XCL settings export]", e); toast("📤 Export didn't work: " + e.message); }
	};
	/* the one-button export: every installed mod of ours, one file */
	var all = function(){
		try {
			var reg = window.XCLOurMods || {}, pn = null, v = vars(), id = pid(), now = new Date(), when = now.toISOString();
			var mods = ORDER.filter(function(m){
				if (reg[m] !== undefined) return true;
				if (!pn) pn = passageNames();
				return !!pn[OPTS[m]];
			});
			var recs = [], total = 0, chg = 0;
			mods.forEach(function(m){
				var r = record(m, reg[m] || "", v, id, when);
				total += r._n; chg += r.changed.length; delete r._n;
				recs.push(r);
			});
			var out = { format: "xcl-settings-bundle", v: V, player: id, exported: when,
				modCount: recs.length, mods: recs };
			var p2 = function(x){ return (x < 10 ? "0" : "") + x; };
			var stamp = now.getFullYear() + "-" + p2(now.getMonth() + 1) + "-" + p2(now.getDate()) + "_" + p2(now.getHours()) + p2(now.getMinutes());
			var name = "XCL-Settings_ALL_" + stamp + "_" + id + ".json";
			var copied = save(JSON.stringify(out, null, 1), name);
			toast("📤 Saved " + total + " settings from " + recs.length + " mod" + (recs.length === 1 ? "" : "s") + " (" +
				recs.map(function(r){ return r.modName; }).join(", ") + "; " + chg + " changed from default) as " + name +
				(copied ? " (also copied to your clipboard)" : "") + ".");
			return name;
		} catch(e) { console.error("[XCL settings export]", e); toast("📤 Export didn't work: " + e.message); }
	};
	/* ── v5: Remember my options for new games (Dec 17). Like the game's own (set_storage:"local",...) options that carry over,
	   but for all our mods at once: while a game is running, our mods' Mod Options are kept in this computer's game storage
	   (XCLStorageHandler key "xclmod.remember.settings"; a newer save overwrites, mods not installed now keep their last copy). On a
	   NEW game (day 1, before $XCLMOD_RM is set) they are put back once, then $XCLMOD_RM = 1. Loading an older save never changes it,
	   it only becomes the remembered set. The switch is "xclmod.remember.on" (default on), shown as a button by .ui(). ── */
	var KEY = "xclmod.remember.settings", ON = "xclmod.remember.on";
	var sget = function(k, d){
		try { if (window.XCLStorageHandler && window.XCLStorageHandler.getItemSync) return window.XCLStorageHandler.getItemSync(k, d); } catch(e) {}
		try { var x = localStorage.getItem(k); return x === null ? d : JSON.parse(x); } catch(e) { return d; }
	};
	var sset = function(k, v){
		try { if (window.XCLStorageHandler && window.XCLStorageHandler.setItemSync) { window.XCLStorageHandler.setItemSync(k, v); return; } } catch(e) {}
		try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {}
	};
	var enc = function(x, d){
		if (x === null || x === undefined) return undefined;
		var t = typeof x;
		if (t === "boolean" || t === "number" || t === "string") return x;
		if (d > 5) return undefined;
		if (Array.isArray(x)) { var a = []; for (var i = 0; i < x.length; i++) { var e = enc(x[i], d + 1); if (e === undefined) return undefined; a.push(e); } return a; }
		if (x instanceof Map) { var m = [], bad = false; x.forEach(function(v, k){ var e = enc(v, d + 1); if (e === undefined) bad = true; else m.push([k, e]); }); return bad ? undefined : { __m: m }; }
		if (x instanceof Set) { var s2 = [], bad2 = false; x.forEach(function(v){ var e = enc(v, d + 1); if (e === undefined) bad2 = true; else s2.push(e); }); return bad2 ? undefined : { __s: s2 }; }
		return undefined;
	};
	var dec = function(x){
		if (x === null || typeof x !== "object") return x;
		if (Array.isArray(x)) return x.map(dec);
		if (Array.isArray(x.__m)) { var m = new Map(); x.__m.forEach(function(p){ m.set(p[0], dec(p[1])); }); return m; }
		if (Array.isArray(x.__s)) { var s2 = new Set(); x.__s.forEach(function(v){ s2.add(dec(v)); }); return s2; }
		return undefined;
	};
	var installed = function(){
		var reg = window.XCLOurMods || {}, pn = null;
		return ORDER.filter(function(m){
			if (reg[m] !== undefined) return true;
			if (!pn) pn = passageNames();
			return !!pn[OPTS[m]];
		});
	};
	var isOn = function(){ return sget(ON, true) !== false; };
	var last = "", mods0 = null;
	var snapshot = function(v){
		mods0 = mods0 || installed();
		var reg = window.XCLOurMods || {}, out = {};
		Object.keys(v).sort().forEach(function(k){
			for (var i = 0; i < mods0.length; i++) if (mine(mods0[i], k)) {
				var e = enc(v[k], 0);
				if (e !== undefined) { (out[mods0[i]] || (out[mods0[i]] = { ver: String(reg[mods0[i]] || ""), settings: {} })).settings[k] = e; }
				break;
			}
		});
		return out;
	};
	var restore = function(v){
		var b = sget(KEY, null);
		if (!b || typeof b !== "object" || !b.mods) return 0;
		var n = 0, names = [];
		(mods0 || (mods0 = installed())).forEach(function(m){
			var r = b.mods[m];
			if (!r || !r.settings) return;
			var c = 0;
			Object.keys(r.settings).forEach(function(k){
				if (!mine(m, k)) return;
				var val = dec(r.settings[k]);
				if (val === undefined) return;
				v[k] = val; c++;
			});
			if (c) { n += c; names.push(NAMES[m] || m); }
		});
		if (n) toast("🧠 Brought over your Mod Options from your last game: " + n + " settings (" + names.join(", ") +
			"). To start new games on the defaults, turn off \"Remember my options for new games\" in any of these mods' options.");
		return n;
	};
	var curPassage = function(){
		try { var p = document.querySelector("tw-passage[name]"); if (p) return String(p.getAttribute("name")); } catch(e) {}
		try { var A = (window.XLowe && window.XLowe.API_ACCESS) || (window.Harlowe && window.Harlowe.API_ACCESS); return String((A && A.STATE && A.STATE.passage) || ""); } catch(e) {}
		return "";
	};
	var tick = function(force){
		try {
			var v = vars();
			if (typeof v.day !== "number" || !(v.character instanceof Map)) { last = ""; return; }
			if (/character creat/i.test(curPassage())) return;
			if (typeof v.XCLMOD_RM !== "number") {
				v.XCLMOD_RM = 1;
				if (v.day <= 1 && isOn()) restore(v);
				last = "";
				return;
			}
			if (!isOn()) return;
			var s = snapshot(v), j = JSON.stringify(s);
			if (j === last && !force) return;
			last = j;
			var b = sget(KEY, null);
			if (!b || typeof b !== "object" || !b.mods) b = { v: 1, mods: {} };
			Object.keys(s).forEach(function(m){ b.mods[m] = s[m]; });
			b.saved = new Date().toISOString();
			sset(KEY, b);
		} catch(e) { console.error("[XCL remember options]", e); }
	};
	var ui = function(){
		setTimeout(function(){
			try {
				Array.prototype.forEach.call(document.querySelectorAll("span.xcl-remember"), function(sp){
					var draw = function(){
						var on = isOn();
						sp.innerHTML = "";
						var a = document.createElement("a");
						a.className = "xcl-remember-btn"; a.style.cursor = "pointer";
						a.textContent = (on ? "☑" : "☐") + " 🧠 Remember my options for new games";
						a.onclick = function(){ sset(ON, !isOn()); if (isOn()) tick(true); drawAll(); };
						var t = document.createElement("span");
						t.style.opacity = "0.75";
						t.innerHTML = " <i>" + (on ? "On: a new game starts with the Mod Options of all our mods as you last had them, instead of the defaults." :
							"Off: a new game starts our mods on their defaults.") + "</i>";
						a.title = t.textContent.trim(); sp.appendChild(a);
					};
					sp._xclDraw = draw; draw();
				});
			} catch(e) {}
		}, 0);
	};
	var drawAll = function(){ Array.prototype.forEach.call(document.querySelectorAll("span.xcl-remember"), function(sp){ if (sp._xclDraw) sp._xclDraw(); }); };
	if (window.XCLSettingsRemember && window.XCLSettingsRemember._timer) clearInterval(window.XCLSettingsRemember._timer);
	window.XCLSettingsRemember = { ui: ui, tick: tick, restore: function(){ return restore(vars()); }, isOn: isOn,
		_timer: setInterval(tick, 3000), _enc: enc, _dec: dec };
	try { window.addEventListener("beforeunload", function(){ tick(true); }); } catch(e) {}
	fn.v = V;
	fn.all = all;
	window.XCLSettingsExport = fn;
	window.XCLSettingsExportAll = all;
})();

/* This mod's defaults for the settings export (made from the source at build time). */
window.XCLSettingsDefaults = window.XCLSettingsDefaults || {};
window.XCLSettingsDefaults.RC = {"PSE_ALX_ON": true, "PSE_DATE_ON": true, "PSE_DT_NEGLECT": true, "PSE_FEEL_ON": true, "PSE_STEADY_ON": true, "RC_ALXDATE_ON": true, "RC_AW_ON": true, "RC_AXB_DAYS": 3, "RC_AXP_BLUE": 300, "RC_AXP_PURPLE": 300, "RC_AXP_SHOP": true, "RC_AXS_NORMAL": true, "RC_BD_ON": true, "RC_BL_ON": true, "RC_BRK_ON": true, "RC_BRK_PCT": 6, "RC_BZ_PREG": true, "RC_CHAD_ON": true, "RC_CK_CUCKED": true, "RC_CL_DATE_ON": true, "RC_CL_ON": true, "RC_CMP_ON": true, "RC_CQ_ON": true, "RC_CW_ON": true, "RC_DEPOSIT": 500, "RC_DRAWER_ON": true, "RC_DV_LAW": 1000, "RC_ERING": 1500, "RC_FDM_CHANCE": 18, "RC_FDM_ON": true, "RC_FOGKEEP_ON": true, "RC_FOG_ON": true, "RC_FOG_STEAL": true, "RC_FOG_STEAL_CHANCE": 5, "RC_GG_NET": true, "RC_JA_ON": true, "RC_JEALOUS_ON": true, "RC_JOB_ON": true, "RC_K_CH": false, "RC_K_SPANK": false, "RC_K_SPH": false, "RC_LDR_ON": true, "RC_LIVING": 200, "RC_LK_ON": true, "RC_LONE_ON": true, "RC_LS_ON": true, "RC_LZ_AFTER": true, "RC_MO_ON": true, "RC_MR_CHANCE": 30, "RC_MR_DOM": 3, "RC_MR_ON": false, "RC_MS_ON": true, "RC_NEST_ON": true, "RC_NG_DAYS": 7, "RC_NG_MAX": 3, "RC_NG_MIN": 46, "RC_NG_ON": true, "RC_NM_ON": true, "RC_NP_ON": true, "RC_NX_KINK": "Normal", "RC_NX_ON": true, "RC_NX_PEG": "Normal", "RC_NX_PLAIN": 20, "RC_OF_ON": true, "RC_OR_ON": true, "RC_OT_ON": true, "RC_PF_ON": true, "RC_PN_ON": true, "RC_PREG_FAST": false, "RC_PREG_ON": true, "RC_PR_TEXT_ON": true, "RC_PTW_DROP": 15, "RC_PTW_ON": true, "RC_PW_ON": true, "RC_RBJ_ON": true, "RC_RENT": 250, "RC_RUM_ON": true, "RC_SB_MIN": 40, "RC_SB_N2": 4, "RC_SB_N3": 9, "RC_SB_ON": true, "RC_SCR_ON": true, "RC_SD_ON": true, "RC_SHOP_ON": true, "RC_SUNDAY_ON": true, "RC_SX_ON": true, "RC_SX_RATE": "Normal", "RC_WAKE_ON": true, "RC_WCH_ON": true, "RC_WED_END_ON": true, "RC_WED_FLIRT_ON": true, "RC_WED_ON": true, "RC_WED_RING_ON": true, "RC_WJ_CHANCE": 40, "RC_WJ_ON": true, "RC_XFB_ON": true, "RC_YF_MODE": "Follow her pills", "RC_YF_ON": true, "RC_ZZ_ON": true};
(window.XCLOurMods = window.XCLOurMods || {}).RC = "0.75.250";

/* ── 0.75.17: couple selfies for Looksy on dates (Relationships & Contracts) ──
   Photo spots for the places a date puts you ($current_location "Bar", "Mall", "Beyond Bliss (a date)", "Their Place"). They have no
   parent, so they never show in a location menu: only the date's own "📸 Couple selfie" link ("rc lk selfie") posts from them, with
   your partner (or Alexia) in $looksy_with, the game's duo partner (like the beach friend). */
(function () {
	var tries = 0;
	function duo(lead) { return { topic: "date", note: "posted with {name}", views: 1.3, likes: 1.35, followers: 1.2, axis_bias: { cute: 0.05, sincere: 0.04 }, spicy_traits: ["slut", "bimbo"], spicy_bias: { thirsty: 0.04 }, lead: lead }; }
	var SPOTS = [
		{ id: "rc_date_bar", locations: ["Bar"], label: "Take a date selfie", tooltip: "Post the two of you to Looksy.", topic: "date", sort: 40,
			lead: ["You hold your phone up over the bar and find the light."], placeholders: ["date night 🍸", "drinks with my favorite person", "two drinks in and still cute"],
			duo: duo(["{name} leans in over the bar and puts a hand on your knee, right in the shot.", "{name} steals your drink for the picture and grins.", "{name} kisses your cheek just as you take it."]) },
		{ id: "rc_date_mall", locations: ["Mall"], label: "Take a date selfie", tooltip: "Post the two of you to Looksy.", topic: "shopping", sort: 40,
			lead: ["You find a mirror in the store and hold your phone up."], placeholders: ["mall date 🛍️", "they carried my bags. keeping them", "date day haul"],
			duo: duo(["{name} squeezes into the fitting room mirror next to you, holding up a bag.", "{name} wraps an arm around your waist and smiles at the mirror.", "{name} pulls a silly face at the last second."]) },
		{ id: "rc_date_club", locations: ["Beyond Bliss (a date)"], label: "Take a date selfie", tooltip: "Post the two of you to Looksy.", topic: "party", sort: 40,
			lead: ["The lights flash pink and blue and you hold your phone up high."], placeholders: ["club night with my person 💕", "we closed the place down", "dance floor date"],
			duo: duo(["{name} pulls you close under the lights, flushed from dancing.", "{name} throws an arm around your neck and shouts something you'll never hear.", "{name} laughs into your shoulder as the flash goes off."]) },
		{ id: "rc_date_home", locations: ["Their Place"], label: "Take a date selfie", tooltip: "Post the two of you to Looksy.", topic: "bed", sort: 40,
			lead: ["The movie's paused and you hold your phone up over the couch."], placeholders: ["movie night 🍿", "lazy date is the best date", "their place, their blanket, my rules"],
			duo: duo(["{name} pulls the blanket up over both of you and leans in.", "{name} rests a head on your shoulder, half asleep already.", "{name} kisses your temple right as you take it."]) }
	];
	function reg() {
		var L = window.GE && window.GE.Looksy;
		if (!L || !L.PostSpots || typeof L.PostSpots.register !== "function") { if (++tries < 300) setTimeout(reg, 200); return; }
		try { SPOTS.forEach(function (s) { L.PostSpots.register(s); }); } catch (e) { if (window.console) console.warn("[rc] looksy spots", e); }
	}
	reg();
})();

/* ── Looksy bridge (shared by Alexia Revenge Nights, Crimes & Karma, Phone System Expanded, Relationships & Contracts; Dec 2026).
   The game's Looksy is your own social page (GE.Looksy). (xcl_lk:) gives Harlowe a plain summary of it, or 0 with no page:
   on, handle, followers, brand ("clean"/"tease"/"lewd"/"nude"), tier (forum-thread infamy 0-3), shown (parts shown hard),
   posts_total, last_post_day, tips, ads, paid_out, subs, wall_open, wall_earned, leak_day (-99 = never), day,
   posts (last 6: d, pt, img, exp 0-3, wall "", "subs" or "ppv", views, likes, tips, w (posted with), cap, loc),
   irl (fans you met: eid, d, how sweet/nice/ignored/rude/pic/blew/fucked, name, place, who, g "f" for a girl).
   v2 (0.75.16): posts by our characters in Looksy's feed (the game's Trending hook, like JoyRide and street racing). Each mod adds
   to $xcl_lk_feed: (dm: "key" (unique), "d" (day), "by" (mod), "handle", "name", "avatar", "photo" ("" or img/...), "cap",
   "tag", "place", "act" (a passage run by the post's button, "" for none), "label" (the button), "acted").
   The button's passage gets the post as $xcl_lk_act, and can put a reply in $xcl_lk_msg. Shown: today's and yesterday's.
   The newest of our mods to load defines it; the rest reuse it. ── */
(function () {
	"use strict";
	var V = 2;
	if (window.XCLLooksyBridge && window.XCLLooksyBridge.v >= V) return;
	function g(o, k, d) { if (!o) return d; try { if (typeof o.get === "function") return o.has(k) ? o.get(k) : d; return Object.prototype.hasOwnProperty.call(o, k) ? o[k] : d; } catch (e) { return d; } }
	function plain(e) { if (e instanceof Map) { var t = {}; e.forEach(function (v, k) { t[k] = plain(v); }); return t; } if (Array.isArray(e)) return e.map(plain); return e; }
	function n(x) { return Number(x) || 0; }
	var B = { v: V };
	B.summary = function () {
		var L = window.GE && window.GE.Looksy;
		if (!L || !L.Irl || typeof L.Irl.page !== "function") return null;
		var p = null;
		try { p = L.Irl.page(); } catch (e) { p = null; }
		if (!p || !p.L) return null;
		var Lk = p.L, w = {};
		try { if (L.Wall && typeof L.Wall.read === "function") w = plain(L.Wall.read(Lk)) || {}; } catch (e) { w = {}; }
		var log = plain(g(Lk, "post_log", [])) || [];
		if (!Array.isArray(log)) log = [];
		var posts = log.slice(-6).map(function (x) {
			x = x || {};
			return { d: n(x.d), pt: String(x.pt || ""), img: String(x.img || ""), exp: n(x.exp && x.exp.max), wall: String(x.wall || ""),
				views: n(x.views), likes: n(x.likes), tips: n(x.tips_amount), w: x["with"] ? String(x["with"].name || "") : "",
				cap: String(x.cap_text || "").slice(0, 140), loc: String(x.loc || "") };
		});
		var irl = plain(g(Lk, "irl", [])) || [];
		if (!Array.isArray(irl)) irl = [];
		irl = irl.map(function (x) {
			x = x || {};
			return { eid: String(x.eid || ""), d: n(x.d), how: String(x.how || ""), name: String(x.name || ""), place: String(x.place || ""), who: String(x.who || ""), g: String(x.g || "") };
		});
		return { on: true, handle: String(p.handle || ""), followers: n(p.followers), brand: String(p.brand || "clean"), tier: n(p.tier),
			shown: (p.shown || []).map(String), posts_total: n(g(Lk, "total_posts", 0)), last_post_day: Number(g(Lk, "last_post_day", -1)),
			tips: n(g(Lk, "total_tips_amount", 0)), ads: n(g(Lk, "total_ad_revenue", 0)), paid_out: n(g(Lk, "total_paid_out", 0)),
			subs: n(w.subs), wall_open: !!w.open, wall_earned: n(w.earned), leak_day: w.leak_day == null ? -99 : n(w.leak_day),
			day: n(p.day), posts: posts, irl: irl };
	};
	function hv(k, d) { try { var H = window.XLowe || window.Harlowe; var x = H.variable(k); return x == null ? d : x; } catch (e) { return d; } }
	function hset(k, x) { try { (window.Harlowe || window.XLowe).variable(k, x); } catch (e) {} }
	function feed() { var f = hv("$xcl_lk_feed", null); return Array.isArray(f) ? f : []; }
	function hash(s) { s = String(s); var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; }
	function img(p) { p = String(p || ""); if (!p) return ""; var m = /src=["']([^"']+)["']/i.exec(p); if (m) p = m[1]; return /^(img\/|https?:|data:|\/)/.test(p) ? p : "img/" + p; }
	B.feed = function () { return feed().map(plain); };
	B.provider = {
		id: "xclmods", tag: "#summercity", priority: 80,
		cacheKey: function () { var day = n(hv("$day", 0)); return JSON.stringify(feed().map(plain).filter(function (x) { return n(x.d) >= day - 1; }).map(function (x) { return [x.key, !!x.acted]; })); },
		posts: function (day) {
			day = n(day);
			return feed().map(plain).filter(function (x) { return x && (n(x.d) === day || n(x.d) === day - 1); }).map(function (x) {
				var h = hash(x.key), views = 300 + (h * 977) % 9000;
				var o = { id: "xcl-" + String(x.key), handle: String(x.handle || "someone"), name: String(x.name || ""), avatar: img(x.avatar), photo: img(x.photo),
					place: String(x.place || ""), caption: String(x.cap || ""), views: views, likes: Math.round(views * (0.06 + (h % 17) / 100)), tag: String(x.tag || "#summercity") };
				if (x.act && !x.acted) o.action = { provider: "xclmods", key: String(x.key), label: String(x.label || "❤️ Like") };
				return o;
			});
		},
		act: function (key) {
			var f = feed(), hit = null;
			f.forEach(function (m) { if (m && typeof m.get === "function" && String(m.get("key")) === String(key)) hit = m; });
			if (!hit || !hit.get("act") || hit.get("acted")) return { ok: false, message: "That's gone." };
			hset("$xcl_lk_act", hit); hset("$xcl_lk_msg", "");
			try { window.XLowe.displayPassage(String(hit.get("act"))); } catch (e) { if (window.console) console.warn("[xcl_lk] action", e); return { ok: false, message: "That didn't work." }; }
			var msg = String(hv("$xcl_lk_msg", "") || "");
			hset("$xcl_lk_feed", feed().map(function (m) { if (m && typeof m.get === "function" && String(m.get("key")) === String(key)) { var c = new Map(m); c.set("acted", true); return c; } return m; }));
			hset("$xcl_lk_act", 0);
			return { ok: true, message: msg || "Done." };
		}
	};
	function regFeed() {
		try {
			window.GE = window.GE || {}; window.GE.Looksy = window.GE.Looksy || {};
			if (window.GE.Looksy.Trending && typeof window.GE.Looksy.Trending.register === "function") window.GE.Looksy.Trending.register(B.provider);
			else (window.GE.Looksy.pendingTrending = window.GE.Looksy.pendingTrending || []).push(B.provider);
		} catch (e) { if (window.console) console.warn("[xcl_lk] feed", e); }
	}
	function reg() {
		var H = window.Harlowe;
		if (!H || typeof H.macro !== "function") { setTimeout(reg, 50); return; }
		try {
			H.macro("xcl_lk", function () {
				try { var s = B.summary(); if (!s) return 0; return typeof window.toMapDeep === "function" ? window.toMapDeep(s) : 0; }
				catch (e) { if (window.console) console.warn("[xcl_lk]", e); return 0; }
			});
		} catch (e) { if (window.console) console.warn("[xcl_lk] macro registration failed", e); }
	}
	window.XCLLooksyBridge = B;
	reg();
	regFeed();
})();
/* ── end Looksy bridge ── */

/* ── 0.75.33 (player feedback): the Night screen's "💞 Love life" / "🌙 Alexia Revenge Nights" boxes (passage "rc night menu").
   Empty sections and boxes hide; each box's summary shows how many buttons are inside. ── */
(function () {
  try {
    if (window.__rcNightMenu) return; window.__rcNightMenu = true;
    var css = "details.rc-nm{margin:6px 0;border:1px solid rgba(255,179,209,.35);border-radius:8px;padding:2px 8px;background:rgba(255,179,209,.06)}" +
      "details.rc-nm>summary{cursor:pointer;font-weight:600;padding:4px 0;color:#ffb3d1;list-style-position:inside}" +
      "details.rc-nm:not(:has(tw-link)){display:none}.rc-nsec:not(:has(tw-link)){display:none}" +
      ".rc-nsh{font-size:.85em;opacity:.75;margin:6px 0 2px;border-bottom:1px solid rgba(255,255,255,.12)}";
    var st = document.createElement("style"); st.id = "rc-night-menu-css"; st.textContent = css; (document.head || document.documentElement).appendChild(st);
    var queued = false;
    function upd() { queued = false; try { document.querySelectorAll("details.rc-nm").forEach(function (d) { var n = d.querySelectorAll("tw-link").length; var s = d.querySelector(".rc-nmc"); if (s) { var tx = n ? " (" + n + ")" : ""; if (s.textContent !== tx) s.textContent = tx; } }); } catch (e) {} }
    new MutationObserver(function () { if (queued) return; if (!document.querySelector("details.rc-nm")) return; queued = true; requestAnimationFrame(upd); })
      .observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) { try { console.error("[Relationships & Contracts] night menu:", e); } catch (e2) {} }
})();

/* ── XCL shared cage check (0.75.87 / 0.28.87): one answer to "is the player caged?" for every mod ──
   Shipped in Phone System Expanded, Crimes and Karma, Relationships and Contracts and Alexia Revenge Nights; whichever loads first registers it.
   Harlowe:  (player_caged:)        -> true / false
             (player_cage_kinds:)   -> array of where the cage(s) came from: "xcage" (Get Caged: Redux), "alxcu" (Cucked),
                                       "neon" (Neon Desires / PEGGED worn chastity cage), "arn" (Alexia Revenge Nights' own cage),
                                       "mistress", "lexi", "stepdad" (ARN story cages)
             (player_cage_holder:)  -> who holds the key (a name), "" if nobody / yourself
             (player_cage_holder_id:) -> that person's npc id, "" if unknown
   JS:       window.xclCageInfo() -> {caged, kinds, holder, holderId}
   Other authors: if your mod adds a cage, tell us its flag and we'll add it here, so every mod sees it. */
(function () {
  try {
    if (!window.xclCageInfo) {
      var vars = function () { try { var A = (window.Harlowe && window.Harlowe.API_ACCESS) || (window.XLowe && window.XLowe.API_ACCESS); return (A && A.STATE && A.STATE.variables) || {}; } catch (e) { return {}; } };
      var g = function (m, k) { try { if (m && typeof m.get === "function") return m.get(k); if (m && typeof m === "object") return m[k]; } catch (e) {} return undefined; };
      var yes = function (x) { return x === true || x === "true"; };
      var s = function (x) { return (x === undefined || x === null) ? "" : String(x); };
      window.xclCageInfo = function () {
        var v = vars(), out = { caged: false, kinds: [], holder: "", holderId: "" };
        var add = function (k, h, id) { out.kinds.push(k); if (!out.holder && s(h)) { out.holder = s(h); out.holderId = s(id); } };
        try {
          var ch = v.character, al = v.alxrev, ac = v.alxrev_ch, ff = v.alxrev_ff;
          if (yes(g(ff, "lock"))) add("mistress", "Mistress " + s(v.alxrev_ms_name), s(v.alxrev_ms_girl));
          if (yes(g(al, "lex lock"))) add("lexi", "Alexia", "alexia");
          if (yes(g(al, "mto lock"))) add("stepdad", s(g(v.stepdad, "name")) || "your stepdad", "stepdad");
          if (yes(g(ac, "lock"))) add("arn", g(ac, "holder"), g(ac, "holder id"));
          if (yes(g(ch, "alxgc xcaged"))) { var t = v.alxgc_tracker; add("xcage", g(t, "captor name"), g(t, "captor")); }
          if (yes(g(ch, "alxcu caged"))) { var kid = s(g(ch, "alxcu cage keyholder")); add("alxcu", g(g(v.npcs, kid), "name"), kid); }
          if (s(g(v.accessories, "cock")) === "chastity cage" && out.kinds.indexOf("arn") < 0) add("neon", "", "");
        } catch (e) {}
        out.caged = out.kinds.length > 0;
        return out;
      };
      window.xclCageInfo.v = 1;
    }
    if (!window.__xclCageMacros) {
      var reg = function () {
        if (!window.Harlowe || typeof window.Harlowe.macro !== "function") return false;
        try {
          window.Harlowe.macro("player_caged", function () { try { return !!window.xclCageInfo().caged; } catch (e) { return false; } });
          window.Harlowe.macro("player_cage_kinds", function () { try { return window.xclCageInfo().kinds.slice(); } catch (e) { return []; } });
          window.Harlowe.macro("player_cage_holder", function () { try { return window.xclCageInfo().holder; } catch (e) { return ""; } });
          window.Harlowe.macro("player_cage_holder_id", function () { try { return window.xclCageInfo().holderId; } catch (e) { return ""; } });
        } catch (e) {}
        return true;
      };
      window.__xclCageMacros = true;
      if (!reg()) { var n = 0, tm = setInterval(function () { if (reg() || ++n > 400) clearInterval(tm); }, 50); }
    }
  } catch (e) {}
})();

/* 0.75.115: a partner who lives with you (or Alexia, or a stay-over) isn't "walked out" after sex. R&C marks the aftermath with
   .rc-livaft (data-k night/day/split); the game's "Walk her out" link (and other mods' copies of it) gets a fitting label. */
(function () {
  try {
    var L = { night: "😴 Fall asleep together", day: "Get on with the day", split: "Say goodnight" };
    /* 0.75.239: the same for a man who lives here (or a partner on Blue/Clone): the game's lines about him leaving, visiting and knocking. */
    var S = [
      [/Before he leaves, /g, "Before he falls asleep, "], [/ leaves more attracted to you/g, " is more attracted to you"],
      [/ pill on the way out\. /g, " pill on the nightstand. "], [/on his way out/g, "on his way to the shower"], [/on the way out/g, "on the way to the shower"],
      [/on the way over/g, "on the way home"], [/I'll let myself out\./g, "I'll get you a towel."], [/ before I leave\b/g, " in the morning"],
      [/ when I come over next/g, " next time"], [/(the )?next time I come over/g, "next time"], [/Every\. Time\. I\. Come\. Over\./g, "Every. Single. Time."],
      [/an hour before I come over/g, "an hour before bed"], [/before I come over/g, "before bed"], [/when I come over/g, "when I get home"], [/I came over for/g, "I came home for"],
      [/before I knock/g, "before I get home"], [/when I (show up|get here)/g, "when I get home"], [/ answering the door/g, " waiting for me"], [/I didn't drive over here/g, "I didn't stay up"],
      [/let him drive home thinking/g, "let him fall asleep thinking"], [/[Nn]ext time I text you I'm on the way\?/g, "Next time I text you I'm on my way home?"],
      [/after he leaves/g, "after he falls asleep"], [/gathers his jacket and pauses at the door/g, "pauses at the bathroom door"], [/(this|your|the) next visit/g, "next time"], [/For the next visit/g, "For next time"], [/next visit/g, "next time"], [/waste a visit/g, "waste a night"],
      [/collecting his keys from your dresser/g, "collecting his shirt from your dresser"], [/lacing up his shoes/g, "pulling his shorts back on"], [/fiddling with his keys/g, "fiddling with the blanket"], [/Bye, /g, "Night, "]
    ];
    function alone() {
      var m = document.querySelector("tw-story .rc-lvnight"); if (!m) return;
      var nm = (m.textContent || "").trim(), c = document.querySelectorAll("tw-story .center"); if (!nm) return;
      for (var i = 0; i < c.length; i++) {
        var w = document.createTreeWalker(c[i], NodeFilter.SHOW_TEXT), n, T = [], all = "";
        while ((n = w.nextNode())) { T.push([n, all.length]); all += n.nodeValue; }
        var r = /You're\s+(alone|standing|by yourself)\s+in\s+your bedroom\./.exec(all); if (!r) continue;
        var a = r.index, z = a + r[0].length, put = false;
        T.forEach(function (t) {
          var s = t[1], v = t[0].nodeValue, e = s + v.length; if (e <= a || s >= z) return;
          t[0].nodeValue = v.slice(0, Math.max(0, a - s)) + (put ? "" : "You're in your bedroom, and " + nm + " is already on their side of the bed.".replace("their", m.getAttribute("data-h") || "their")) + v.slice(Math.min(v.length, z - s)); put = true;
        });
        return;
      }
    }
    function stays() {
      var p = document.querySelectorAll("tw-story tw-passage");
      for (var i = 0; i < p.length; i++) {
        var w = document.createTreeWalker(p[i], NodeFilter.SHOW_TEXT), n;
        while ((n = w.nextNode())) {
          var a = n.nodeValue, b = a;
          if (!a || a.length < 5) continue;
          for (var k = 0; k < S.length; k++) b = b.replace(S[k][0], S[k][1]);
          if (b !== a) n.nodeValue = b;
        }
      }
    }
    var busy = false;
    function run() {
      busy = false;
      if (document.querySelector("tw-story .rc-lvguy")) stays();
      if (document.querySelector("tw-story .rc-lvnight")) alone();
      var mk = document.querySelector("tw-story .rc-livaft");
      if (!mk) return;
      var lb = L[mk.getAttribute("data-k")] || L.night;
      var ls = document.querySelectorAll("tw-story tw-link");
      for (var i = 0; i < ls.length; i++) { if ((ls[i].textContent || "").trim() === "Walk her out") ls[i].textContent = lb; }
    }
    var obs = new MutationObserver(function () { if (!busy) { busy = true; setTimeout(run, 30); } });
    function start() { var st = document.querySelector("tw-story"); if (st) obs.observe(st, { childList: true, subtree: true }); else setTimeout(start, 500); }
    start();
  } catch (e) { console.error("[Relationships & Contracts] live-in aftermath", e); }
})();

;/* 0.75.186: XCLDeferHook(hook, passage) - fill an empty named hook with (display: passage) one tick later, as a fresh X-Lowe program.
   The bar chat options sit under many [around] layers and every click there renders inside the last one, so deep options hit
   X-Lowe's 50-level cap ("Printing this expression may have trapped me in an infinite loop"). A fresh program starts at depth 0.
   Shared by our mods (first one to load defines it). */
(function () { if (window.XCLDeferHook) return; window.XCLDeferHook = function (h, p) { setTimeout(function () { try { if (!document.querySelector('tw-hook[name="' + h + '"]')) return; window.XLowe.execute('(replace:?' + h + ')[(display:"' + String(p).replace(/"/g, "") + '")]'); } catch (e) { try { console.warn("[XCLDeferHook]", h, e); } catch (e2) {} } }, 0); return ""; }; })();
/* Mod Options: one launcher tab per mod, named with its emoji and title (passages: main, Advanced, Inactive). */
(function(){var g={id:"rc",ownerId:"relationships-and-contracts",label:"💞 Relationships & Contracts",passages:["rc options","rc options advanced"]},n=0;(function t(){var s=window.XCLModSettings;if(s&&typeof s.registerGroup==="function"){try{s.registerGroup(g)}catch(e){}return}if(++n<240)setTimeout(t,250)})()})();

/* Scene names stay put (Dec 21, player report: "The string ... isn't the same type of data as the number 0" in the contract
   scenes). On a new screen the game draws the stats panel BEFORE the scene's text, and any mod's panel code that uses a temp variable with
   the same name as the scene's (say _n) overwrites it first. Our scenes call (xcl_keep:): "in" just before (screen:) remembers the scene's
   own temp variables, "text" puts them back before the text is drawn, "after" remembers what the text left, "end" puts that back once the
   side panels are done (for the links). Nothing goes into the save. The same block is in all four mods; whichever loads first adds it. */
(function () {
  "use strict";
  var W = window, stack = [];
  function own(section) {
    var out = [], o = section && section.stackTop && section.stackTop.tempVariables;
    while (o && o !== Object.prototype && !Object.prototype.hasOwnProperty.call(o, "TwineScript_ObjectName")) {
      var obj = o;
      Object.keys(obj).forEach(function (k) { if (k.indexOf("TwineScript") !== 0) out.push([obj, k, obj[k]]); });
      o = Object.getPrototypeOf(o);
    }
    return out;
  }
  function putBack(list) { list.forEach(function (x) { if (x[0][x[1]] !== x[2]) x[0][x[1]] = x[2]; }); }
  function add() {
    if (W.xclSceneKeep) return true;
    if (!W.Harlowe || typeof W.Harlowe.macro !== "function") return false;
    try {
      W.Harlowe.macro("xcl_keep", function (step) {
        try {
          if (step === "in") { stack.push(own(this.section)); if (stack.length > 12) stack.shift(); return ""; }
          var top = stack.length - 1;
          if (top < 0) return "";
          if (step === "text") putBack(stack[top]);
          else if (step === "after") stack[top] = stack[top].map(function (x) { return [x[0], x[1], x[0][x[1]]]; });
          else if (step === "end") putBack(stack.pop());
        } catch (e) { console.warn("[xcl_keep]", e); }
        return "";
      });
      W.xclSceneKeep = true;
    } catch (e) { W.xclSceneKeep = true; }
    return true;
  }
  (function go(n) { if (!add() && n < 200) setTimeout(function () { go(n + 1); }, 50); })(0);
})();
