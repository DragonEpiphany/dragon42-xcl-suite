(function () {
  "use strict";

  function api() {
    return (typeof window.XLowe !== "undefined" && window.XLowe) ||
           (typeof window.Harlowe !== "undefined" && window.Harlowe) || null;
  }

  function toPairs(dm) {
    var out = [];
    if (dm instanceof Map) dm.forEach(function (v, k) { out.push([String(k), String(v)]); });
    out.sort(function (a, b) { return b[0].length - a[0].length; });
    return out;
  }

  function fixTail(tail) {
    var m = /^(.*?)(\.jpg|\.png)?(\.[A-Za-z0-9]{2,4})$/.exec(tail);
    if (!m) return tail;
    var base = m[1], inner = m[2] || "", ext = m[3].toLowerCase();
    if (inner && ext === ".png") return base + ".png";
    if (ext === ".webp" || ext === ".jpeg") return base + inner + ".jpg";
    return tail;
  }

  function mapPath(p, roots, dirs) {
    var hasPrefix = /^(img|aud)\//i.test(p);
    var full = hasPrefix ? p : "img/" + p;
    var lower = full.toLowerCase();
    var hit = null;
    for (var i = 0; i < roots.length; i++) {
      var r = roots[i][0].toLowerCase();
      if (lower === r || lower.indexOf(r + "/") === 0) { hit = roots[i]; break; }
    }
    if (!hit) return p;
    if (lower === hit[0].toLowerCase()) return hasPrefix ? hit[1] : hit[1].replace(/^img\//, "");
    var rest = full.slice(hit[0].length);
    var segs = rest.split("/");
    var tail = segs.pop();
    var dir = hit[1] + segs.map(function (s) { return s.toLowerCase(); }).join("/");
    for (var j = 0; j < dirs.length; j++) {
      var d = dirs[j][0].toLowerCase();
      if (dir.toLowerCase() === d || dir.toLowerCase().indexOf(d + "/") === 0) {
        dir = dirs[j][1] + dir.slice(d.length);
        break;
      }
    }
    var out = dir + "/" + fixTail(tail);
    if (!hasPrefix) out = out.replace(/^img\//, "");
    return out;
  }

  function mapString(s, roots, dirs) {
    var whole = mapPath(s, roots, dirs);
    if (whole !== s) return whole;
    if (s.indexOf("img/") < 0 && s.indexOf("aud/") < 0) return s;
    return s.replace(/((?:img|aud)\/[^"'<>\n]+)/g, function (m) { return mapPath(m, roots, dirs); });
  }

  function walk(v, roots, dirs, seen, counter) {
    if (!v || typeof v !== "object") return;
    if (seen.has(v)) return;
    seen.add(v);
    if (Array.isArray(v)) {
      for (var i = 0; i < v.length; i++) {
        if (typeof v[i] === "string") {
          var n = mapString(v[i], roots, dirs);
          if (n !== v[i]) { v[i] = n; counter.n++; }
        } else walk(v[i], roots, dirs, seen, counter);
      }
    } else if (v instanceof Map) {
      v.forEach(function (val, key) {
        if (typeof val === "string") {
          var n = mapString(val, roots, dirs);
          if (n !== val) { v.set(key, n); counter.n++; }
        } else walk(val, roots, dirs, seen, counter);
      });
    } else if (v instanceof Set) {
      var add = [], del = [];
      v.forEach(function (val) {
        if (typeof val === "string") {
          var n = mapString(val, roots, dirs);
          if (n !== val) { del.push(val); add.push(n); }
        } else walk(val, roots, dirs, seen, counter);
      });
      del.forEach(function (x) { v.delete(x); });
      add.forEach(function (x) { v.add(x); counter.n++; });
    } else if (Object.getPrototypeOf(v) === Object.prototype) {
      Object.keys(v).forEach(function (k) {
        if (typeof v[k] === "string") {
          var n = mapString(v[k], roots, dirs);
          if (n !== v[k]) { v[k] = n; counter.n++; }
        } else walk(v[k], roots, dirs, seen, counter);
      });
    }
  }

  function migrate(rootMap, dirMap) {
    var a = api();
    if (!a || !a.api || !a.api.STATE) return 0;
    var vars = a.api.STATE.variables;
    var roots = toPairs(rootMap), dirs = toPairs(dirMap);
    var seen = new WeakSet(), counter = { n: 0 };
    Object.keys(vars).forEach(function (k) {
      var v = vars[k];
      if (typeof v === "string") {
        var n = mapString(v, roots, dirs);
        if (n !== v) { a.variable("$" + k, n); counter.n++; }
      } else walk(v, roots, dirs, seen, counter);
    });
    return counter.n;
  }

  window.DragonModsPaths = window.DragonModsPaths || { migrate: migrate, mapPath: mapPath };

  function registerMacros() {
    var a = api();
    if (!a || typeof a.macro !== "function") return false;
    a.macro("dragonmods_paths", function (rootMap, dirMap) {
      window.DragonModsPaths.migrate(rootMap, dirMap);
      return "";
    });
    return true;
  }

  if (!window.DragonModsPathsRegistered) {
    window.DragonModsPathsRegistered = true;
    if (!registerMacros()) {
      var tries = 0;
      var timer = setInterval(function () {
        if (registerMacros() || ++tries > 60) clearInterval(timer);
      }, 50);
    }
  }
})();
