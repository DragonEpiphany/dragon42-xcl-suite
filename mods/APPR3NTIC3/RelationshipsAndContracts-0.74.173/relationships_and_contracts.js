/* Relationships & Contracts 0.74.173 - JavaScript.
   GE.RC.status(id), .partners(), .end(id): set $rc_in, run the passage of the same name, return $rc_out as a plain object.
   GE.RC.on(type, fn) / off(type, fn): hear events ("*" for all): steady, breakup, moved in, moved out, signed, baby, feel.
   Below that: the phone apps (📜 Contracts, 💞 Partner, 💕 Us and Alexia's contract page), moved from Phone System Expanded in
   0.74.65. They add themselves to window.PSEPhoneApps, so they show only when Phone System Expanded is installed. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  W.GE = W.GE || {};
  var VERSION = "0.74.173";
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
      return "<div class='ax-note' style='border-radius:10px;padding:8px 10px;background:" + th + "'><b>" + esc(r.e) + " " + esc(r.n) + "</b><br><span style='opacity:.75;font-size:12px'>" + (set ? "Your terms for this one." : "Not set yet, so it works both ways. Here's a start, from who's in charge.") + "</span>" +
        (k === "open" ? "<div class='ax-sec'>Who can see other people</div><div class='ax-note' style='opacity:.75;font-size:12px'>Both of you. This one always goes both ways.</div>" : k === "cuck" ? "<div class='ax-sec'>Who sees someone else</div>" + radio("cklc-who", "me", who === "me", esc(nm.her || "They") + " sees others, you watch") + radio("cklc-who", "both", who === "both", "Either of us") + radio("cklc-who", "her", who === "her", "You see others, " + esc(nm.her || "They") + " watches") : "<div class='ax-sec'>Who it's done to</div>" + radio("cklc-who", "me", who === "me", "On me (" + you + ")") + radio("cklc-who", "both", who === "both", "Both of us") + radio("cklc-who", "her", who === "her", "On " + esc(nm.herp || "them") + " (" + her + ")")) +
        "<div class='ax-sec'>Who's on top</div>" + radio("cklc-top", "her", top === "her", her) + radio("cklc-top", "you", top === "you", you) + radio("cklc-top", "switch", top === "switch", "🔄 Switch") +
        (cd.length ? "<div class='ax-sec'>Considerations</div>" + cd.map(c => cbox("data-cklc-tc='" + esc(c[0]) + "'", cs.indexOf(c[0]) >= 0, esc(c[1]))).join("") : "") +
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
      show: () => { try { run('(display:"pse dt load")'); return (v("$pse_dt_on") === true || !!AX()) && partners().length > 0; } catch (e) { return false; } },
      render: api => {
        const th = ((api && api.theme) || {}).them || "rgba(255,255,255,.10)";
        const ps = partners(); if (!ps.length) return "<div class='ax-note'>No partner yet.</div>";
        if (!ps.some(p => p.id === sel)) sel = ps[0].id;
        const p = ps.find(x => x.id === sel); const lc = p.lc || {}; const day = Number(v("$day")) || 0;
        run('(display:"pse lc rows")'); const rows = v("$pse_lc_rows") || []; const nm = esc(p.name || "Them");
        let h = "<div class='alxnano'>" + (msg ? "<div class='ax-note' style='margin-bottom:6px'>" + esc(msg) + "</div>" : "");
        if (ps.length > 1) h += "<div style='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px'>" + ps.map(x => "<button class='ax-btn' data-cklc-sel='" + esc(x.id) + "'" + (x.id === sel ? " style='font-weight:700'" : "") + ">" + esc(x.name || x.id) + "</button>").join("") + "</div>";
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
        h += "<div class='ax-note' style='border-radius:10px;padding:8px 10px;background:" + th + "'>📜 <b>Lover's Contract with " + nm + "</b><br><span style='opacity:.75'>Signed day " + esc(lc.day) + ". Style: <b>" + (lc.kinky ? "Kinky" : "Sweet") + "</b> <button class='ax-btn' data-cklc-op='style' style='font-size:11px;padding:1px 5px'>✍</button> · Children: <b>" + (lc.kids ? "yes" : "no") + "</b> <button class='ax-btn' data-cklc-op='kids' style='font-size:11px;padding:1px 5px'>✍</button></span></div>";
        pend.forEach(q => { const r = rows.find(x => x.k === q.k) || { e: "", n: q.k };
          if (q.kind === "tobj") { h += "<div class='ax-note'>💬 " + nm + " doesn't like your terms for <b>" + esc(r.e + " " + r.n) + "</b>: <button class='ax-btn' data-cklc-tobj='" + esc(q.k) + "' data-ch='mid'>🤝 Meet in the middle</button> <button class='ax-btn' data-cklc-tobj='" + esc(q.k) + "' data-ch='hers'>Let " + nm + " have it</button> <button class='ax-btn' data-cklc-tobj='" + esc(q.k) + "' data-ch='keep'>💋 Keep yours (Charm 9)</button></div>"; return; }
          if (q.kind === "want") h += "<div class='ax-note'>💭 " + nm + " would love <b>" + esc(r.e + " " + r.n) + "</b>. <button class='ax-btn' data-cklc-want='" + esc(q.k) + "' data-yes='1'>✔ Okay</button> <button class='ax-btn' data-cklc-want='" + esc(q.k) + "' data-yes='0'>✖ No</button></div>";
          else h += "<div class='ax-note'>💬 " + nm + " wants to talk about <b>" + esc(r.e + " " + r.n) + "</b> (" + (q.kind === "no" ? "11" : "9") + "): <button class='ax-btn' data-cklc-arg='" + esc(q.k) + "' data-stat='charm'>💋 Charm</button> <button class='ax-btn' data-cklc-arg='" + esc(q.k) + "' data-stat='intellect'>🧠 Intellect</button> <button class='ax-btn' data-cklc-arg='" + esc(q.k) + "' data-stat='fitness'>💪 Fitness</button></div>"; });
        h += "<div style='display:grid;grid-template-columns:1fr auto auto auto;gap:4px 8px;align-items:center;margin-top:6px'><b style='font-size:11px;opacity:.7'>Kink</b><b style='font-size:11px;opacity:.7'>You</b><b style='font-size:11px;opacity:.7'>" + nm + "</b><span></span>";
        rows.forEach(r => { const y = !!you[r.k], s = !!them[r.k];
          h += "<span title='" + esc(r.d) + "'>" + (r.t === "them" ? "🟪" : r.t === "you" ? "🟦" : "⬜") + " " + esc(r.e) + " " + esc(r.n) + "</span><span style='text-align:center'>" + (y ? "✔️" : "<span style='opacity:.35'>✖</span>") + "</span><span style='text-align:center'>" + (s ? "✔️" : "<span style='opacity:.35'>✖</span>") + "</span><span>" + (asked || pend.some(q => q.k === r.k) ? "" : "<button class='ax-btn' data-cklc-ask='" + esc(r.k) + "' style='font-size:11px;padding:2px 6px'>" + (y ? "✍ Take off" : "✍ Ask") + "</button>") + ((y && s) ? " <button class='ax-btn' data-cklc-terms='" + esc(r.k) + "' title='Terms' style='font-size:11px;padding:2px 7px'>" + (((lc.terms || {})[r.k] || {}).set ? "›" : "› ✨") + "</button>" : "") + "</span>"; });
        h += "</div><button class='ax-btn ax-big' data-cklc-pet='1' style='display:block;width:100%;margin:8px 0 0;padding:8px'>💬 Pet names & safeword ›</button><div class='ax-note' style='opacity:.6;font-size:11px'>› opens a row's terms. ✨ = not set yet (works both ways).</div><button class='ax-btn ax-big' data-cklc-pills='1' style='display:block;width:100%;margin:8px 0 4px;padding:8px'>💊 Pill hard-nos" + ((lc.pno || []).length ? " (" + lc.pno.length + ")" : "") + " ›</button>";
        return h + (asked ? "<div class='ax-note' style='opacity:.7'>You asked for a change today. One a day.</div>" : "") + "</div>";
      },
      mounted: (scr, api) => { if (sel === "alexia" && AX() && AX().mounted) AX().mounted(scr, api); },
      onClick: (e, api) => {
        const t = e.target.closest ? e.target : null; if (!t) return false; const rr = () => { if (api && api.rerender) api.rerender(); };
        const c = q => t.closest(q);
        if (c("[data-cklc-sel]")) { sel = c("[data-cklc-sel]").dataset.cklcSel; msg = ""; pills = false; rr(); return true; }
        if (sel === "alexia" && AX()) return AX().onClick(e, api);
        if (c("[data-cklc-sign]")) { const scr = document.querySelector("#pseph .ax-scr") || document; const ks = Array.from(scr.querySelectorAll("[data-cklc-row]")).filter(x => x.checked).map(x => x.dataset.cklcRow);
          const kin = !!(scr.querySelector("[data-cklc-kinky]") || {}).checked, kid = !!(scr.querySelector("[data-cklc-kids]") || {}).checked;
          req({ id: sel, op: "sign", rows: ks.join(","), kinky: kin, kids: kid }); rr(); return true; }
        if (c("[data-cklc-arg]")) { const b = c("[data-cklc-arg]"); req({ id: sel, op: "argue", k: b.dataset.cklcArg, stat: b.dataset.stat }); rr(); return true; }
        if (c("[data-cklc-want]")) { const b = c("[data-cklc-want]"); req({ id: sel, op: "want", k: b.dataset.cklcWant, yes: b.dataset.yes === "1" }); rr(); return true; }
        if (c("[data-cklc-ask]")) { req({ id: sel, op: "ask", k: c("[data-cklc-ask]").dataset.cklcAsk }); rr(); return true; }
        if (c("[data-cklc-op]")) { req({ id: sel, op: c("[data-cklc-op]").dataset.cklcOp }); rr(); return true; }
        if (c("[data-cklc-pills]")) { pills = true; msg = ""; rr(); return true; }
        if (c("[data-cklc-pclose]")) { pills = false; rowOpen = ""; petOpen = false; rr(); return true; }
        if (c("[data-cklc-terms]")) { rowOpen = c("[data-cklc-terms]").dataset.cklcTerms; msg = ""; rr(); return true; }
        if (c("[data-cklc-pet]")) { petOpen = true; msg = ""; rr(); return true; }
        if (c("[data-cklc-tobj]")) { const b = c("[data-cklc-tobj]"); req({ id: sel, op: "tobj", k: b.dataset.cklcTobj, choice: b.dataset.ch }); rr(); return true; }
        if (c("[data-cklc-tok]")) { const scr = document.querySelector("#pseph .ax-scr") || document; const q = sq => { const x = scr.querySelector(sq); return x ? x.value : ""; };
          const cs = Array.from(scr.querySelectorAll("[data-cklc-tc]")).filter(x => x.checked).map(x => x.dataset.cklcTc);
          setv("$pse_lc_req", toMap({ id: sel, op: "terms", k: c("[data-cklc-tok]").dataset.cklcTok, who: q("input[name=cklc-who]:checked"), top: q("input[name=cklc-top]:checked"), c: cs.join(",") })); run('(display:"pse lc terms do")'); msg = String(v("$pse_lc_msg") || ""); rowOpen = ""; rr(); return true; }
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
        "<div class='ax-note' style='opacity:.75;font-size:12px'>" + (set ? "Your terms for this one." : "Not set yet, so it works both ways. Here's a start, from how things are between you (" + (band === "sub" ? "she's in charge" : band === "dom" ? "you're in charge" : "pretty even") + ").") + "</div>" +
        (k === "open" ? "<div class='ax-sec'>Who can see other people</div><div class='ax-note' style='opacity:.75;font-size:12px'>Both of you. This one always goes both ways.</div>" : k === "cuck" ? "<div class='ax-sec'>Who sees someone else</div>" + radio("alxlc-who", "me", who === "me", esc(nm.her || "Alexia") + " sees others, you watch") + radio("alxlc-who", "both", who === "both", "Either of us") + radio("alxlc-who", "her", who === "her", "You see others, " + esc(nm.her || "Alexia") + " watches") : "<div class='ax-sec'>Who it's done to</div>" + radio("alxlc-who", "me", who === "me", "On me (" + you + ")") + radio("alxlc-who", "both", who === "both", "Both of us") + radio("alxlc-who", "her", who === "her", "On " + esc(nm.herp || "her") + " (" + her + ")")) +
        "<div class='ax-sec'>Who's on top</div>" + radio("alxlc-top", "her", top === "her", her) + radio("alxlc-top", "you", top === "you", you) + radio("alxlc-top", "switch", top === "switch", "🔄 Switch") +
        (cd.length ? "<div class='ax-sec'>Considerations</div>" + cd.map(c => cbox("data-alxlc-tc='" + esc(c[0]) + "'", cs.indexOf(c[0]) >= 0, esc(c[1]), "")).join("") : "");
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
          h += "<span title='" + esc(r.d) + "'>" + tag(r.t) + " " + esc(r.e) + " " + esc(r.n) + "</span><span style='text-align:center'>" + mark(y) + "</span><span style='text-align:center'>" + mark(s) + "</span><span>" + btn(r.k, y ? "✍ Take off" : "✍ Ask to add") + ((y && s) ? " <button class='ax-btn' data-alxlc-row='" + esc(r.k) + "' title='Terms' style='font-size:11px;padding:2px 7px'>" + (((lc.terms || {})[r.k] || {}).set ? "›" : "› ✨") + "</button>" : "") + "</span>";
        });
        h += "</div><div class='ax-note' style='margin-top:8px'>Style: <b>" + (v("$alxrev_lc_kinky") ? "Kinky" : "Sweet") + "</b> " + btn("style", "✍ Change") + "<br>Children: <b>" + (v("$alxrev_lc_kids") ? "yes" : "no") + "</b> " + btn("kids", "✍ Change") + "</div>" +
          "<button class='ax-btn ax-big' data-alxlc-pills='1' style='display:block;width:100%;margin:8px 0 4px;padding:8px'>💊 Pill hard-nos" + ((lc.pno || []).length ? " (" + (lc.pno || []).length + ")" : "") + " ›</button>" +
          "<button class='ax-btn ax-big' data-alxlc-pet='1' style='display:block;width:100%;margin:4px 0 4px;padding:8px'>💬 Pet names & safeword ›</button>" +
          "<div class='ax-note' style='opacity:.6;font-size:11px'>› opens a row's terms: who it's done to, who's on top, and the details. ✨ = not set yet (works both ways). Chastity terms are under 🔒 Caging.</div>" +
          "<div class='ax-note' style='opacity:.55;font-size:11px'>Taking something off is always fine with her. Adding something: she says yes, or wants to talk about it in person.</div></div>";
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
          setv("$alxrev_lc_req", toMap({ op: "terms", k: k, who: q("input[name=alxlc-who]:checked"), top: q("input[name=alxlc-top]:checked"), c: cs.join(",") }));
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
          const names = rows.filter(r => both.indexOf(r.k) >= 0).map(r => r.e + " " + r.n);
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

/* 0.74.169 (Colby): Relationships & Contracts achievements. Registered on every page load, and put back if the game's list ever loses them
   (same approach as Alexia Revenge Nights). Given in the twee by "rc ach" ($rc_ach_k). */
(function () {
  function reg() {
    if (typeof window.achievements !== "function") return false;
    try {
      window.achievements("Relationships & Contracts",
        { name: "Mrs. & Mrs.", hint: "Marry a partner while you're both girls.", visible: "0", emoji: "💐", condition_name: "rc-mrsmrs",
          flavor: '(twirl:"Two brides, one bouquet toss, zero chill.","Nobody had to wear the tux.","The flower girl was confused. It was fine.")' },
        { name: "'Til Debt Do Us Part", hint: "Get divorced, and lose half your cash.", visible: "0", emoji: "💸", condition_name: "rc-divorce",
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
