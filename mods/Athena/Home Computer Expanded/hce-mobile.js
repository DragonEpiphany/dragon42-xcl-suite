;/* Home Computer Expanded: the phone layout (DESIGN.md 4.14).

   One stylesheet, appended after every other HCE sheet, that lets the same chrome, looks and
   pages fit a phone: nothing is redesigned, things wrap, stack, shrink and scroll. The
   breakpoint is 640px (base's own mobile layout starts at 575px; this also catches a phone
   held sideways). Touch-only affordances live behind (pointer:coarse) so a desktop mouse never
   sees them. Games fit themselves with `zoom` from hce-games.js, not from here. */
(function () {
  "use strict";
  try {
    const ROOT = window;
    if (ROOT.HCE_MOBILE) { return; }
    /* The phone rules are written once and emitted twice: under the media query, and again under
       `html.hce-narrow` / `html.hce-short`, classes the frame sets from the ZOOMED size (root zoom
       does not change what a media query measures, so a phone at 130% or a small window at 175%
       would otherwise get the desktop layout in a phone-sized space). */
    const PHONE = `
/* ---- the frame ---- */
#hce-icons{left:8px;right:8px;top:10px;width:auto;height:calc(100% - var(--hce-bottom) - 20px);grid-auto-flow:row;grid-template-rows:none;grid-template-columns:repeat(auto-fill,74px);grid-auto-rows:86px;grid-auto-columns:auto;justify-content:space-between;gap:6px 4px;overflow:auto;overscroll-behavior:contain}
#hce-icons .ico{width:74px;font-size:10.5px;padding:4px 0;gap:4px}
/* the last rows scroll clear of Aphrodite's corner */
#hce-icons{padding-bottom:90px;box-sizing:border-box}
#hce-start{width:min(300px,calc(var(--hce-vw) - 16px))}
#hce-start ul{min-width:0}
#hce-start li{min-width:0}
#hce-start li>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}
#hce-win .tbar{padding:0 8px;font-size:11px;gap:6px}
#hce-win .nav{padding:0 6px;gap:5px}
#hce-win .addr{padding:0 6px;font-size:11.5px}
#hce-urlsug{left:-36px;right:-8px;min-width:0;max-width:none;width:auto;max-height:calc(var(--hce-vh) * 0.5)}
#hce-win .bm{overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding:0 6px}
#hce-win .bm::-webkit-scrollbar{display:none}
#hce-win .bm .fold .dd{position:fixed;left:8px;right:8px;top:var(--hce-top);min-width:0;max-height:calc(var(--hce-vh) * 0.5);overflow:auto}
#hce-portal{padding:22px 12px 20px}
#hce-portal .brand{font-size:32px;letter-spacing:.16em}
#hce-portal .search{margin-bottom:18px}
#hce-portal .tiles{grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
#hce-portal .tile{padding:10px}
#hce-start ul{max-height:calc(var(--hce-vh) - var(--hce-top) - var(--hce-bottom) - 20px)}
#hce-task{gap:4px;padding:0 4px}
#hce-task .sbtn{padding:0 9px;font-size:11px;gap:4px}
#hce-task .tsk{padding:0 7px;font-size:11px;max-width:calc(var(--hce-vw) * 0.4);min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;display:block;line-height:26px}
#hce-task .tray{gap:8px;padding:0 6px;font-size:10.5px;white-space:nowrap;min-width:0;overflow:hidden}
#hce-task .tray .wd{display:none}
#hce-toast{left:12px;right:12px;max-width:none;font-size:12px}
#hce-dlg{width:calc(var(--hce-vw) * 0.96);max-height:calc(var(--hce-vh) - var(--hce-bottom) - 12px)}
#hce-dlg .body{padding:10px 12px}
#hce-dlg .picker{grid-template-columns:repeat(3,1fr)}
#hce-dlg .walls{grid-template-columns:repeat(auto-fill,minmax(96px,1fr))}
#hce-dlg .custom input[type=text]{min-width:0}
#hce-dlg .custom input[type=file]{min-width:0;max-width:100%;width:100%}
#hce-aph{left:12px;right:12px;width:auto;flex-direction:row-reverse;align-items:flex-end;gap:8px}
/* the Start menu rises from the same corner she and her bubble sit in; she steps aside while it is up (Log Off was under her, reported on 1.0.3) */
html.hce-start-open #hce-aph{display:none!important}
#hce-aph .holo{width:58px;height:58px;flex:none}
#hce-aph .bub{max-width:none;flex:1;font-size:11.5px;padding:7px 10px;border-radius:12px 12px 12px 2px}
html.hce-dlg-open #hce-aph{display:none!important}
#hce-boot .word{font-size:40px}
#hce-boot .bar{width:220px}
html.hce-open.hce-side .top_right{width:100%;top:auto;bottom:var(--hce-bottom);height:42%;border-left:0;border-top:1px solid var(--hce-trim)}
html.hce-open.hce-side.hce-view-browser #scrollable-content.center_screen[data-hce-site],html.hce-open.hce-side.hce-view-program #scrollable-content.center_screen[data-hce-app]{padding-right:0!important;padding-bottom:calc(var(--hce-vh) * 0.42)!important}
#hce-page .hce-home{padding:12px 12px 80px}
/* room under every page so the last lines can scroll clear of Aphrodite */
html.hce-open.hce-aph.hce-view-browser #scrollable-content.center_screen,html.hce-open.hce-aph.hce-view-program #scrollable-content.center_screen{padding-bottom:80px!important}
/* media file browser and player */
.hce-fb .side{width:118px}
.hce-fb .side .f{padding:6px 8px;font-size:12px;gap:6px}
.hce-fb .grid{grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}
.hce-fb .it{padding:10px 4px 8px}
.hce-fb .row{grid-template-columns:28px 1fr 70px;padding:7px 6px}
.hce-fb .bar,.hce-fb .foot{padding:0 8px;gap:6px}
.hce-fb.tb{flex-wrap:wrap;gap:8px 10px;padding:8px 10px}
.hce-fb.tb .btns{flex:1 1 auto;min-width:0;flex-wrap:wrap}
.hce-fb.tb .btns>*{white-space:normal}
/* the masthead HCE gives plain legacy pages: wrap, and the fake url may ellipsise */
.hce-site-head{flex-wrap:wrap;gap:4px 12px}
.hce-site-head .url{margin-left:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hce-fb.tb .st{flex-basis:100%}
.hce-player .pt{padding:0 8px;gap:6px}
.hce-player .ctl{gap:6px;padding:4px 8px;flex-wrap:wrap;height:auto;min-height:44px}
.hce-player .ctl input[type=range]{min-width:120px}
/* X-Fans (Athena's): its app bar is a nowrap flex row of about 366px; under zoom the phone is narrower than its own media queries think, so let it wrap here */
.xf2-appbar-inner{flex-wrap:wrap;min-width:0}
/* AphTube */
.hce-yt-appbar{gap:8px 10px;padding:8px 10px;flex-wrap:wrap;height:auto;min-height:0}
.hce-yt-search{max-width:none;flex-basis:100%;margin:0;height:30px;order:9}
.hce-yt-body{flex-direction:column}
.hce-yt-rail{width:auto;flex-direction:row;flex-wrap:wrap;gap:2px 4px;border-right:0;border-bottom:1px solid #1e1e22;padding:6px 8px}
.hce-yt-nav{flex-direction:row;flex-wrap:wrap;gap:2px 4px;margin:0}
.hce-yt-grid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px 8px}
/* ---- the sites on the shared page bones ---- */
.hce-rx-appbar{height:auto;min-height:0;flex-wrap:wrap;padding:8px 12px;gap:6px 10px;position:relative}
.hce-rx-logo{font-size:17px;flex-wrap:wrap;min-width:0}
.hce-rx-logo small{margin-left:0;flex-basis:100%;white-space:normal}
.hce-rx-nav{margin-left:0;flex-basis:100%;flex-wrap:wrap;gap:4px}
.hce-rx tw-link{padding:6px 11px;font-size:12.5px}
html .hce-rx .hce-rx-appbar::after{position:static!important;flex-basis:calc(100% + 24px);order:99;margin:4px -12px -8px;padding:3px 12px!important;width:auto;top:auto;box-sizing:border-box}
.hce-rx-main{padding:12px 12px 20px}
.hce-rx-foot{padding:10px 12px}
.hce-rx-grid,.hce-bb-grid,.hce-sd-grid,.hce-nd-grid,.hce-sc-grid,.hce-mg-grid,.hce-xb-grid,.hce-ss-grid,.hce-bt-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.hce-rx-card{padding:10px;gap:8px}
.hce-rx-h{flex-wrap:wrap;gap:4px 10px}
.hce-rx-stage .hint{max-width:62%;font-size:10px}
.hce-rx-stage .tag{max-width:50%}
.hce-rx-facts{grid-template-columns:1fr}
.hce-xb-decks{grid-template-columns:repeat(2,minmax(0,1fr))}
.hce-xb-row{grid-template-columns:34px minmax(0,1fr) 56px 56px 56px;gap:6px;padding:8px 10px;font-size:12px}
.hce-xb-hero>div,.hce-bb-hero>div,.hce-nd-hero>div,.hce-sc-hero>div,.hce-mg-hero>div,.hce-ss-hero>div{padding:14px 16px}
.hce-ss-hero>div{max-width:none;padding-right:16px}
.hce-ss-hero::after{width:70px;height:46px;right:12px;top:12px;box-shadow:inset 0 0 0 4px #0e0d0a,inset 0 0 0 5px #f3ecdc}
.hce-ss-hero h2{max-width:calc(100% - 70px)}
.hce-xp-hero>div{max-width:none;padding:14px 16px}
.hce-sf-hero>div,.hce-sh-hero>div{max-width:none;padding:14px 16px}
.hce-sf-hero::before{width:100%;opacity:.12}
.hce-xp-hero::after{width:160px;height:160px;right:-60px;top:-60px;opacity:.55}
.hce-xb-hero h2,.hce-bb-hero h2{font-size:22px}
.hce-xb-deckbox.big b{font-size:34px}
.hce-xb-deckstage{padding:16px}
.hce-xp-head{grid-template-columns:1fr;gap:2px}
.hce-xp-steps{grid-template-columns:1fr}
.hce-xp-rank{grid-template-columns:1fr 1fr}
/* every auto-fit grid with a floor over the phone width: one column, never overflow */
.hce-pt-cards,.hce-pt-board,.hce-sf-cols,.hce-sf-facts,.hce-sf-walls,.hce-sh-grid,.hce-sh-facts,.hce-xp-facts,.hce-xc-grid,.hce-kh-grid,.hce-xb-stats,.hce-tr-grid,.hce-tr-sets,.hce-jb-grid{grid-template-columns:minmax(0,1fr)}
.hce-wk-cols,.hce-wk-shelves{grid-template-columns:1fr}
.hce-wk-list{columns:1}
.hce-wk-article,.hce-wk-welcome,.hce-wk-shelf{padding:12px 14px}
.hce-wk-welcome h1{font-size:22px}
.hce-gz-cols{column-count:1}
.hce-gz-splash h1{font-size:28px}
.hce-gz-section{font-size:20px}
.hce-gz-mast{flex-wrap:wrap;gap:2px 12px}
.hce-pt-hero,.hce-pt-panel,.hce-xc-banner,.hce-xc-panel,.hce-kh-hero,.hce-kh-panel,.hce-jb-hero{padding:12px 14px}
.hce-jb-grid{grid-template-columns:1fr}
.hce-jb-hero h2{font-size:19px}
.hce-pt-balance{flex-wrap:wrap;gap:4px 12px}
.hce-pt-balance b{font-size:28px}
.hce-pt-row{flex-wrap:wrap;gap:4px 12px}
.hce-xc-banner h2{font-size:20px}
.hce-kh-hero h2{font-size:22px}
.hce-xc-row{grid-template-columns:32px minmax(0,1fr) 62px 62px 46px;gap:6px;font-size:12px}
/* programs */
.hce-cal-grid{gap:3px;grid-template-columns:repeat(7,minmax(0,1fr))}
.hce-cal-wd{font-size:9.5px;padding:2px 3px;letter-spacing:.06em}
.hce-cal-cell{min-height:46px;padding:3px 4px;font-size:10.5px;gap:2px;border-radius:6px}
.hce-cal-chip{padding:1px 3px;font-size:9.5px}
.hce-cal-row{grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:8px 10px}
.hce-cal-row .when{grid-column:1/-1;order:-1}
.hce-tr-grid,.hce-tr-sets{grid-template-columns:1fr}
.hce-prog-head{gap:8px}
`;
    /* ---- a phone held sideways: wide enough for the desktop layout, too short for its columns ---- */
    const SHORT = `
#hce-icons{padding-bottom:80px;box-sizing:border-box;left:10px;right:10px;top:8px;width:auto;height:calc(100% - var(--hce-bottom) - 16px);grid-auto-flow:row;grid-template-rows:none;grid-template-columns:repeat(auto-fill,82px);grid-auto-rows:88px;grid-auto-columns:auto;gap:4px 8px;overflow:auto;overscroll-behavior:contain}
#hce-aph{bottom:calc(var(--hce-bottom) + 8px)}
#hce-aph .holo{width:44px;height:44px;pointer-events:none}
html.hce-dlg-open #hce-aph{display:none!important}
#hce-aph .bub{font-size:11.5px;padding:7px 10px}
#hce-portal{padding:14px 8% 16px}
#hce-portal .brand{font-size:30px}
#hce-portal .tag{margin-bottom:12px}
#hce-portal .search{margin-bottom:14px}
#hce-start ul{max-height:calc(var(--hce-vh) - var(--hce-bottom) - 24px)}
#hce-boot .word{font-size:44px}
`;
    /* ---- touch: room for a finger, whatever the width ---- */
    const TOUCH = `
#hce-win .nb{width:30px;height:30px}
#hce-win .tbar .wb b{width:22px;height:22px}
#hce-start li{padding:9px 10px}
#hce-win .bm .b{padding:5px 9px}
#hce-task .sbtn,#hce-task .tsk{height:30px}
#hce-urlsug .s{padding:9px 10px}
.hce-rx-nav tw-link,.hce-rx-tabs tw-link{padding:7px 12px}
.hce-fb .side .f{padding:8px 10px}
.hce-player .ctl .pb{width:34px;height:34px}
.hce-cal-cell{min-height:50px}
`;
    /* prefix every selector of a block with a root class (html.x + html.y merge into one html) */
    function scoped(block, cls) {
      block = block.replace(/[/][*][^]*?[*][/]/g, "");
      return block.replace(/(^|\})\s*([^{}@\/][^{]*)\{/g, function (m, pre, sel) {
        const list = sel.split(",").map(function (x) {
          x = x.trim(); if (!x) { return x; }
          if (/^html([.:\[]|$)/.test(x)) { return x.replace(/^html/, "html." + cls); }
          return "html." + cls + " " + x;
        }).join(",");
        return pre + list + "{";
      });
    }
    const CSS = "@media (max-width:640px){" + PHONE + "}\n" + scoped(PHONE, "hce-narrow") + "\n" +
      "@media (max-height:520px){" + SHORT + "}\n" + scoped(SHORT, "hce-short") + "\n" +
      "@media (pointer:coarse){" + TOUCH + "}\n";
    function inject() {
      let s = document.getElementById("hce-mobile-style");
      if (!s) { s = document.createElement("style"); s.id = "hce-mobile-style"; s.textContent = CSS; }
      /* every other HCE sheet is appended when its file loads or the desktop mounts; this one
         must sit after all of them, so it re-appends itself to the end of <head> when it is not */
      if (document.head.lastElementChild !== s) { document.head.appendChild(s); }
    }
    inject();
    document.addEventListener("xlowe:render", inject);
    ROOT.HCE_MOBILE = Object.freeze({ css: CSS, reinject: function () { const s = document.getElementById("hce-mobile-style"); if (s) { s.remove(); } inject(); } });
  } catch (e) { try { console.error("HCE mobile failed", e); } catch (e2) {} }
})();
