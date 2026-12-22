/* Femme Male 1.1.4 - as a guy, your portrait gets more feminine as your femininity rises.
   The twee does the work: its [around] on "get portrait" swaps $your_portrait for
   img/characters/femmemale/<id>/<look>.jpg once "femme male stage" ($fm_stage) is 1-4.
   This file only (1) gives the same answer to the game's JS that asks the portrait
   resolver directly (GE.Presentation.Progression.currentPortraitPath), and
   (2) styles the Mod Options preview and hides the settings while the switch is off. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var IDS = ["alina", "cassidy", "ella", "jade", "jia", "lana", "liya", "mia", "rae", "scarlit"];

  function H() { return W.XLowe || W.Harlowe; }
  function v(name, d) { try { var x = H().variable(name); return x === undefined || x === null ? d : x; } catch (e) { return d; } }
  function get(m, k, d) { if (m instanceof Map) return m.has(k) ? m.get(k) : d; if (m && typeof m === "object" && k in m) return m[k]; return d; }
  function isMale() { try { return typeof W.determineGender === "function" ? !!W.determineGender() : false; } catch (e) { return false; } }

  /* Same rule as the twee "femme male swap": only the default male portrait and Men's Wear's
     naked portrait are replaced (or any Men's Wear look when $FM_OVER_MW is on). */
  function swap(path) {
    try {
      if (v("$FM_ON", true) === false) return path;
      var stage = Number(v("$fm_stage", 0)) || 0;
      if (stage < 1 || stage > 4 || !isMale()) return path;
      var c = v("$character", null);
      var id = String(get(c, "id", "") || "");
      if (IDS.indexOf(id) < 0) return path;
      if (String(get(c, "temp pill", "")) === "true") return path;
      var p = String(path || "").replace(/^\.?\//, "").replace(/^img\//, "");
      var mw = "characters/menswear/" + id + "/";
      var ok = p === "" || p === "characters/male/" + id + ".jpg" || p === mw + "naked.jpg" ||
        (v("$FM_OVER_MW", false) === true && p.indexOf(mw) === 0);
      return ok ? "characters/femmemale/" + id + "/" + stage + ".jpg" : path;
    } catch (e) { return path; }
  }

  function wrapResolver() {
    var pr = W.GE && W.GE.Presentation && W.GE.Presentation.Progression;
    if (!pr || typeof pr.currentPortraitPath !== "function") return false;
    if (pr.currentPortraitPath.__femmeMale) return true;
    var orig = pr.currentPortraitPath;
    var wrapped = function () { return swap(orig.apply(this, arguments)); };
    wrapped.__femmeMale = true;
    pr.currentPortraitPath = wrapped;
    return true;
  }

  function syncOptions() {
    try {
      var on = v("$FM_ON", true) !== false;
      var els = document.querySelectorAll(".fm-set[data-fmreq]");
      for (var i = 0; i < els.length; i++) els[i].style.display = on ? "" : "none";
    } catch (e) {}
  }

  function addCss() {
    if (!W.document || document.getElementById("femme-male-css")) return;
    var st = document.createElement("style");
    st.id = "femme-male-css";
    st.textContent =
      ".fm-prev{margin:.6em 0}.fm-prev-note{opacity:.9;margin-bottom:.4em}" +
      ".fm-prev-row{display:flex;gap:.6em;flex-wrap:wrap}" +
      ".fm-prev-fig{margin:0;text-align:center;width:22%;min-width:90px}" +
      ".fm-prev-fig img{width:100%;height:auto;border-radius:6px;border:2px solid rgba(255,255,255,.15)}" +
      ".fm-prev-fig figcaption{font-size:.85em;opacity:.8}" +
      ".fm-prev-on img{border-color:#e28be0;box-shadow:0 0 8px #e28be0}";
    (document.head || document.documentElement).appendChild(st);
  }

  W.FemmeMale = { version: "1.1.4", ids: IDS.slice(), swap: swap, syncOptions: syncOptions };

  addCss();
  if (W.document) {
    document.addEventListener("change", function () { setTimeout(syncOptions, 30); }, true);
    document.addEventListener("click", function () { setTimeout(syncOptions, 30); }, true);
  }
  if (!wrapResolver()) {
    var tries = 0;
    var t = setInterval(function () { tries++; if (wrapResolver() || tries > 120) clearInterval(t); }, 500);
  }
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
window.XCLSettingsDefaults.FM = {"FM_ON": true, "FM_OVER_MW": false, "FM_T1": "Off", "FM_T2": "40", "FM_T3": "60", "FM_T4": "80", "FM_LK_ON": true, "FM_LK_LOOK": "2"};
(window.XCLOurMods = window.XCLOurMods || {}).FM = "1.1.4";


/* ── 1.1.0 (player request): a femme Looksy page for guys ──
   Looksy (the game's photo app) only takes posts from female-presenting members: every Looksy check asks the game's
   determineGender() about $character. With "Femme Looksy page" on ($FM_LK_ON, default on) and your Femme Male look at
   $FM_LK_LOOK (default 2) or higher, those checks answer "female-presenting" ONLY while the Looksy window is open, and only
   when they ask about you ($character passed in). Nothing else changes: scenes, (is_male:), portraits and everything outside
   the window still see a guy. While it's on:
     - Post types are limited to Selfie and Lifestyle (both use your portrait, which is your Femme Male look). Nude, lingerie,
       outfit, mirror, full-body and spot posts are locked: there are no femme pictures of guys for them.
     - Poses are limited to the clean ones.
     - The twee side words your body neutrally for captions ([around] "looksy body desc"), and fans don't recognize you in
       person ([around] "looksy recognized roll"). The game's fan calls, fan girls and rendezvous are already girl-only. ── */
(function () {
  "use strict";
  var W = window;
  var IDS = ["alina", "cassidy", "ella", "jade", "jia", "lana", "liya", "mia", "rae", "scarlit"];
  var TYPES = ["selfie", "lifestyle"];
  // 1.1.1: every pose the type offers except the ones that need a chest (poses set how sexy the shot reads)
  var NOPOSE = ["pressing_tits", "pulling_top", "cupping_tits", "squeezing_tits"];
  var orig = null;
  function H() { return W.XLowe || W.Harlowe; }
  function v(n, d) { try { var x = H().variable(n); return x === undefined || x === null ? d : x; } catch (e) { return d; } }
  function get(m, k, d) { if (m instanceof Map) return m.has(k) ? m.get(k) : d; if (m && typeof m === "object" && k in m) return m[k]; return d; }
  function realMale(c) { try { return !!(orig || W.determineGender)(c); } catch (e) { return false; } }
  /* True when a guy on a Femme Male look counts as female-presenting for Looksy. */
  function on() {
    try {
      if (v("$FM_ON", true) === false || v("$FM_LK_ON", true) === false) return false;
      var c = v("$character", null); if (!c) return false;
      var id = String(get(c, "id", "") || ""); if (IDS.indexOf(id) < 0) return false;
      if (String(get(c, "temp pill", "")) === "true") return false;
      if (!realMale(c)) return false;
      var need = Number(v("$FM_LK_LOOK", "2")) || 2;
      return (Number(v("$fm_stage", 0)) || 0) >= need;
    } catch (e) { return false; }
  }
  function windowOpen() { try { var o = W.XCLLooksyOverlay; return !!(o && typeof o.isOpen === "function" && o.isOpen()); } catch (e) { return false; } }
  function isYou(e) {
    if (!e || typeof e.get !== "function") return false;
    var c = v("$character", null); if (!c) return false;
    if (e === c) return true;
    return String(get(e, "id", "")) === String(get(c, "id", "")) && String(get(e, "name", "")) === String(get(c, "name", ""));
  }
  function wrapGender() {
    var g = W.determineGender;
    if (typeof g !== "function") return false;
    if (g.__fmLooksy) return true;
    orig = g;
    var w = function (e) {
      var r = g.apply(this, arguments);
      if (r === true && arguments.length && windowOpen() && isYou(e) && on()) return false;
      return r;
    };
    w.__fmLooksy = true; w.__fmOrig = g;
    W.determineGender = w;
    return true;
  }
  function wrapTypes() {
    var P = W.GE && W.GE.Looksy && W.GE.Looksy.PostTypes;
    if (!P || typeof P.availableTypes !== "function" || typeof P.posesForType !== "function") return false;
    if (P.availableTypes.__fmLooksy) return true;
    var at = P.availableTypes, pf = P.posesForType;
    P.availableTypes = function () { var r = at.apply(this, arguments); if (!Array.isArray(r) || !on()) return r; return r.filter(function (t) { return t && TYPES.indexOf(String(t.id)) >= 0; }); };
    P.availableTypes.__fmLooksy = true;
    P.posesForType = function () { var r = pf.apply(this, arguments); if (!Array.isArray(r) || !on()) return r; return r.filter(function (p) { return p && NOPOSE.indexOf(String(p.id)) < 0; }); };
    P.posesForType.__fmLooksy = true;
    return true;
  }
  W.FemmeMale = W.FemmeMale || {};
  W.FemmeMale.looksy = { on: on, types: TYPES.slice(), nopose: NOPOSE.slice() };
  var ok = { g: wrapGender(), t: wrapTypes() }, n = 0;
  if (!ok.g || !ok.t) { var tm = setInterval(function () { n++; if (!ok.g) ok.g = wrapGender(); if (!ok.t) ok.t = wrapTypes(); if ((ok.g && ok.t) || n > 240) clearInterval(tm); }, 250); }
  /* Another mod could replace determineGender later: check now and then. */
  setInterval(function () { try { if (typeof W.determineGender === "function" && !W.determineGender.__fmLooksy) wrapGender(); } catch (e) {} }, 5000);
})();
