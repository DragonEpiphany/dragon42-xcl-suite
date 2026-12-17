/* ═══════════════════════ Arcade UI styles ═══════════════════════
   Injected from JS because pack.py only bundles .twee and .js, so the mod can't ship a .css file.

   WHY THIS EXISTS: (pic:) defaults to format "center", and wrapByFormat() returns the bare <img> with no
   wrapper for that format. So a picture is just an inline element: put two of them next to some links and
   the browser flows them inline and wraps wherever it likes, which is what made the quiz layouts a jumble.
   These classes give the arcade games real block containers to lay out in.

   Sizing rule used throughout: cap by MAX-HEIGHT with width/height auto, never a fixed aspect. The source
   art mixes 960x540, 540x960 and 540x540 (sometimes within one set, e.g. face/jia is portrait but
   makeup/jia is landscape), so anything that forces a shape distorts half the library. */
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  var ID = "bp-arcade-ui-css";

  var CSS = [
    /* ---- memory board + choice grids ----
       LAYOUT STRATEGY (learned the hard way): Harlowe wraps (for:)/(if:) output in <tw-expression> AND
       <tw-hook> elements, so a CSS grid on the parent sees one wrapper as its only child and everything
       stacks in a single column. Two independent defences, so this works even if one fails:
         1. display:contents on those wrappers, dissolving them so the cells become real layout items.
         2. the cells themselves are inline-block with a percentage width, so they still flow into rows
            even if a wrapper survives as an ordinary block. */
    /* The CONTAINER is width-capped, which is what actually produces 4 per row. Inline-block cells flow as
       many as fit, so a percentage width alone means nothing on a wide column: max-width wins and you get
       ten in a row. Bounding the container is what makes "23% = a quarter of a row" true.
       Kept compact so the board clears the fold, since every flip re-renders and the engine scrolls to top. */
    ".bp-grid{text-align:center;margin:.5vmin auto;font-size:0;max-width:560px}",
    ".bp-cell{display:inline-block;width:23%;max-width:130px;margin:0.6%;vertical-align:top;",
    "perspective:600px;font-size:1rem}",
    ".bp-face,.bp-back{width:100%;aspect-ratio:1/1;border-radius:8px;overflow:hidden}",
    ".bp-face img{width:100%!important;height:100%!important;object-fit:cover;display:block;border:0;border-radius:8px}",
    ".bp-back{display:flex;align-items:center;justify-content:center;box-sizing:border-box;",
    "background:linear-gradient(145deg,#4a2270,#1d0b30);border:1px solid #7a4bb0;",
    "font-size:2em;font-weight:bold;color:#ffb3e6;text-shadow:0 0 8px rgba(255,63,174,.6)}",
    /* Fallback FIRST: if display:contents isn't honoured, the wrapper still stretches so the whole card is
       clickable rather than a small button floating in it. The contents rule below overrides when supported. */
    ".bp-back > tw-expression{display:flex;align-items:center;justify-content:center;width:100%;height:100%}",
    ".bp-back tw-link,.bp-back a{display:flex;align-items:center;justify-content:center;",
    "width:100%;height:100%;font-size:1em;text-decoration:none}",
    /* Declared AFTER the fallback so it wins at equal specificity where supported. */
    ".bp-grid tw-hook,.bp-grid tw-expression,",
    ".bp-choicegrid tw-hook,.bp-choicegrid tw-expression{display:contents}",
    /* Flip animations. Each click re-renders the passage, so the animation plays on the newly drawn face
       (bpFlipIn) or on the back that has just come back round (bpFlipBack). */
    "@keyframes bpFlipIn{from{transform:rotateY(90deg);opacity:.3}to{transform:rotateY(0);opacity:1}}",
    "@keyframes bpFlipBack{from{transform:rotateY(-90deg);opacity:.3}to{transform:rotateY(0);opacity:1}}",
    ".bp-flip{animation:bpFlipIn .34s ease-out;transform-origin:center}",
    ".bp-flipback{animation:bpFlipBack .34s ease-out;transform-origin:center}",
    ".bp-matched{box-shadow:0 0 0 2px #5ee7c7,0 0 12px rgba(94,231,199,.55)}",

    /* ---- choice grids: 2 across, so four options read as a 2x2. Container is width-capped for the same
            reason as the memory board, otherwise a wide column fits six across. ---- */
    ".bp-choicegrid{text-align:center;margin:1vmin auto;font-size:0;max-width:540px}",
    ".bp-choice{display:inline-block;width:46%;max-width:245px;margin:1%;vertical-align:top;",
    "text-align:center;font-size:1rem}",
    ".bp-choice img{width:auto!important;height:auto!important;max-width:100%;max-height:32vh;",
    "object-fit:contain;display:block;margin:0 auto .4vmin auto;border-radius:6px}",

    /* ---- a single centred shot (the quiz question / the reveal) ---- */
    ".bp-shot{display:block;text-align:center;margin:.6vmin 0}",
    ".bp-shot img{width:auto!important;height:auto!important;max-width:100%;max-height:40vh;",
    "object-fit:contain;display:block;margin:0 auto;border-radius:6px}",

    /* ---- small status strip used by the games ---- */
    ".bp-status{display:flex;flex-wrap:wrap;gap:1.2em;justify-content:center;margin:.4vmin 0}",

    /* ---- High or Low: card on the left, text + buttons beside it. Wraps to stacked on narrow screens. ---- */
    ".bp-hl{display:flex;align-items:flex-start;gap:1.6vmin;flex-wrap:wrap;margin:.6vmin 0}",
    ".bp-hl-card{flex:0 0 auto;width:24%;min-width:110px;max-width:165px}",
    ".bp-hl-card img{width:100%!important;height:auto!important;display:block;border-radius:8px;border:0}",
    ".bp-hl-body{flex:1 1 240px;min-width:200px}",
    ".bp-hl-body .bp-status{justify-content:flex-start}"
  ].join("");

  function inject() {
    try {
      if (document.getElementById(ID)) return;
      var s = document.createElement("style");
      s.id = ID;
      s.type = "text/css";
      s.appendChild(document.createTextNode(CSS));
      (document.head || document.documentElement).appendChild(s);
    } catch (e) {}
  }

  function boot() { inject(); }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
