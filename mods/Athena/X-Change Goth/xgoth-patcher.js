;/* X-Change Goth - load-time source patcher.
   The parity engine: rewrites base passage sources in the engine's passages
   registry BEFORE anything compiles (mod JS runs before the story boots;
   the compile cache only pins a passage at its first render). Exact-match
   or skip-and-log: a base update that changes an anchor degrades that one
   moment to neutral base text and reports itself, instead of the silent
   rot a passage overwrite causes.

   The table lives in xgoth-patches.js (window.XGOTH_PATCHES) and is
   validated statically by tools/verify-patches.js on every build.

   Mechanics:
   - Splice with indexOf/slice, never String.replace: base sources are full
     of "$", which is special in replace() replacement strings.
   - Single-line anchors by authoring rule, but a CRLF retry keeps any
     multi-line find working against either line-ending convention.
   - [around]-wrapped passages are renamed "-aop-<uuid>" and the base name
     holds the dispatcher, so resolution falls back to searching sources.
   - Kill switch for support triage: localStorage "xgoth_patcher_off" set
     to "1" disables all patches (toggle in Mod Options, or from the
     console). The smoke patch then stays un-applied, which the dev
     harness readout makes obvious.
   - Report lands in window.xgothPatchReport; the dev harness renders it. */
(function () {
  "use strict";

  function killSwitched() {
    try { return window.localStorage.getItem("xgoth_patcher_off") === "1"; }
    catch (e) { return false; }
  }

  function passagesRegistry() {
    try {
      var harlowe = window.Harlowe;
      if (!harlowe || !harlowe.API_ACCESS) return null;
      return harlowe.API_ACCESS.PASSAGES || null;
    } catch (e) {
      return null;
    }
  }

  function sourceOf(entry) {
    try {
      if (entry && typeof entry.get === "function") {
        var src = entry.get("source");
        if (typeof src === "string") return src;
      }
    } catch (e) {}
    return null;
  }

  /* Returns {at, find} for the first variant of the find string present in
     src, trying LF as authored and then a CRLF-converted variant. */
  function locate(src, find) {
    var at = src.indexOf(find);
    if (at !== -1) return { at: at, find: find };
    if (find.indexOf("\n") !== -1) {
      var crlf = find.replace(/\n/g, "\r\n");
      at = src.indexOf(crlf);
      if (at !== -1) return { at: at, find: crlf };
    }
    return null;
  }

  function resolveTarget(registry, patch) {
    var entry = null;
    try { entry = registry.get(patch.passage); } catch (e) {}
    var src = sourceOf(entry);
    if (src !== null && locate(src, patch.find)) {
      return { entry: entry, src: src };
    }
    // By-name lookup failed or holds an [around] dispatcher: search sources.
    var candidates = [];
    try {
      registry.forEach(function (candidate, name) {
        var s = sourceOf(candidate);
        if (s !== null && locate(s, patch.find)) {
          candidates.push({ entry: candidate, src: s, name: String(name) });
        }
      });
    } catch (e) {
      return null;
    }
    if (candidates.length === 0) return null;
    var prefixed = candidates.filter(function (c) {
      return c.name.indexOf(patch.passage) === 0;
    });
    if (prefixed.length === 1) return prefixed[0];
    if (candidates.length === 1) return candidates[0];
    return { ambiguous: candidates.length };
  }

  function apply() {
    var report = [];
    var patches = window.XGOTH_PATCHES || [];
    /* The table ships in xgoth-patch-table.js, named to sort (and so load)
       before this file. Belt and braces: if the table is somehow not here
       yet, retry once on the next tick, after every mod script has run. */
    if (!patches.length && !apply.retried) {
      apply.retried = true;
      setTimeout(apply, 0);
      return;
    }
    if (killSwitched()) {
      window.xgothPatchReport = [{ id: "patcher", ok: false, why: "disabled by kill switch" }];
      console.info("[X-Change Goth] patcher disabled by kill switch (localStorage xgoth_patcher_off)");
      return;
    }
    var registry = passagesRegistry();
    if (!registry) {
      window.xgothPatchReport = [{ id: "engine", ok: false, why: "PASSAGES API unavailable" }];
      console.warn("[X-Change Goth] patcher disabled: PASSAGES API unavailable");
      return;
    }
    patches.forEach(function (patch) {
      var target = resolveTarget(registry, patch);
      if (!target) {
        report.push({ id: patch.id, ok: false, why: "anchor not found (base changed?)" });
        return;
      }
      if (target.ambiguous) {
        report.push({ id: patch.id, ok: false, why: "anchor matches " + target.ambiguous + " passages" });
        return;
      }
      if (target.src.indexOf(patch.replace) !== -1) {
        report.push({ id: patch.id, ok: true, why: "already applied" });
        return;
      }
      var hit = locate(target.src, patch.find);
      var patched = target.src.slice(0, hit.at) + patch.replace + target.src.slice(hit.at + hit.find.length);
      try {
        target.entry.set("source", patched);
        report.push({ id: patch.id, ok: true, why: "applied" });
      } catch (e) {
        report.push({ id: patch.id, ok: false, why: "source write failed: " + (e && e.message ? e.message : e) });
      }
    });
    window.xgothPatchReport = report;
    var misses = report.filter(function (r) { return !r.ok; });
    if (misses.length) {
      console.warn("[X-Change Goth] " + misses.length + " of " + report.length + " patches missed:", misses);
    } else {
      console.info("[X-Change Goth] all " + report.length + " patches applied");
    }
  }

  apply();
})();
