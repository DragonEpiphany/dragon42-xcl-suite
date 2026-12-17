/* Summer City Farms — one persistent style rule, injected at load.
   WHY THIS EXISTS (1.2.1): base 0.25.5 sizes the (pic:) float wrappers responsively
   (.top_left_pic { width: 45%; float: left; }) and ships no global img max-width. The herd
   portraits pass an explicit width (320px) through the (pic:) options datamap, so on any center
   pane narrower than ~711px the image is wider than its own float wrapper and paints over the
   wrapped text ("portraits clipping over the text"). The media macro's attribute whitelist has no
   way to pass max-width, but it does honor "class" — so the portraits carry .scf-portrait and this
   rule clamps them to their wrapper. On wide panes the 320px width still applies; on narrow panes
   the image shrinks with the wrapper; on older bases whose wrapper shrink-wraps instead, the clamp
   is a no-op. height:auto keeps the aspect when the clamp bites.
   Plain DOM at script load: no Harlowe dependency, so no registration-timing guard is needed. */
(function () {
  try {
    if (document.getElementById("scf-style")) return;
    var s = document.createElement("style");
    s.id = "scf-style";
    s.textContent = ".scf-portrait{max-width:100%;height:auto}";
    document.head.appendChild(s);
  } catch (e) {}
})();
