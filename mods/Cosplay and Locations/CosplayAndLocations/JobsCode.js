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

  function mapVar(name) {
    var v = readVar(name);
    return isMap(v) ? v : new Map();
  }

  function strs(v) {
    return (Array.isArray(v) ? v : []).filter(function (x) { return typeof x === "string" && x !== ""; });
  }

  function get(m, k, d) {
    if (!isMap(m) || !m.has(k)) return d;
    var v = m.get(k);
    return v == null ? d : v;
  }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function weightedPick(items, weightOf) {
    var total = 0;
    var w = items.map(function (it) { var x = Math.max(0, weightOf(it)); total += x; return x; });
    if (total <= 0) return null;
    var r = Math.random() * total;
    for (var i = 0; i < items.length; i++) { r -= w[i]; if (r < 0) return items[i]; }
    return items[items.length - 1];
  }


  function assignJobs(mode) {
    var list = mapVar("$jobs_list");
    var npcs = mapVar("$npcs");
    var bars = mapVar("$jobs_bars");
    var spots = mapVar("$jobs_spots");
    var settings = mapVar("$jobs_settings");
    var days = strs(readVar("$jobs_days"));
    var slots = strs(readVar("$jobs_slots"));
    var never = strs(readVar("$jobs_never")).concat(strs(readVar("$pseudo_girls_hidden")));
    var target = Number(get(settings, "target", 0.75)) || 0;
    var weights = get(settings, "slot weight", new Map());
    var uniforms = mapVar("$jobs_uniforms");
    var girls = new Map();
    var clones = mapVar("$jobs_roster_clones");
    var table = mapVar("$pseudo_girls");
    var fixedSpots = mapVar("$jobs_fixed_spots");
    var others = [mapVar("$alt_npcs"), mapVar("$alt_npcs_men"), mapVar("$bar_girl_management"), mapVar("$npcs_men")];
    var locked = Array.from(table.keys()).map(String).concat(Array.from(fixedSpots.keys()).map(String));
    var dedUse = new Map();
    var dedAt = new Map();
    var dedRoster = new Map();
    var flags = [];

    function exists(id) { return npcs.has(id) || others.some(function (m) { return m.has(id); }); }

    function homesOf(id) {
      var h = get(table.get(id), "home", []);
      return typeof h === "string" ? [h] : strs(h);
    }
    var drumRegsVar = readVar("$jobs_drum_regulars");
    var drumRegs = Array.isArray(drumRegsVar) ? strs(drumRegsVar) : ["gabbie", "harley", "kendra", "leah"];
    function isDrumReg(id) { return drumRegs.indexOf(id) >= 0; }

    function seats(fn) {
      girls.forEach(fn);
      clones.forEach(function (e) { if (isMap(e) && Array.isArray(e.get("shifts"))) fn(e); });
    }

    if (!list.size || !npcs.size) { writeVar("$jobs_roster", girls); return ""; }

    var active = [];
    list.forEach(function (m, id) {
      if (!isMap(m) || get(m, "active", "false") !== "true") return;
      var open = strs(get(m, "open", [])).filter(function (s) { return slots.indexOf(s) >= 0; });
      var jdays = strs(get(m, "days", [])).filter(function (d) { return days.indexOf(d) >= 0; });
      var jslots = [];
      jdays.forEach(function (d) { open.forEach(function (s) { jslots.push(d + " " + s); }); });
      var prefer = new Map();
      var pm = get(m, "prefer", null);
      if (isMap(pm)) pm.forEach(function (w, k) { prefer.set(String(k), Number(w) || 1); });
      var favorites = [];
      (Array.isArray(get(m, "favorites", null)) ? get(m, "favorites", []) : []).forEach(function (f) {
        if (Array.isArray(f) && typeof f[0] === "string") favorites.push({ id: f[0], chance: Number(f[1]) || 0 });
      });
      active.push({
        id: String(id),
        location: String(get(m, "location", id)),
        zone: String(get(m, "zone", "wharf")),
        role: String(get(m, "role", "staff")),
        slots: jslots,
        parts: open,
        days: jdays,
        always: get(m, "always", "false") === "true",
        seats: Math.max(1, Number(get(m, "seats used", 1)) || 1),
        real: Math.max(0, Number(get(m, "real", 1)) || 0),
        realPer: Math.max(0, Number(get(m, "real per", 0)) || 0),
        realMax: Math.max(0, Number(get(m, "real max", 0)) || 0),
        realLess: Math.max(0, Number(get(m, "real less", 0)) || 0),
        workDays: Math.min(7, Math.max(1, Number(get(m, "work days", 7)) || 7)),
        priority: Number(get(m, "priority", 0)) || 0,
        fill: get(m, "fill", "false") === "true",
        first: get(m, "first", "false") === "true",
        any: get(m, "any", "false") === "true",
        flat: get(m, "flat", "false") === "true",
        prefer: prefer,
        favorites: favorites,
        favoritesOnly: get(m, "favorites only", "false") === "true",
        only: strs(get(m, "only", [])),
        pins: strs(get(m, "pins", [])),
        homeStaff: get(m, "home staff", "true") !== "false",
        pseudo: strs(get(m, "pseudo", [])),
        hasFav: favorites.length > 0 || prefer.size > 0,
        ded: [],
        mode: "full"
      });
    });
    var byId = new Map();
    active.forEach(function (j) { byId.set(j.id, j); });

    active.forEach(function (j) {
      function add(id) { if (j.ded.indexOf(id) < 0 && exists(id)) j.ded.push(id); }
      j.pseudo.forEach(function (id) {
        if (table.has(id) && homesOf(id).indexOf(j.location) < 0) {
          flags.push(id + " is listed at " + j.id + " but her home is " + homesOf(id).join(" / "));
          return;
        }
        add(id);
      });
      table.forEach(function (row, id) {
        id = String(id);
        if (!j.homeStaff || !isMap(row) || homesOf(id).indexOf(j.location) < 0) return;
        var kind = String(get(row, "kind", ""));
        var twin = String(get(row, "bar girl", ""));
        if (kind === "bartender" && j.role === "bartender" && !(twin && npcs.has(twin))) add(id);
        if (kind === "bar set" && j.role === "staff" && npcs.has(id)) add(id);
      });
    });
    table.forEach(function (row, id) {
      id = String(id);
      var twin = String(get(row, "bar girl", ""));
      if (!exists(id) || (twin && npcs.has(twin))) return;
      if (!active.some(function (j) { return j.ded.indexOf(id) >= 0; })) flags.push(id + " has no job at " + homesOf(id).join(" / "));
    });

    function isGirl(id) { return npcs.has(id) && isMap(npcs.get(id)); }

    function workSpots(id) {
      var out = { bartender: [], waitress: [] };
      var field = get(npcs.get(id), "work spots", null);
      if (isMap(field)) field.forEach(function (v, role) { if (out[role]) out[role] = out[role].concat(strs(v)); });
      var extra = spots.get(id);
      if (isMap(extra)) extra.forEach(function (v, role) { if (out[role]) out[role] = out[role].concat(strs(v)); });
      return out;
    }

    function isServer(role) { return role === "bartender" || role === "waitress"; }

    function folderFor(id, role, location) {
      if (!isServer(role)) return 0;
      var have = (Array.isArray(get(uniforms.get(id), role, null)) ? get(uniforms.get(id), role, []) : []).map(Number);
      var own = bars.has(location) ? Number(bars.get(location)) || 0 : 0;
      if (own > 0 && have.indexOf(own) >= 0) return own;
      if (have.indexOf(1) >= 0) return 1;
      return 0;
    }

    function dressed(id, j) { return !isServer(j.role) || folderFor(id, j.role, j.location) > 0; }

    function usage(j) {
      var use = new Map(dedUse.get(j.id) || []);
      seats(function (e) {
        if (e.get("job") !== j.id) return;
        e.get("shifts").forEach(function (k) { use.set(k, (use.get(k) || 0) + 1); });
      });
      return use;
    }

    function hiredFor(j) {
      var n = 0;
      seats(function (e) { if (e.get("job") === j.id) n++; });
      return n;
    }

    function freeSeats(j) {
      var use = usage(j), free = 0;
      j.slots.forEach(function (k) { free += Math.max(0, j.seats - (use.get(k) || 0)); });
      return free;
    }

    function partFree(j, use, part) {
      return j.days.every(function (d) { return (use.get(d + " " + part) || 0) < j.seats; });
    }

    function weekOf(j, part) { return j.days.map(function (d) { return d + " " + part; }); }

    function shortWeek(j) { return j.workDays < j.days.length; }

    function offAt(location, part) {
      var off = new Map();
      seats(function (e) {
        var o = byId.get(e.get("job"));
        if (!o || o.location !== location || !shortWeek(o)) return;
        var on = e.get("shifts");
        o.days.forEach(function (d) {
          if (on.indexOf(d + " " + part) < 0) off.set(d, (off.get(d) || 0) + 1);
        });
      });
      return off;
    }

    function rotation(j, part) {
      var off = offAt(j.location, part);
      var free = shuffle(j.days);
      var rest = [];
      for (var i = 0; i < j.days.length - j.workDays; i++) {
        free.sort(function (a, b) { return (off.get(a) || 0) - (off.get(b) || 0); });
        rest.push(free.shift());
      }
      return j.days.filter(function (d) { return rest.indexOf(d) < 0; }).map(function (d) { return d + " " + part; });
    }

    function give(j, id) {
      if (!j.slots.length) return false;
      var chosen;
      if (j.always) {
        chosen = j.slots.slice();
      } else {
        var use = usage(j);
        var parts = j.parts.filter(function (p) { return partFree(j, use, p); });
        if (!parts.length) return false;
        if (isDrumReg(id)) {
          var dayParts = parts.filter(function (p) { return p !== "night"; });
          if (dayParts.length) parts = dayParts;
        }
        var part = weightedPick(parts, function (p) {
          return (j.flat || j.zone === "drum") ? 1 : (Number(get(weights, p, 1)) || 1);
        });
        if (!part) return false;
        chosen = shortWeek(j) ? rotation(j, part) : weekOf(j, part);
      }
      girls.set(id, new Map([
        ["job", j.id],
        ["role", j.role],
        ["folder", folderFor(id, j.role, j.location)],
        ["shifts", chosen]
      ]));
      return true;
    }

    function offDays(j, gi) {
      if (j.mode !== "five" || j.days.length < 7) return [];
      return [j.days[(gi * 2) % j.days.length], j.days[(gi * 2 + 1) % j.days.length]];
    }

    function clearDed(j) {
      var r = dedRoster.get(j.id);
      if (r) r.forEach(function (ids, k) {
        dedAt.set(k, (dedAt.get(k) || []).filter(function (x) { return ids.indexOf(x) < 0; }));
      });
      dedRoster.delete(j.id);
      dedUse.delete(j.id);
    }

    function seatDed(j, ignoreOff) {
      if (!j.ded.length || !j.slots.length) return;
      var n = j.ded.length;
      var r = dedRoster.get(j.id) || new Map();
      var use = dedUse.get(j.id) || new Map();
      var u = usage(j);
      var cap = Math.max(1, Math.ceil(j.parts.length * j.seats / n));
      var daily = new Map();
      j.slots.forEach(function (k, i) {
        var day = k.split(" ")[0];
        var di = Math.max(0, j.days.indexOf(day));
        var have = (r.get(k) || []).slice();
        var open = j.seats - (u.get(k) || 0);
        var at = dedAt.get(k) || [];
        var start = (i * j.seats + di) % n;
        for (var t = 0; t < n && open > 0; t++) {
          var gi = (start + t) % n;
          var g = j.ded[gi];
          var dk = g + " " + day;
          if (at.indexOf(g) >= 0) continue;
          if (!ignoreOff && j.mode === "five" && (offDays(j, gi).indexOf(day) >= 0 || (daily.get(dk) || 0) >= cap)) continue;
          at.push(g);
          have.push(g);
          open--;
          daily.set(dk, (daily.get(dk) || 0) + 1);
          u.set(k, (u.get(k) || 0) + 1);
        }
        dedAt.set(k, at);
        if (have.length) { r.set(k, have); use.set(k, have.length); }
      });
      dedRoster.set(j.id, r);
      dedUse.set(j.id, use);
    }

    function gapsOf(j) {
      var u = usage(j), out = [];
      j.slots.forEach(function (k) { if ((u.get(k) || 0) < j.seats) out.push(k); });
      return out;
    }

    function giveGaps(j, id) {
      var byPart = new Map();
      gapsOf(j).forEach(function (k) {
        var p = k.split(" ")[1];
        byPart.set(p, (byPart.get(p) || []).concat([k]));
      });
      var best = null;
      byPart.forEach(function (ks) { if (!best || ks.length > best.length) best = ks; });
      if (!best) return false;
      girls.set(id, new Map([
        ["job", j.id],
        ["role", j.role],
        ["folder", folderFor(id, j.role, j.location)],
        ["shifts", best]
      ]));
      return true;
    }

    var cops = strs(readVar("$jobs_cops"));
    var offBar = strs(readVar("$excluded_npcs_from_bar"));
    var excluded = offBar.concat(strs(readVar("$excluded_npcs_wharf_mods")), cops, never);
    var pool = Array.from(npcs.keys()).filter(function (id) { return excluded.indexOf(id) < 0; });
    var installed = Array.from(npcs.keys()).filter(function (id) { return never.indexOf(id) < 0 && offBar.indexOf(id) < 0; }).length;
    var pinned = [];
    active.forEach(function (j) { j.pins.forEach(function (id) { if (isGirl(id)) pinned.push(id); }); });

    active.forEach(function (j) {
      var n = Math.max(0, j.real + (j.realPer > 0 ? Math.floor(installed / j.realPer) : 0) - j.realLess);
      j.real = j.realMax > 0 ? Math.min(n, j.realMax) : n;
      if (shortWeek(j)) j.seats = Math.max(1, j.real);
      if (!j.priority) j.priority = j.favorites.length ? 40 : (j.role === "staff" ? 60 : 70);
    });

    function reservedFor(j) {
      var out = [];
      active.forEach(function (o) {
        if (o !== j && o.favoritesOnly && hiredFor(o) < o.real) o.favorites.forEach(function (f) { out.push(f.id); });
      });
      return out;
    }

    function free(id, j, reserved) {
      return isGirl(id) && !girls.has(id) && never.indexOf(id) < 0 && locked.indexOf(id) < 0 && pinned.indexOf(id) < 0 &&
        reserved.indexOf(id) < 0 && !(clones.has(id) && get(clones.get(id), "job", "") === j.id) && (!j.only.length || j.only.indexOf(id) >= 0) && dressed(id, j);
    }

    // Would hiring this girl for this job put her on a night shift? (always-jobs that run nights,
    // or a job whose only free part is night.)
    function nightFor(j, id) {
      if (!isDrumReg(id) || j.parts.indexOf("night") < 0) return false;
      if (j.always) return true;
      var use = usage(j);
      var parts = j.parts.filter(function (p) { return partFree(j, use, p); });
      return parts.length > 0 && parts.every(function (p) { return p === "night"; });
    }

    function favorite(j, reserved) {
      for (var i = 0; i < j.favorites.length; i++) {
        var f = j.favorites[i];
        if (free(f.id, j, reserved) && !nightFor(j, f.id) && Math.random() < f.chance) return f.id;
      }
      return null;
    }

    function candidates(j, loose, reserved) {
      var out = [], lastResort = [];
      npcs.forEach(function (rec, id) {
        if (!free(id, j, reserved)) return;
        var w = 0;
        if (j.prefer.has(id)) w = 10 * j.prefer.get(id);
        else if (isServer(j.role) && workSpots(id)[j.role].indexOf(j.location) >= 0) w = 10;
        else if (pool.indexOf(id) >= 0 && (j.role === "staff" || j.any || isServer(j.role) || loose)) w = 1;
        if (w > 0) (nightFor(j, id) ? lastResort : out).push({ id: id, w: w });
      });
      return out.length ? out : lastResort;
    }

    function hire(j, loose, giver) {
      giver = giver || give;
      var reserved = reservedFor(j);
      var fav = favorite(j, reserved);
      if (fav) return giver(j, fav);
      if (j.favoritesOnly) return false;
      var c = candidates(j, loose, reserved);
      if (!c.length) return false;
      var hit = weightedPick(c, function (x) { return x.w; });
      return !!hit && giver(j, hit.id);
    }

    var old = mode === "keep" ? readVar("$jobs_roster") : null;
    if (!isMap(old)) old = new Map();

    active.forEach(function (j) {
      j.pins.forEach(function (id) {
        if (!isGirl(id) || never.indexOf(id) >= 0) return;
        var e = girls.get(id);
        if (e && e.get("job") === j.id) return;
        girls.delete(id);
        var was = old.get(id);
        var had = isMap(was) && get(was, "job", "") === j.id ? strs(get(was, "shifts", [])).filter(function (k) { return j.slots.indexOf(k) >= 0; }) : [];
        if (had.length && !j.always) {
          girls.set(id, new Map([
            ["job", j.id],
            ["role", j.role],
            ["folder", folderFor(id, j.role, j.location)],
            ["shifts", had]
          ]));
        } else {
          give(j, id);
        }
      });
    });

    active.forEach(function (j) { seatDed(j, false); });

    if (mode === "keep") {
      old.forEach(function (e, id) {
        if (!isMap(e) || !isGirl(id) || never.indexOf(id) >= 0 || locked.indexOf(id) >= 0 || girls.has(id)) return;
        var j = byId.get(String(get(e, "job", "")));
        if (!j) return;
        if (!dressed(id, j) && j.pins.indexOf(id) < 0) return;
        if (j.only.length && j.only.indexOf(id) < 0) return;
        if (j.favoritesOnly && !j.favorites.some(function (f) { return f.id === id; })) return;
        var shifts;
        if (j.always) {
          shifts = j.slots.slice();
        } else if (shortWeek(j)) {
          if (hiredFor(j) >= j.real) return;
          var had = strs(get(e, "shifts", []));
          var mine = j.parts.filter(function (p) { return had.some(function (k) { return k.split(" ")[1] === p; }); });
          var keepPart = mine.length ? mine[0] : j.parts[0];
          var days = j.days.filter(function (d) { return had.indexOf(d + " " + keepPart) >= 0; });
          shifts = days.length === j.workDays ? days.map(function (d) { return d + " " + keepPart; }) : rotation(j, keepPart);
        } else {
          var count = new Map();
          strs(get(e, "shifts", [])).forEach(function (k) {
            var p = k.split(" ")[1];
            if (j.parts.indexOf(p) >= 0) count.set(p, (count.get(p) || 0) + 1);
          });
          var best = "", most = 0;
          count.forEach(function (n, p) { if (n > most) { most = n; best = p; } });
          if (!best || !partFree(j, usage(j), best)) return;
          shifts = weekOf(j, best);
        }
        if (!shifts.length) return;
        // a Drum regular kept on nights from an older roster is let go here; the hiring below
        // gives her a day shift, or puts her back on nights only if nobody else can cover
        if (isDrumReg(id) && j.pins.indexOf(id) < 0 && shifts.some(function (k) { return k.split(" ")[1] === "night"; })) return;
        girls.set(id, new Map([
          ["job", j.id],
          ["role", j.role],
          ["folder", folderFor(id, j.role, j.location)],
          ["shifts", shifts]
        ]));
      });
    }

    active.filter(function (j) { return j.first; }).forEach(function (j) {
      var tries = 0;
      while (hiredFor(j) < j.real && tries++ < j.real + 2) {
        if (!hire(j, false)) break;
      }
    });

    strs(readVar("$jobs_order")).forEach(function (id) {
      var j = byId.get(id);
      if (!j) return;
      for (var k = 0; k < (j.always ? 1 : j.parts.length) && hiredFor(j) < j.real; k++) {
        if (!hire(j, false)) break;
      }
    });

    var order = shuffle(active).sort(function (a, b) { return a.priority - b.priority; });
    order.forEach(function (j) {
      var tries = 0;
      while (hiredFor(j) < j.real && tries++ < j.real + 2) {
        if (!hire(j, false)) break;
      }
    });

    var base = pool.slice();
    girls.forEach(function (e, id) { if (base.indexOf(id) < 0) base.push(id); });
    var goal = Math.round(target * base.length);
    var fillers = active.filter(function (j) { return j.fill; });
    [false, true].forEach(function (loose) {
      var open = fillers.slice();
      while (girls.size + clones.size < goal && open.length) {
        open.sort(function (a, b) { return freeSeats(b) - freeSeats(a); });
        var j = open[0];
        var cap = j.always ? j.real : j.seats * j.parts.length;
        if (freeSeats(j) <= 0 || hiredFor(j) >= cap || !hire(j, loose)) open.shift();
      }
    });

    function jobless() {
      return pool.some(function (id) {
        return isGirl(id) && !girls.has(id) && locked.indexOf(id) < 0 && pinned.indexOf(id) < 0;
      });
    }

    active.filter(function (j) { return j.ded.length && j.real > 0 && !j.always; })
      .sort(function (a, b) { return (b.hasFav ? 1 : 0) - (a.hasFav ? 1 : 0); })
      .forEach(function (j) {
        if (girls.size + clones.size >= goal || !jobless()) return;
        var before = hiredFor(j);
        clearDed(j);
        j.mode = "five";
        seatDed(j, false);
        old.forEach(function (e, id) {
          if (isMap(e) && get(e, "job", "") === j.id && free(id, j, []) && gapsOf(j).length) giveGaps(j, id);
        });
        var tries = 0;
        while (gapsOf(j).length && girls.size + clones.size < goal && tries++ < 6) {
          if (!hire(j, false, giveGaps) && !hire(j, true, giveGaps)) break;
        }
        if (hiredFor(j) === before) {
          clearDed(j);
          j.mode = "full";
        }
        seatDed(j, true);
      });

    var outPseudo = new Map();
    var outMode = new Map();
    active.forEach(function (j) {
      var r = dedRoster.get(j.id);
      if (!r || !r.size) return;
      outPseudo.set(j.id, r);
      outMode.set(j.id, j.mode);
    });

    writeVar("$jobs_roster", girls);
    writeVar("$jobs_roster_pseudo", outPseudo);
    writeVar("$jobs_pseudo_mode", outMode);
    writeVar("$jobs_pseudo_flags", flags);
    return "";
  }

  function registerMacros() {
    var a = api();
    if (!a || typeof a.macro !== "function") return false;
    // The public Media pack (2.27.1) still ships an older JobsCode.js; a second registration must not throw.
    var impl = function (mode) { return assignJobs(String(mode)); };
    if (window.GE && typeof window.GE.registerMacroOnce === "function") window.GE.registerMacroOnce("job_assign", impl);
    else { try { a.macro("job_assign", impl); } catch (e) {} }
    return true;
  }

  if (!registerMacros()) {
    var tries = 0;
    var timer = setInterval(function () {
      if (registerMacros() || ++tries > 60) clearInterval(timer);
    }, 50);
  }
})();
