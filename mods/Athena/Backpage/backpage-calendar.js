/* Backpage → DynaPill calendar bridge (Beta 3.3). READ-ONLY: paints upcoming Backpage bookings into
   the base game's DynaPill calendar (GE.DemoCalendar) wherever it opens — the office planner link, the
   base computer button, or the Backpage app's own 📅 Calendar button (which turns weekends on so a
   Saturday/Sunday booking has a cell). Never writes $backpage; booking management stays in the app.

   Implementation notes (both learned the hard way, see the vault):
   1. GE.DemoCalendar.open is a NON-WRITABLE, NON-CONFIGURABLE property on a FROZEN object — you cannot
      monkey-patch it. An earlier build tried `cal.open = ...`, which THREW at load; because the loader
      concatenates every mod's JS into one <script>, that uncaught throw aborted every file after this
      one alphabetically (backpage.js's macro layer included). So: never patch the API, and wrap the
      whole file so nothing can escape into the shared block.
   2. Instead we watch the DOM. A MutationObserver on <body> injects booking chips whenever the calendar
      grid renders (open OR refresh). It disconnects itself around its own writes so the chips it adds
      don't re-trigger it into an infinite loop. */
(function () {
  "use strict";
  try {

    /* Cell aria-labels open with the full date ("Wednesday, July 3, 2030. ..."). Game day 1 is
       July 1, 2030, so the day number falls out of a real-date diff (month rollover included). */
    function gameDayFromLabel(label) {
      var head = String(label || "").split(".")[0].replace(/^[A-Za-z]+,\s*/, "");
      var t = Date.parse(head);
      var day1 = Date.parse("July 1, 2030");
      if (isNaN(t) || isNaN(day1)) return 0;
      return Math.round((t - day1) / 86400000) + 1;
    }

    function bookings() {
      try {
        if (!window.Harlowe || typeof window.Harlowe.variable !== "function") return [];
        var bp = window.Harlowe.variable("$backpage");
        if (!bp || typeof bp.get !== "function") return [];
        var sched = bp.get("scheduled");
        return Array.isArray(sched) ? sched : [];
      } catch (e) { return []; }
    }

    function actLabel(act) {
      return act === "gfe" ? "🌹 GFE" : act === "sex" ? "🛏️ Sex" : "💋 BJ";
    }

    function inject() {
      try {
        var grid = document.querySelector(".xcl-demo-calendar");
        if (!grid) return;
        var old = grid.querySelectorAll(".bp-cal-chip");
        for (var i = 0; i < old.length; i++) old[i].remove();
        var sched = bookings();
        if (!sched.length) return;
        var cells = grid.querySelectorAll(".xcl-demo-day");
        for (var c = 0; c < cells.length; c++) {
          var day = gameDayFromLabel(cells[c].getAttribute("aria-label"));
          if (!day) continue;
          for (var b = 0; b < sched.length; b++) {
            var s = sched[b];
            if (!s || typeof s.get !== "function" || s.get("day") !== day) continue;
            var chip = document.createElement("span");
            chip.className = "bp-cal-chip";
            chip.style.cssText = "display:block;margin-top:2px;padding:1px 4px;border-radius:6px;" +
              "font-size:0.68em;line-height:1.25;background:rgba(190,60,120,.25);" +
              "border:1px solid rgba(190,60,120,.55);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
            chip.textContent = "🌙 " + (s.get("client_name") || "Client") + " · " +
              actLabel(s.get("act")) + " · " + (s.get("slot") || "");
            chip.title = "Backpage booking: " + (s.get("client_name") || "Client") + ", " +
              (s.get("slot") || "") + ", $" + (s.get("fee") || 0) + ". Manage it in the Backpage app.";
            cells[c].appendChild(chip);
          }
        }
      } catch (e) {}
    }

    var obs = null;
    var queued = false;

    function run() {
      queued = false;
      try {
        if (!document.querySelector(".xcl-demo-calendar")) return;   // cheap early-bail: grid only exists while the dialog is open
        if (obs) obs.disconnect();      // stop watching so our own chip writes don't re-trigger us (infinite loop otherwise)
        inject();
      } finally {
        if (obs) { try { obs.observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
      }
    }

    function start() {
      try {
        if (obs || !document.body || typeof MutationObserver !== "function") return;
        obs = new MutationObserver(function () {
          if (queued) return;           // coalesce a burst of mutations into one injection per tick
          queued = true;
          setTimeout(run, 0);
        });
        obs.observe(document.body, { childList: true, subtree: true });
      } catch (e) {}
    }

    if (document.body) start();
    else document.addEventListener("DOMContentLoaded", start);

  } catch (e) { /* never let anything escape into the shared user-script block */ }
})();
