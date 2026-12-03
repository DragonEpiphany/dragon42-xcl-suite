(function () {
  "use strict";

  function api() {
    return (typeof window.XLowe !== "undefined" && window.XLowe) ||
           (typeof window.Harlowe !== "undefined" && window.Harlowe) || null;
  }

  function readVar(name) {
    var a = api();
    if (!a || typeof a.variable !== "function") return undefined;
    try { return a.variable(name); } catch (e) { return undefined; }
  }

  function writeVar(name, value) {
    var a = api();
    if (!a || typeof a.variable !== "function") return;
    try { a.variable(name, value); } catch (e) { return; }
  }

  function isMap(v) { return v instanceof Map; }

  function get(m, k, d) {
    if (!isMap(m) || !m.has(k)) return d;
    var v = m.get(k);
    return v == null ? d : v;
  }

  function copy(v) {
    if (Array.isArray(v)) return v.map(copy);
    if (isMap(v)) return new Map(Array.from(v, function (e) { return [e[0], copy(e[1])]; }));
    if (v && typeof v === "object") {
      var o = {};
      Object.keys(v).forEach(function (k) { o[k] = copy(v[k]); });
      return o;
    }
    return v;
  }

  function opt(name) {
    var v = readVar("$wharf_" + name);
    if (v === undefined || v === null || v === 0 || v === "" || v === "0") return null;
    return v;
  }

  function optNum(name) {
    var v = opt(name);
    if (v === null) return null;
    var n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  function roll(lo, hi) {
    lo = Math.ceil(Number(lo));
    hi = Math.max(lo, Math.floor(Number(hi)));
    if (typeof window.twist === "function") return window.twist(lo, hi);
    return Math.floor(Math.random() * (hi - lo + 1)) + lo;
  }

  function pick(list) {
    if (!Array.isArray(list) || !list.length) return "";
    return list[roll(0, list.length - 1)];
  }

  function range(v) {
    if (Array.isArray(v) && v.length >= 2) return [Number(v[0]), Number(v[1])];
    if (Array.isArray(v) && v.length === 1) return [Number(v[0]), Number(v[0])];
    if (Number.isFinite(Number(v)) && v !== "" && v !== null) return [Number(v), Number(v)];
    return null;
  }

  function addTag(npc, key) {
    var list = Array.isArray(npc.get(key)) ? npc.get(key) : [];
    for (var i = 2; i < arguments.length; i++) if (list.indexOf(arguments[i]) < 0) list.push(arguments[i]);
    npc.set(key, list);
  }

  function dropTags(npc, key, values) {
    var list = Array.isArray(npc.get(key)) ? npc.get(key) : [];
    npc.set(key, list.filter(function (t) { return values.indexOf(t) < 0; }));
  }

  function pool(name) {
    var d = window.XCLNPCData;
    return d && typeof d.getPool === "function" ? d.getPool(name) : undefined;
  }

  function guyDatabase() {
    return window.GE && isMap(window.GE.guy_database) ? window.GE.guy_database : null;
  }

  function faceSet(generation, type) {
    var db = guyDatabase();
    var gen = db ? db.get(generation) : null;
    var set = isMap(gen) ? gen.get(type) : null;
    return isMap(set) && set.size ? set : null;
  }

  function cockList(black) {
    var base = window.GE && Array.isArray(window.GE.cock_database) ? window.GE.cock_database : [];
    if (black && window.GE && Array.isArray(window.GE.black_cock_database) && window.GE.black_cock_database.length)
      return { list: window.GE.black_cock_database, fallback: base };
    return { list: base, fallback: [] };
  }

  var STAT_KEYS = {
    per: "personality", "int": "intellect", fit: "fitness", hyg: "hygiene",
    dom: "dominance", wealth: "wealth", oral: "oral skill", sta: "stamina"
  };

  var STAT_RULES = {
    "intellect": [[["nerd", "intelligent", "smart", "intellectual"], [6, 10]], [["gentleman", "rich", "ambitious", "suave"], [5, 9]], [["fuckboy", "jock", "bully", "lazy", "smelly"], [2, 6]], [[], [3, 8]]],
    "fitness": [[["chubby", "fat"], [1, 4]], [["jock", "muscular", "fit", "athletic", "badass"], [7, 10]], [["nerd", "lazy", "smelly", "smoker"], [1, 5]], [["chad"], [5, 9]], [[], [3, 8]]],
    "personality": [[["creepy", "bully", "mean"], [1, 4]], [["sleazebag", "sleazy", "annoying", "smug", "cocky"], [2, 5]], [["fuckboy", "selfish", "playboy"], [2, 6]], [["gentleman", "kind", "romantic"], [7, 10]], [["nice", "friendly"], [6, 10]], [["charming", "suave"], [5, 9]], [["cool", "chill", "jock"], [5, 8]], [["unremarkable"], [4, 7]], [[], [3, 8]]],
    "hygiene": [[["smelly"], [1, 3]], [["lazy", "sleazebag", "sleazy"], [2, 5]], [["smells good", "groomed", "clean", "hygienic"], [8, 10]], [["gentleman", "well-dressed", "rich", "suave", "playboy"], [7, 10]], [["charming"], [6, 9]], [["chubby", "fat"], [2, 6]], [["nerd"], [3, 7]], [["chad", "jock"], [5, 9]], [[], [4, 9]]],
    "dominance": [[["dominant", "bully", "badass", "mean", "breeder"], [8, 10]], [["nerd", "shy"], [1, 4]], [["fuckboy", "cocky", "chad", "jock"], [6, 9]], [["gentleman", "charming", "suave", "rich"], [5, 8]], [["nice", "friendly", "unremarkable", "chill"], [3, 6]], [[], [3, 8]]],
    "wealth": [[["rich", "wealthy", "executive"], [8, 10]], [["smelly", "lazy", "sleazebag"], [1, 4]], [["well-dressed", "suave", "ambitious", "gentleman"], [5, 9]]],
    "oral skill": [[["romantic", "gentleman", "kind"], [6, 10]], [["selfish", "fuckboy", "bully", "smug", "cocky"], [1, 5]], [["creepy"], [1, 6]], [["charming", "suave", "playboy", "nice"], [5, 9]], [["nerd"], [3, 9]], [[], [2, 8]]],
    "stamina": [[["chubby", "fat", "smoker", "lazy", "smelly"], [8, 11]], [["jock", "fit", "athletic", "muscular", "badass"], [11, 15]], [[], [9, 14]]]
  };

  var WEALTH_BY_GENERATION = { genz: [1, 5], millenial: [3, 8], genx: [4, 9] };

  var CLASHES = [
    [["creepy", "sleazebag", "sleazy"], ["gentleman", "charming", "nice", "kind", "friendly", "romantic"]],
    [["bully", "mean"], ["gentleman", "nice", "kind", "friendly", "romantic"]],
    [["gentleman", "romantic", "kind"], ["fuckboy", "bully", "creepy", "selfish", "smelly", "sleazebag"]],
    [["nice", "friendly", "shy"], ["bully", "creepy", "fuckboy", "selfish"]],
    [["nerd", "shy", "unremarkable"], ["chad", "jock", "fuckboy", "bully"]],
    [["chubby", "fat", "lazy"], ["jock"]],
    [["smelly"], ["gentleman", "charming", "well-dressed"]],
    [["charming", "suave"], ["creepy", "smelly"]],
    [["annoying", "smug", "lazy", "selfish"], ["gentleman", "charming"]],
    [["cocky", "dominant", "badass"], ["gentleman"]]
  ];

  var COCK_TIERS = {
    small: function (r) { return r <= 3; },
    average: function (r) { return r <= 6; },
    big: function (r) { return r >= 7 && r <= 9; },
    huge: function (r) { return r >= 9; }
  };

  function ageCategory(age) {
    if (age < 20) return "late teens";
    if (age < 25) return "early twenties";
    if (age < 30) return "twenties";
    if (age < 40) return "thirties";
    if (age < 50) return "forties";
    return "fifties";
  }

  function generationForAge(age) {
    return age < 24 ? "genz" : age < 38 ? "millenial" : "genx";
  }

  function ageLimit(name, fallback) {
    var m = String(readVar(name) == null ? fallback : readVar(name)).match(/\d+/);
    return m ? Number(m[0]) : fallback;
  }

  function presentation() {
    var empty = { active: false, sluttiness: 0, style: 0, cuteness: 0, classiness: 0, brattiness: 0, relatability: 0, putTogether: 0, doneUp: 0, professionalism: 0, vibeTop: "", looksThirsty: false };
    var ch = readVar("$character");
    if (!isMap(ch) || String(get(ch, "gender", "")).toLowerCase() !== "female") return empty;
    var p = window.GE && window.GE.Presentation;
    if (!p || typeof p.current !== "function") return empty;
    var r = p.current();
    var a = r && r.actual ? r.actual : {};
    var d = p.Derivations;
    return {
      active: true,
      sluttiness: Number(a.sluttiness) || 0,
      style: Number(a.style) || 0,
      cuteness: Number(a.cuteness) || 0,
      classiness: Number(a.classiness) || 0,
      brattiness: Number(a.brattiness) || 0,
      relatability: Number(a.relatability) || 0,
      putTogether: Number(a.put_together) || 0,
      doneUp: d && typeof d.doneUp === "function" ? d.doneUp(r) : 0,
      professionalism: d && typeof d.professionalism === "function" ? Number(d.professionalism(r)) || 0 : 0,
      vibeTop: d && typeof d.vibeTop === "function" ? d.vibeTop(r) : "",
      looksThirsty: !!(d && typeof d.looksThirsty === "function" && d.looksThirsty(r))
    };
  }

  function outfitTags() {
    var o = readVar("$outfit");
    var t = isMap(o) ? o.get("tags") : null;
    return Array.isArray(t) ? t : [];
  }

  function emptyProfile() {
    return { ages: null, stats: {}, cock: "", kiss: "", alt: "", never: [], looks: null, race: "", tags: [], names: [], descriptions: [], home: "" };
  }

  function mergeInfo(profile, info) {
    if (!isMap(info)) return profile;
    var ages = range(get(info, "ages", null));
    if (ages) profile.ages = ages;
    Object.keys(STAT_KEYS).forEach(function (short) {
      var r = range(get(info, short, null));
      if (r) profile.stats[STAT_KEYS[short]] = r;
    });
    ["cock", "kiss", "alt", "race", "home"].forEach(function (k) {
      var v = get(info, k, "");
      if (typeof v === "string" && v) profile[k] = v;
    });
    var looks = range(get(info, "looks", null));
    if (looks) profile.looks = looks;
    ["never", "tags", "names", "descriptions"].forEach(function (k) {
      var v = get(info, k, null);
      if (Array.isArray(v) && v.length) profile[k] = v.slice();
    });
    return profile;
  }

  function baseProfile(template) {
    var p = emptyProfile();
    var bp = isMap(template) ? template.get("profile") : null;
    if (bp && typeof bp === "object") {
      if (Array.isArray(bp.ages)) p.ages = [Number(bp.ages[0]), Number(bp.ages[1])];
      if (bp.stats && typeof bp.stats === "object") Object.keys(bp.stats).forEach(function (k) { p.stats[k] = bp.stats[k].slice(); });
      p.cock = bp.cock || "";
      p.kiss = bp.kiss || "";
      p.alt = bp.alt || "";
      p.never = Array.isArray(bp.never) ? bp.never.slice() : [];
    }
    return p;
  }

  function faceInfoFor(img) {
    var all = readVar("$cw_face_info");
    var folders = readVar("$cw_face_folders");
    var found = [];
    if (isMap(folders)) {
      var keys = Array.from(folders.keys()).filter(function (k) { return img.indexOf(k) === 0; });
      keys.sort(function (a, b) { return a.length - b.length; });
      keys.forEach(function (k) { found.push(folders.get(k)); });
    }
    if (isMap(all) && all.has(img)) found.push(all.get(img));
    return found;
  }

  function usedFaces() {
    var used = new Set();
    var ledger = readVar("$cw_faces_used");
    if (isMap(ledger)) ledger.forEach(function (_id, path) { used.add(path); });
    var men = readVar("$npcs_men");
    if (isMap(men)) men.forEach(function (m) { if (isMap(m) && m.get("img")) used.add(String(m.get("img"))); });
    return used;
  }

  function isDg(variant) {
    return /^dgb?\d+$/.test(String(variant));
  }

  function generatedPath(generation, type, variant) {
    var dg = String(variant).match(/^dg(b?)(\d+)$/);
    if (dg) return "img/npc/guys/dragongenerated/" + generation + "/" + (dg[1] ? "blacked" : type) + "/" + dg[2] + "/portrait_normal.jpg";
    return "img/npc/guys/generated/" + generation + "/" + type + "/" + variant + ".jpg";
  }

  function parseGenerated(img) {
    var m = String(img).match(/^img\/npc\/guys\/generated\/([^\/]+)\/([^\/]+)\/([^\/]+)\.jpg$/);
    if (m) return { generation: m[1], type: m[2], variant: m[3] };
    m = String(img).match(/^img\/npc\/guys\/dragongenerated\/([^\/]+)\/(chad|lad|bad|beach|club|coworker|blacked)\/(\d+)\/portrait_normal\.jpg$/);
    if (!m) return null;
    if (m[2] === "blacked") return { generation: m[1], type: null, variant: "dgb" + m[3] };
    return { generation: m[1], type: m[2], variant: "dg" + m[3] };
  }

  function dgFaces(s) {
    var all = readVar("$cw_dg_faces");
    var gen = isMap(all) ? all.get(s.generation) : null;
    var key = s.kind === "blacked" ? "blacked" : s.type;
    var n = isMap(gen) ? Number(gen.get(key)) || 0 : 0;
    var list = [];
    var first = s.kind === "blacked" ? 101 : 1;
    for (var i = first; i < first + n; i++) list.push((s.kind === "blacked" ? "dgb" : "dg") + i);
    return list;
  }

  function faceWeight(template, pres) {
    if (!pres.active || !isMap(template)) return 10;
    var tags = Array.isArray(template.get("tags")) ? template.get("tags") : [];
    var any = function (l) { return l.some(function (t) { return tags.indexOf(t) >= 0; }); };
    var rough = any(["fuckboy", "bully", "creepy", "sleazebag", "annoying", "smelly", "mean"]);
    var fine = any(["gentleman", "charming", "suave", "rich", "well-dressed", "romantic"]);
    var sweet = any(["nice", "friendly", "kind", "nerd", "shy", "chill"]);
    var hot = any(["chad", "jock", "playboy", "cocky", "dominant"]);
    var w = 10;
    if (pres.classiness >= 8 || pres.doneUp >= 3) { if (fine) w *= 2.5; if (rough) w *= 0.4; }
    else if (pres.doneUp === 2 || pres.professionalism >= 8) { if (fine) w *= 1.6; if (rough) w *= 0.7; }
    if (pres.sluttiness >= 8 || pres.looksThirsty) { if (rough) w *= 2; if (hot) w *= 1.5; if (fine && pres.classiness < 7) w *= 0.6; }
    else if (pres.sluttiness >= 7) { if (rough || hot) w *= 1.4; }
    if (pres.cuteness >= 7 || pres.relatability >= 6) { if (sweet) w *= 1.6; if (rough) w *= 0.8; }
    var mg = outfitTags();
    if (mg.indexOf("rich magnet") >= 0 && any(["rich", "well-dressed"])) w *= 2;
    if (mg.indexOf("chad magnet") >= 0 && any(["chad"])) w *= 2;
    if (mg.indexOf("nerd magnet") >= 0 && any(["nerd"])) w *= 2.5;
    if (mg.indexOf("gentleman magnet") >= 0 && any(["gentleman", "charming", "romantic"])) w *= 2;
    if (mg.indexOf("fuckboy magnet") >= 0 && any(["fuckboy", "playboy"])) w *= 2;
    if (mg.indexOf("jock magnet") >= 0 && any(["jock"])) w *= 2;
    if (mg.indexOf("breeder magnet") >= 0 && any(["breeder", "dominant", "bully"])) w *= 1.5;
    return Math.max(1, Math.round(w));
  }

  function step1KindAndRace(s) {
    var kind = opt("kind");
    s.kind = kind === "blacked" || kind === "custom" ? kind : "base";
    s.blackedLoaded = !!(window.GE && Array.isArray(window.GE.black_cock_database));
    s.race = opt("race");
    if (s.kind === "blacked") s.race = "black";
    s.raceForced = s.race !== null;
    if (!s.race) s.race = "white";
  }

  function step2Age(s) {
    var min = ageLimit("$min_npc_age", 18);
    var max = Math.max(min, ageLimit("$max_npc_age", 55));
    var top = roll(1, 2) === 1 ? Math.max(min, Math.min(30, max)) : max;
    s.ageForced = optNum("age");
    s.age = s.ageForced !== null ? Math.max(18, s.ageForced) : roll(min, top);
  }

  function step3Generation(s) {
    s.generation = opt("generation") || generationForAge(s.age);
  }

  function chooseType(s) {
    var act = readVar("$current_activity");
    if (act === "Go to the beach") return "beach";
    var fan = readVar("$looksy_fan");
    var ft = isMap(fan) ? fan.get("type") : "";
    if (["chad", "bad", "lad"].indexOf(ft) >= 0) return ft;
    var p = s.pres;
    var chad = act === "Go clubbing" ? 18 : act === "Hit the bar" ? 14 : act === "Workout" ? 12 : 9;
    var bad = act === "Go clubbing" ? 42 : act === "Hit the bar" ? 40 : act === "Workout" ? 35 : 36;
    if (p.classiness >= 8) { bad -= 16; chad += 7; if (p.sluttiness <= 6) { bad -= 10; chad += 4; } }
    if (p.professionalism >= 8) { bad -= 10; chad += 5; }
    if (p.vibeTop === "classiness" && p.classiness >= 7) { bad -= 8; chad += 4; }
    if (p.style >= 8) { chad += 5; bad -= 4; }
    if (p.cuteness >= 8) bad -= 5;
    if (p.doneUp >= 3) bad -= 12; else if (p.doneUp === 2) bad -= 6;
    if (p.sluttiness >= 7) { bad += 10; chad += 5; }
    if (p.sluttiness >= 9) { bad += 10; chad += 4; }
    if (p.vibeTop === "sluttiness") bad += 6;
    if (p.looksThirsty) bad += 12;
    chad = Math.max(0, Math.min(60, chad));
    bad = Math.max(5, Math.min(75, bad));
    var r = roll(1, 100);
    return r <= chad ? "chad" : r <= chad + bad ? "bad" : "lad";
  }

  function step4Type(s) {
    s.type = opt("type") || chooseType(s);
  }

  function variantPool(s) {
    var forced = opt("types");
    if (Array.isArray(forced) && forced.length) return forced.map(String);
    var set = faceSet(s.generation, s.type);
    var dg = dgFaces(s);
    if (s.kind === "blacked") {
      var lo = s.type === "bar" ? 85 : 90;
      var list = [];
      for (var n = lo; n <= 99; n++) if (!set || set.has(String(n))) list.push(String(n));
      if (list.length || dg.length) return list.concat(dg);
    }
    if (set) return Array.from(set.keys()).map(String).filter(function (k) { return Number(k) < 85 || s.race === "black"; }).concat(dg);
    return ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"].concat(dg);
  }

  function step5Picture(s) {
    var img = opt("img");
    var variant = opt("variant");
    if (img) {
      s.img = String(img);
      var parsed = parseGenerated(s.img);
      if (parsed) { s.generation = parsed.generation; if (parsed.type) s.type = parsed.type; s.variant = parsed.variant; }
      else s.variant = variant !== null ? String(variant) : "custom";
      return;
    }
    if (variant !== null) {
      s.variant = String(variant);
      s.img = generatedPath(s.generation, s.type, s.variant);
      return;
    }
    var used = usedFaces();
    var set = faceSet(s.generation, s.type);
    var faces = variantPool(s);
    var narrow = function (test) { var next = faces.filter(test); if (next.length) faces = next; };
    narrow(function (k) { return !set || set.has(k) || isDg(k); });
    narrow(function (k) { return !used.has(generatedPath(s.generation, s.type, k)); });
    if (s.raceForced) narrow(function (k) { var t = set ? set.get(k) : null; return !isMap(t) || String(t.get("race") || "white") === s.race; });
    narrow(function (k) {
      var t = set ? set.get(k) : null;
      var pr = mergeAll(baseProfile(t), faceInfoFor(generatedPath(s.generation, s.type, k)));
      return !pr.ages || (s.age >= pr.ages[0] && s.age <= pr.ages[1]);
    });
    var weights = faces.map(function (k) { return faceWeight(set ? set.get(k) : null, s.pres); });
    var total = weights.reduce(function (a, b) { return a + b; }, 0);
    var r = roll(1, Math.max(1, total));
    s.variant = faces[faces.length - 1];
    for (var i = 0; i < faces.length; i++) { r -= weights[i]; if (r <= 0) { s.variant = faces[i]; break; } }
    s.img = generatedPath(s.generation, s.type, s.variant);
  }

  function mergeAll(profile, infos) {
    infos.forEach(function (i) { mergeInfo(profile, i); });
    return profile;
  }

  function step6FaceInfo(s, npc) {
    var set = faceSet(s.generation, s.type);
    var template = set && parseGenerated(s.img) ? set.get(String(s.variant)) : null;
    s.profile = mergeAll(baseProfile(template), faceInfoFor(s.img));
    var own = readVar("$wharf_profile");
    if (isMap(own)) mergeInfo(s.profile, own);
    if (isMap(template)) template.forEach(function (v, k) { if (k !== "profile") npc.set(k, copy(v)); });
    if (!npc.has("looks")) npc.set("looks", roll(1, 10));
    if (s.profile.looks) npc.set("looks", roll(s.profile.looks[0], s.profile.looks[1]));
    if (s.profile.names.length) npc.set("unfamiliar names", s.profile.names.slice());
    if (s.profile.descriptions.length) npc.set("descriptions", s.profile.descriptions.slice());
    if (s.profile.tags.length) addTag.apply(null, [npc, "tags"].concat(s.profile.tags));
    var extra = readVar("$wharf_tags");
    if (Array.isArray(extra)) addTag.apply(null, [npc, "tags"].concat(extra.map(String)));
    if (s.profile.race && !s.raceForced) s.race = s.profile.race;
    else if (!s.raceForced && template && template.get("race")) s.race = String(template.get("race"));
    npc.set("race", s.race);
    if (s.profile.ages && s.ageForced === null && (s.age < s.profile.ages[0] || s.age > s.profile.ages[1]))
      s.age = roll(s.profile.ages[0], s.profile.ages[1]);
    npc.set("age", s.age);
    npc.set("agecat", ageCategory(s.age));
    npc.set("generation", s.generation);
    npc.set("type", s.type);
    npc.set("variant", String(s.variant));
    npc.set("img", s.img);
    var looks = optNum("looks");
    if (looks !== null) npc.set("looks", looks);
    if (s.profile.home) s.home = s.profile.home;
  }

  function cockFilters() {
    var f = [];
    ["cockrating", "cocklength", "cockfatness", "ballsize"].forEach(function (k) {
      var v = optNum(k);
      if (v !== null) f.push([k, v]);
    });
    return f;
  }

  function chooseCock(s, extraTest) {
    var src = cockList(s.race === "black" && (s.kind === "blacked" || s.blackedLoaded));
    var lists = [src.list, src.fallback].filter(function (l) { return l.length; });
    if (!lists.length) return null;
    var tier = COCK_TIERS[s.profile.cock] || null;
    var filters = cockFilters();
    var test = function (c, slack) {
      if (!isMap(c)) return false;
      if (extraTest && !extraTest(c)) return false;
      for (var i = 0; i < filters.length; i++) if (Math.abs(Number(c.get(filters[i][0])) - filters[i][1]) > slack) return false;
      if (tier && !filters.length && !tier(Number(c.get("cockrating")))) return false;
      return true;
    };
    for (var slack = 0; slack <= 1; slack++)
      for (var li = 0; li < lists.length; li++) {
        var hits = lists[li].filter(function (c) { return test(c, slack); });
        if (hits.length) return pick(hits);
      }
    if (tier) {
      var tiered = lists[0].filter(function (c) { return isMap(c) && tier(Number(c.get("cockrating"))) && (!extraTest || extraTest(c)); });
      if (tiered.length) return pick(tiered);
    }
    var any = lists[0].filter(function (c) { return !extraTest || extraTest(c); });
    return pick(any.length ? any : lists[0]);
  }

  function applyCock(npc, cock) {
    if (isMap(cock)) cock.forEach(function (v, k) { npc.set(k, copy(v)); });
  }

  function reapplyCockOptions(npc) {
    cockFilters().forEach(function (f) { npc.set(f[0], f[1]); });
  }

  function step7Cock(s, npc) {
    applyCock(npc, chooseCock(s, null));
    reapplyCockOptions(npc);
    if (roll(1, 2) === 1) npc.set("stamina", Math.min(Number(npc.get("stamina")), Number(npc.get("cockrating")) + 5));
  }

  function step8Names(s, npc) {
    var db = guyDatabase();
    var gen = db ? db.get(s.generation) : null;
    var firsts = isMap(gen) && Array.isArray(gen.get("first names")) ? gen.get("first names") : ["Alex"];
    var hands = isMap(gen) && Array.isArray(gen.get("hands")) ? gen.get("hands") : ["firm"];
    var racial = pool("names.male.racial");
    var lasts = pool("names.last") || {};
    npc.set("first name", racial && Array.isArray(racial[s.race]) ? pick(racial[s.race]) : pick(firsts));
    npc.set("last name", pick(lasts[s.race] || lasts.white || ["Smith"]));
    npc.set("hands", pick(hands));
    var age = Number(npc.get("age"));
    var word = age >= 38 ? pick(["man", "guy"]) : age >= 24 ? pick(["guy", "dude", "guy", "dude", "guy", "fellow"]) : age >= 20 ? pick(["dude", "guy", "fellow", "twenty-something"]) : pick(["dude", "guy", "fellow", "teen", "teenager", "teen", "boy"]);
    var names = Array.isArray(npc.get("unfamiliar names")) && npc.get("unfamiliar names").length ? npc.get("unfamiliar names") : ["_guy"];
    var descs = Array.isArray(npc.get("descriptions")) && npc.get("descriptions").length ? npc.get("descriptions") : ["a _guy"];
    npc.set("unfamiliar names", names.map(function (v) { return String(v).replace(/_guy/g, word); }));
    npc.set("descriptions", descs.map(function (v) { return String(v).replace(/_guy/g, word); }));
    npc.set("unfamiliar name", String(pick(npc.get("unfamiliar names"))).replace(/^./, function (c) { return c.toUpperCase(); }));
    npc.set("description", pick(npc.get("descriptions")));
    var first = opt("first_name"), last = opt("last_name"), unf = opt("unfamiliar_name");
    if (first) npc.set("first name", String(first));
    if (last) npc.set("last name", String(last));
    if (unf) npc.set("unfamiliar name", String(unf));
  }

  function settleTags(npc, core, profile) {
    var tags = Array.isArray(npc.get("tags")) ? npc.get("tags") : [];
    var never = new Set(profile.never);
    CLASHES.forEach(function (c) {
      if (core.some(function (t) { return c[0].indexOf(t) >= 0; })) c[1].forEach(function (t) { never.add(t); });
    });
    if (Number(npc.get("looks")) <= 6) never.add("chad");
    var kept = tags.filter(function (t) { return core.indexOf(t) >= 0 || !never.has(t); });
    core.forEach(function (t) { if (kept.indexOf(t) < 0) kept.push(t); });
    npc.set("tags", kept);
  }

  function statRange(npc, profile, stat) {
    if (Array.isArray(profile.stats[stat])) return profile.stats[stat];
    var tags = Array.isArray(npc.get("tags")) ? npc.get("tags") : [];
    var rules = STAT_RULES[stat];
    for (var i = 0; i < rules.length; i++)
      if (!rules[i][0].length || rules[i][0].some(function (k) { return tags.indexOf(k) >= 0; })) return rules[i][1];
    return WEALTH_BY_GENERATION[npc.get("generation")] || [3, 8];
  }

  function rollStat(npc, profile, stat) {
    var r = statRange(npc, profile, stat);
    return roll(r[0], r[1]);
  }

  function presentationPull(npc, p) {
    npc.set("presentation pull", "neutral");
    if (p.style >= 8) { if (roll(1, 100) <= 25) addTag(npc, "tags", "charming"); if (roll(1, 100) <= 25) addTag(npc, "tags", "well-dressed"); }
    if (p.classiness >= 8) {
      npc.set("presentation pull", "classy");
      npc.set("favorite style", pick(["elegant", "classy", "professional"]));
      if (roll(1, 100) <= 60) addTag(npc, "tags", "gentleman");
      if (roll(1, 100) <= 45) addTag(npc, "tags", "charming");
      if (roll(1, 100) <= 45) addTag(npc, "tags", "well-dressed");
      if (roll(1, 100) <= 35) addTag(npc, "tags", "rich");
      if (roll(1, 100) <= 60) npc.set("wealth", Math.max(npc.get("wealth"), roll(7, 10)));
      if (p.sluttiness <= 6 && roll(1, 100) <= 55) dropTags(npc, "tags", ["fuckboy", "creepy", "bully", "smelly"]);
    }
    if (p.doneUp >= 2) {
      var strong = p.doneUp >= 3;
      if (strong) npc.set("presentation pull", "done up");
      if (roll(1, 100) <= (strong ? 35 : 15)) addTag(npc, "tags", "gentleman");
      if (roll(1, 100) <= (strong ? 30 : 15)) addTag(npc, "tags", "charming");
      if (strong && p.sluttiness <= 7 && roll(1, 100) <= 40) dropTags(npc, "tags", ["fuckboy", "creepy", "bully", "smelly"]);
    }
    if (p.professionalism >= 8) {
      npc.set("presentation pull", "professional");
      if (roll(1, 100) <= 45) addTag(npc, "tags", "ambitious", "well-dressed");
      if (roll(1, 100) <= 45) npc.set("wealth", Math.max(npc.get("wealth"), roll(6, 10)));
    }
    if (p.sluttiness >= 8) {
      npc.set("presentation pull", "slutty");
      npc.set("favorite style", pick(["slutty", "sexy"]));
      if (roll(1, 100) <= 65) addTag(npc, "tags", "fuckboy");
      if (roll(1, 100) <= 40) addTag(npc, "tags", "jock");
      if (roll(1, 100) <= 45) addTag(npc, "tags", "selfish", "cocky");
      if (p.classiness < 7 && roll(1, 100) <= 45) dropTags(npc, "tags", ["gentleman", "nice"]);
    }
    if (p.looksThirsty) {
      npc.set("presentation pull", "thirsty");
      if (roll(1, 100) <= 75) addTag(npc, "tags", "fuckboy");
      if (roll(1, 100) <= 35) addTag(npc, "tags", "creepy");
    }
  }

  function step9Stats(s, npc) {
    var p = s.pres, profile = s.profile;
    if (npc.get("tags").indexOf("chad") >= 0 && Number(npc.get("looks")) <= 6) dropTags(npc, "tags", ["chad"]);
    var core = npc.get("tags").slice();
    npc.set("wealth", rollStat(npc, profile, "wealth"));
    presentationPull(npc, p);
    settleTags(npc, core, profile);
    var authored = function (st) { return Array.isArray(profile.stats[st]); };
    var age = Number(npc.get("age")) || 25;
    npc.set("intellect", rollStat(npc, profile, "intellect"));
    npc.set("fitness", rollStat(npc, profile, "fitness"));
    if (npc.get("fitness") > 8 && !authored("fitness")) addTag(npc, "tags", "jock");
    if (npc.get("tags").length === 0) addTag(npc, "tags", pick(["selfish", "nice", "unremarkable", "cool"]));
    if (npc.get("tags").some(function (t) { return ["fuckboy", "bully", "smug"].indexOf(t) >= 0; })) addTag(npc, "tags", "selfish");
    npc.set("personality", rollStat(npc, profile, "personality"));
    if (p.classiness >= 8 && npc.get("personality") < 7) npc.set("personality", roll(7, 10));
    if (p.professionalism >= 8 && npc.get("personality") < 6) npc.set("personality", roll(6, 10));
    if (p.sluttiness >= 8 && p.classiness < 7 && npc.get("personality") > 6) npc.set("personality", roll(1, 6));
    if (p.looksThirsty && npc.get("personality") > 5) npc.set("personality", roll(1, 5));
    settleTags(npc, core, profile);
    ["personality", "wealth", "fitness"].forEach(function (st) {
      if (!authored(st)) return;
      npc.set(st, Math.max(profile.stats[st][0], Math.min(profile.stats[st][1], Number(npc.get(st)))));
    });
    var tags = npc.get("tags");
    npc.set("hygiene", rollStat(npc, profile, "hygiene"));
    var oral = rollStat(npc, profile, "oral skill");
    npc.set("oral skill", authored("oral skill") || age < 38 ? oral : Math.min(10, oral + 1));
    var sta = rollStat(npc, profile, "stamina");
    npc.set("stamina", authored("stamina") || age < 45 ? sta : Math.max(8, sta - 1));
    var has = function (l) { return tags.some(function (t) { return l.indexOf(t) >= 0; }); };
    if (has(["chubby"])) npc.set("hands", pick(["pudgy", "chubby"]));
    else if (has(["jock", "muscular", "badass", "masculine"])) npc.set("hands", pick(["strong", "rough", "big"]));
    else if (has(["chad"])) npc.set("hands", pick(["strong", "firm", "manly"]));
    else if (has(["nerd", "smelly", "creepy", "sleazebag"])) npc.set("hands", pick(["clammy", "sweaty", "soft"]));
    else if (has(["gentleman", "romantic", "groomed"])) npc.set("hands", pick(["firm", "smooth", "graceful", "gentlemanly"]));
    npc.set("kissing style", profile.kiss ? profile.kiss
      : has(["smelly"]) ? "gross"
      : has(["creepy"]) ? pick(["slobber", "gross", "normal"])
      : has(["fuckboy", "jock", "bully"]) ? "aggressive"
      : has(["romantic"]) ? "passionate"
      : has(["charming", "chad"]) ? "dominant"
      : has(["nerd", "shy"]) ? pick(["weak", "slobber", "normal"])
      : "normal");
    var breaths = pool("male.breath") || {};
    var bl = Array.isArray(breaths[npc.get("agecat")]) ? breaths[npc.get("agecat")] : ["coffee"];
    if (has(["chubby"])) bl = ["pizza", "burgers", "ice cream", "coffee", "Cheetos"];
    if (has(["nerd"])) bl = ["Doritos", "gamer energy drinks", "Cheetos", "Mountain Dew"];
    if (readVar("$current_activity") === "Hit the bar") bl = ["tequila", "red wine", "beer", "beer", "whisky", "whisky", "beer", "IPA", "Budweiser"];
    npc.set("breath", pick(bl));
    var dom = rollStat(npc, profile, "dominance");
    npc.set("dominance", authored("dominance") ? dom : age < 22 ? Math.max(1, dom - 1) : age > 44 ? Math.min(10, dom + 1) : dom);
    var wealth = optNum("wealth");
    if (wealth !== null) npc.set("wealth", wealth);
  }

  function step10Breeder(s, npc) {
    var forced = opt("breeder") !== null;
    if (forced) addTag(npc, "tags", "breeder");
    var breeder = forced || npc.get("tags").indexOf("breeder") >= 0 ||
      (roll(1, 10) === 1 && Number(readVar("$pregnancy_chance")) > 5) ||
      readVar("$everyone_breeds") === "Every NPC Mysteriously Wants to Breed You: Enabled";
    if (breeder) {
      dropTags(npc, "tags", ["gentleman"]);
      addTag(npc, "tags", "breeder");
      npc.set("personality", Math.min(Number(npc.get("personality")) || 5, 5));
      npc.set("breeder", "true");
      applyCock(npc, chooseCock(s, function (c) { return c.get("ballsize") === 10; }));
      reapplyCockOptions(npc);
    } else npc.set("breeder", "false");
    writeVar("$breeder", npc.get("breeder"));
  }

  function step11Identity(s, npc) {
    var forcedName = opt("name");
    npc.set("name", Number(npc.get("age")) > 35 ? "Mr. " + npc.get("last name") : npc.get("first name"));
    if (forcedName) npc.set("name", String(forcedName));
    var n = String(npc.get("name"));
    npc.set("sex name", n.charAt(0).toUpperCase() + n.slice(1));
    if (npc.get("agecat") === "late teens") { addTag(npc, "alternate names", "he", "the teen"); addTag(npc, "alternate possessive names", "his", "the teen's"); }
    else if (npc.get("agecat") === "fifties") { addTag(npc, "alternate names", "he", "the old guy"); addTag(npc, "alternate possessive names", "his", "the old guy's"); }
    if (npc.get("tags").indexOf("charming") >= 0) { addTag(npc, "alternate names", "he", "the charming guy"); addTag(npc, "alternate possessive names", "his", "the charming guy's"); }
    else if (npc.get("tags").indexOf("gentleman") >= 0) { addTag(npc, "alternate names", "he", "the gentleman"); addTag(npc, "alternate possessive names", "his", "the gentleman's"); }
    if (s.profile.alt) { addTag(npc, "alternate names", "he", s.profile.alt); addTag(npc, "alternate possessive names", "his", s.profile.alt + "'s"); }
    var ch = readVar("$character");
    var cid = isMap(ch) ? get(ch, "id", "") : "";
    npc.set("known mc ids", cid ? [cid] : []);
    var id = opt("id");
    if (id !== null) npc.set("id", String(id));
    else {
      var seq = (Number(readVar("$npc_id_seq")) || 0) + 1;
      writeVar("$npc_id_seq", seq);
      npc.set("id", String(seq));
    }
    var home = opt("home_location");
    npc.set("home location", home ? String(home) : s.home || (readVar("$npc_type") === "coworker" ? "office" : "bar"));
    var role = opt("role");
    npc.set("role", role ? String(role) : "none");
    npc.set("cw kind", s.kind);
    npc.set("appeal", npc.get("looks"));
  }

  function finish(npc) {
    var x = window.XCLNPCs;
    if (x && typeof x.backfill === "function") npc = x.backfill(npc, "male");
    if (x && typeof x.generateXchangeStance === "function" && !npc.get("xchange stance")) {
      try { x.generateXchangeStance(npc); } catch (e) { npc.set("xchange stance", "casual"); }
    }
    npc.forEach(function (v, k) { if (v === undefined || v === null) npc.set(k, ""); });
    return npc;
  }

  function createMale() {
    var s = { pres: presentation(), home: "" };
    var npc = new Map([
      ["npc kind", "male"], ["gender", "male"], ["tags", []], ["events", []],
      ["stamina", roll(8, 15)], ["oral skill", roll(1, 10)], ["kissing style", "normal"],
      ["alternate names", []], ["alternate possessive names", []],
      ["favorite color", pick(["red", "white", "black", "yellow", "purple", "pink", "orange"])],
      ["favorite style", pick(["elegant", "slutty", "cute", "casual", "sexy"])],
      ["preference", pick(["ass", "tits"])]
    ]);
    step1KindAndRace(s);
    step2Age(s);
    step3Generation(s);
    step4Type(s);
    step5Picture(s);
    step6FaceInfo(s, npc);
    step7Cock(s, npc);
    step8Names(s, npc);
    step9Stats(s, npc);
    step10Breeder(s, npc);
    step11Identity(s, npc);
    npc = finish(npc);
    writeVar("$npc", npc);
    return "";
  }

  function registerMacros() {
    var a = api();
    if (!a || typeof a.macro !== "function") return false;
    a.macro("cw_create_male", function () { return createMale(); });
    return true;
  }

  if (!registerMacros()) {
    var tries = 0;
    var timer = setInterval(function () {
      if (registerMacros() || ++tries > 60) clearInterval(timer);
    }, 50);
  }
})();
