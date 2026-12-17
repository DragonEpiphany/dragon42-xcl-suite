;/*
  X-Change Life Pets - one injected stylesheet.

  The animal photographs are 540x540 squares rendered through base's "left" format, which
  wraps them in .top_left_pic: 45% of the centre pane, floated. That is the right slot, but
  the wrapper sizes on WIDTH alone and the game ships no global img cap, so a square grows
  as tall as it is wide. On the care screen, which has only a sentence or two of text beside
  it, the picture can end up taller than the text and the options div is pushed underneath
  it. Reported from play on 1.1.0: "the picture is too big and I have to scroll down to
  press the button, and I have to do it three times a day".

  Capping the HEIGHT in viewport units fixes it at every window size rather than at the one
  the author happens to use. width:auto is needed because base writes width="100%" as an
  attribute on the img, and the attribute would otherwise win over max-height.

  Applied only to the square animal art. The tall people shots (the joggers, Vera) are the
  same shape base uses for its own girls and are left alone.
*/
(function () {
  "use strict";
  var ID = "xclp-style";
  if (document.getElementById(ID)) return;
  var css = ".xclp-pic{max-height:30vh;width:auto;height:auto;max-width:100%}";
  try {
    var el = document.createElement("style");
    el.id = ID;
    el.textContent = css;
    (document.head || document.documentElement).appendChild(el);
  } catch (e) {
    /* A mod that cannot inject a stylesheet must not take the rest of the load order with
       it: one uncaught throw here kills every mod's JS that loads after this file. */
    if (window.console && console.warn) console.warn("[xclp] style injection failed", e);
  }
})();
