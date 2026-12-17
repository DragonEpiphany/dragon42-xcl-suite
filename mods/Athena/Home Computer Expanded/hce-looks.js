;/* Home Computer Expanded: app looks (DESIGN.md 4.10).

   The chrome (title bars, taskbar, Start menu) is the frame's. This file dresses what sits INSIDE it:
   every site on the pharmacy's page bones (`.hce-rx`), the base sites the frame skins
   (`#scrollable-content[data-hce-site]`) and the programs (`#scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq])`).
   Three looks per chrome style, chosen in Display Properties, keyed by a class on <html>:

     Retro bars         hce-look-r98  1998 web        hce-look-rc  corporate intranet   hce-look-rg  GeoCities
     Holographic glass  hce-look-hg   terminal / CRT  hce-look-ho  Outrun / 80s chrome  hce-look-ha  Y2K Aero

   Every rule starts with html.hce-look-<key>, which outranks the per-site skins in hce-shops.js and
   hce-sites.js by the html type selector, so a look wins without !important except where the frame's
   own generic site rules already use it. System fonts only: the game runs offline. */
(function () {
  "use strict";
  try {
    const ROOT = window;
    const STAGES = ".hce-rx-stage,.hce-sd-stage,.hce-nd-stage,.hce-sc-stage,.hce-mg-stage,.hce-ss-stage,.hce-bb-stage";
    const HEROES = ".hce-xb-hero,.hce-nd-hero,.hce-sc-hero,.hce-mg-hero,.hce-xp-hero,.hce-sf-hero,.hce-sh-hero,.hce-ss-hero,.hce-jb-hero";
    const PHOTOS = ".hce-xb-thumb,.hce-bt-photo,.hce-nd-photo,.hce-sh-photo,.hce-ss-cover,.hce-mg-cover,.hce-sc-bottle,.hce-sd-thumb,.hce-rx-box,.hce-bt-fitting";
    const SITE_LINK = "#scrollable-content[data-hce-site] tw-hook[name=screen] tw-link:not(.bp-hotspot tw-link):not(#xf2-app tw-link):not(.xcl-prog-btn tw-link):not(.hce-yt tw-link):not(.hce-rx tw-link)";
    const SITE_INPUT = "#scrollable-content[data-hce-site] tw-hook[name=screen] tw-interaction input:not([type=checkbox]):not([type=radio]):not(#xf2-app input):not(.hce-yt input):not(.hce-rx input)";
    function stagesIn(prefix) { return STAGES.split(",").map(function (s) { return prefix + " " + s; }).join(","); }
    function heroesIn(prefix, suffix) { return HEROES.split(",").map(function (s) { return prefix + " " + s + (suffix || ""); }).join(","); }
    function photosIn(prefix) { return PHOTOS.split(",").map(function (s) { return prefix + " " + s; }).join(","); }

    /* =================================================================== RETRO BARS: 1998 web */
    const R = "html.hce-look-r98";
    const CSS_R98 = `
${R} .hce-rx{background:#c0c0c0;color:#000;font-family:Verdana,Tahoma,"MS Sans Serif",Arial,sans-serif;font-size:12px;padding:8px;box-sizing:border-box}
${R} .hce-rx .hce-rx-appbar{height:auto;min-height:0;padding:10px 14px;background:#fff;border:2px inset #fff;border-bottom:3px double #808080;flex-wrap:wrap;gap:12px;position:relative}
${R} .hce-rx .hce-rx-appbar::after{content:"*** WELCOME *** FREE X-PRESS DELIVERY ON ORDERS OVER $300 *** NEW STOCK EVERY WEEK *** TELL A FRIEND *** BEST VIEWED AT 800x600 IN NETSCAPE 4 ***";position:absolute;left:0;right:0;top:100%;background:#000;color:#0f0;font:12px "Courier New",monospace;padding:3px 8px;white-space:nowrap;overflow:hidden;box-sizing:border-box;letter-spacing:.04em}
${R} .hce-rx .hce-rx-appbar{margin-bottom:22px}
${R} .hce-rx .hce-rx-logo{font:bold 28px Impact,"Arial Black",sans-serif;color:#ff1493;letter-spacing:.02em;text-shadow:2px 2px 0 #000;flex-wrap:wrap}
${R} .hce-rx .hce-rx-logo i{display:none}
${R} .hce-rx .hce-rx-logo img{height:40px!important;margin:0!important;filter:none}
${R} .hce-rx .hce-rx-logo small{display:block;width:100%;font:italic 12px "Times New Roman",serif;color:#000080;text-shadow:none;letter-spacing:0;text-transform:none;margin:0}
${R} .hce-rx .hce-rx-nav{gap:6px;flex-wrap:wrap}
${R} .hce-rx .hce-rx-nav tw-link,${R} .hce-rx .hce-rx-nav .hce-rx-tab-on{background:#c0c0c0;color:#000;border:2px outset #fff;border-radius:0;padding:4px 10px;font:11px Verdana,sans-serif;text-shadow:none;box-shadow:none}
${R} .hce-rx .hce-rx-nav tw-link:hover{background:#dcdcdc;color:#000;border-color:#fff}
${R} .hce-rx .hce-rx-nav .hce-rx-tab-on{border-style:inset;background:#dcdcdc}
${R} .hce-rx .hce-rx-main{background:#fff url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8'><rect width='8' height='8' fill='%23ffffff'/><rect width='1' height='1' fill='%23e8e8f4'/></svg>");border:2px inset #fff;border-top:0;padding:12px 16px 20px}
${R} .hce-rx .hce-rx-foot{background:#fff;border:2px inset #fff;border-top:3px double #808080;color:#444;font-size:10px;padding:8px 14px}
${R} .hce-rx .hce-rx-foot::after{content:"  ·  You are visitor 004217  ·  Best viewed 800x600 in Netscape 4  ·  © 1998";font-family:"Courier New",monospace;color:#080}
${R} .hce-rx tw-link{background:#c0c0c0;color:#000;border:2px outset #fff;border-radius:0;padding:5px 12px;font:bold 11px Verdana,sans-serif;text-shadow:none;box-shadow:none}
${R} .hce-rx tw-link:hover{background:#dcdcdc;color:#000}
${R} .hce-rx .hce-rx-h{font:bold 20px "Times New Roman",serif;color:#000080;margin:12px 0 4px;padding-bottom:6px;border-bottom:4px solid;border-image:linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f) 1;text-shadow:none}
${R} .hce-rx .hce-rx-h small{font:12px Verdana,sans-serif;color:#444}
${R} .hce-rx .hce-rx-eyebrow{font:bold 10px Verdana,sans-serif;color:#000080;letter-spacing:.06em}
${R} .hce-rx .hce-rx-muted{color:#555}
${heroesIn(R + " .hce-rx")}{background:#000;border:2px inset #fff;border-radius:0;min-height:0;box-shadow:none}
${heroesIn(R + " .hce-rx", "::before")},${heroesIn(R + " .hce-rx", "::after")}{display:none}
${R} .hce-rx [class$="-hero"]>div{background:#000!important;padding:6px 10px!important;max-width:100%!important}
${R} .hce-rx [class$="-hero"] h2{font:bold 13px "Courier New",monospace!important;color:#0f0!important;text-shadow:none!important;text-transform:uppercase;margin:0!important;letter-spacing:.04em;white-space:nowrap;overflow:hidden;max-width:100%!important}
${R} .hce-rx [class$="-hero"] h2::before{content:"*** "}${R} .hce-rx [class$="-hero"] h2::after{content:" ***"}
${R} .hce-rx [class$="-hero"] p{font:11px "Courier New",monospace!important;color:#0f0!important;margin:2px 0 0!important;max-width:100%!important}
${R} .hce-rx [class$="-hero"] .hce-rx-eyebrow{color:#ff0!important;font-family:"Courier New",monospace!important}
${R} .hce-rx .hce-rx-tabs{gap:6px;margin:10px 0 12px;padding:8px;background:#c0c0c0;border:2px groove #fff}
${R} .hce-rx .hce-rx-tabs tw-link,${R} .hce-rx .hce-rx-tabs .hce-rx-tab-on{background:#c0c0c0;color:#000;border:2px outset #fff;border-radius:0;font:11px Verdana,sans-serif;padding:4px 10px;box-shadow:none;text-shadow:none}
${R} .hce-rx .hce-rx-tabs tw-link::before{content:"▸ "}
${R} .hce-rx .hce-rx-tabs .hce-rx-tab-on{border-style:inset;background:#dcdcdc;font-weight:bold}
${R} .hce-rx .hce-rx-tabs .hce-rx-tab-on::before{content:"▾ "}
${R} .hce-rx .hce-rx-grid{gap:10px}
${R} .hce-rx .hce-rx-card{background:#fff;border:1px solid #808080;border-radius:0;padding:8px;box-shadow:3px 3px 0 #808080}
${photosIn(R + " .hce-rx")}{border:2px inset #fff!important;border-radius:0!important;box-shadow:none!important}
${R} .hce-rx .hce-rx-meta>b{font:bold 12px Verdana,sans-serif;color:#000080}
${R} .hce-rx .hce-rx-meta>b sup{color:#444}
${R} .hce-rx .hce-rx-meta em{font:bold 12px Arial,sans-serif;color:#d00}
${R} .hce-rx .hce-rx-meta em s{color:#666;font-weight:normal}
${R} .hce-rx .hce-rx-product{gap:16px}
${stagesIn(R + " .hce-rx")}{border:2px inset #fff;border-radius:0;background:#000;box-shadow:none}
${R} .hce-rx [class*="-stage"] .hint{color:#0f0;font:11px "Courier New",monospace;letter-spacing:0;text-transform:none}
${R} .hce-rx [class*="-stage"] .hint::before{content:"▶ 3D VIEW · "}
${R} .hce-rx [class*="-stage"] .hint::after{content:" · QuickTime VR"}
${R} .hce-rx [class*="-stage"] .tag{background:#000;color:#0f0;border:1px solid #0f0;border-radius:0;font-family:"Courier New",monospace}
${R} .hce-rx [class*="-stage"] .open{background:#c0c0c0;color:#000;border:2px outset #fff;border-radius:0;font:bold 11px Verdana,sans-serif;box-shadow:none}
${R} .hce-rx .hce-rx-leaflet{background:#fff;border:1px solid #808080;border-radius:0;padding:12px 14px;gap:10px;box-shadow:3px 3px 0 #808080;backdrop-filter:none}
${R} .hce-rx .hce-rx-leaflet h1{font:bold 22px "Times New Roman",serif;color:#000080;background:none;-webkit-text-fill-color:initial;text-shadow:none}
${R} .hce-rx .hce-rx-leaflet h1 sup{color:#444;font:12px Verdana,sans-serif}
${R} .hce-rx .hce-rx-leaflet h2{font:bold 11px Verdana,sans-serif;color:#000080;letter-spacing:.06em}
${R} .hce-rx .hce-rx-price{border:1px solid #808080;background:#e0e0e0;padding:6px 10px}
${R} .hce-rx .hce-rx-price b{font:bold 22px Arial,sans-serif;color:#d00}
${R} .hce-rx .hce-rx-price s{color:#666;font-family:Arial,sans-serif}
${R} .hce-rx .hce-rx-price span{color:#080;font:bold 11px Verdana,sans-serif}
${R} .hce-rx .hce-rx-facts{gap:0;border:1px solid #808080;grid-template-columns:1fr}
${R} .hce-rx .hce-rx-fact{flex-direction:row;gap:0;padding:0;border:0;border-bottom:1px solid #808080;border-radius:0;background:#fff;align-items:stretch}
${R} .hce-rx .hce-rx-fact:last-child{border-bottom:0}
${R} .hce-rx .hce-rx-fact span{flex:0 0 130px;background:#e0e0e0;padding:5px 8px;font:bold 11px Verdana,sans-serif;color:#000;letter-spacing:0;text-transform:none;border-right:1px solid #808080}
${R} .hce-rx .hce-rx-fact b{padding:5px 8px;font:12px Verdana,sans-serif;color:#000}
${R} .hce-rx .hce-rx-desc{font:13px "Times New Roman",serif;color:#000}
${R} .hce-rx .hce-nd-say,${R} .hce-rx .hce-ss-blurb{background:#ffffcc;border:1px solid #cc9;border-left-width:1px;border-radius:0;color:#000;font:italic 12px "Times New Roman",serif}
${R} .hce-rx .hce-nd-say b,${R} .hce-rx .hce-ss-blurb b{color:#000080;font:bold 10px Verdana,sans-serif}
${R} .hce-rx .hce-rx-effects li{background:#f4f4f4;border:1px solid #ccc;border-radius:0;font:12px Verdana,sans-serif}
${R} .hce-rx .hce-rx-effects li span{border-radius:0;border:1px solid #808080;background:#fff;font-family:"Courier New",monospace}
${R} .hce-rx .hce-rx-buy select,${R} .hce-rx .hce-rx-buy tw-dropdown select{font:11px Verdana,sans-serif;border:2px inset #fff;border-radius:0;background:#fff;color:#000}
${R} .hce-rx .hce-rx-buy tw-link{background:#c0c0c0;color:#000}
${R} .hce-rx .hce-rx-added{color:#080;font-weight:bold}
${R} .hce-rx .hce-rx-actions tw-link,${R} .hce-rx .hce-rx-actions tw-link:first-child{background:#c0c0c0;color:#000;border:2px outset #fff}
${R} .hce-rx .hce-rx-table{border:1px solid #808080;border-radius:0;background:#fff;font:12px Verdana,sans-serif}
${R} .hce-rx .hce-rx-table td{border-bottom:1px solid #ccc;color:#000}
${R} .hce-rx .hce-rx-table tr.sum td{color:#444}
${R} .hce-rx .hce-rx-table tr.total td{color:#d00}
${R} .hce-rx .hce-rx-table tw-link{background:#c0c0c0;color:#000;border:2px outset #fff;font-size:10px;padding:2px 8px}
${R} .hce-rx .hce-rx-order{background:#fff;border:1px solid #808080;border-radius:0;color:#000;box-shadow:3px 3px 0 #808080}
${R} .hce-rx .hce-rx-order .id{font-family:"Courier New",monospace;color:#000080}
${R} .hce-rx .hce-rx-order .when,${R} .hce-rx .hce-rx-order .lines{color:#000}
${R} .hce-rx .hce-rx-order .status{border-radius:0;background:#ffffcc;color:#806000;border:1px solid #cc9;font:bold 10px Verdana,sans-serif}
${R} .hce-rx .hce-rx-order .status.delivered{background:#e0ffe0;color:#080;border-color:#8c8}
${R} .hce-rx .hce-rx-banner{background:#ffffcc;border:1px solid #cc9;border-radius:0;color:#000;font:11px Verdana,sans-serif}
${R} .hce-rx .hce-ss-tracks li{background:#f4f4f4;border:1px solid #ccc;border-radius:0;color:#000}
${R} .hce-rx .hce-ss-tracks li::before{font-family:"Courier New",monospace;color:#444}
${R} .hce-rx .hce-ss-preview{border:2px outset #fff;border-radius:0;background:#c0c0c0;color:#000;font:bold 10px Verdana,sans-serif}
${R} .hce-rx .hce-xp-parcel,${R} .hce-rx .hce-xp-rank,${R} .hce-rx .hce-sf-card,${R} .hce-rx .hce-sf-wall,${R} .hce-rx .hce-sh-blurb{background:#fff;border:1px solid #808080;border-radius:0;color:#000}
${R} .hce-rx .hce-xp-steps li{background:#f4f4f4;border:1px solid #ccc;border-radius:0}
${R} .hce-rx .hce-xp-steps li.now{background:#ffffcc;border-color:#cc9}
${R} .hce-rx .hce-sf-card b,${R} .hce-rx .hce-sh-card .hce-rx-meta>b{color:#000080}
${R} .hce-rx .hce-sf-card p,${R} .hce-rx .hce-sh-care,${R} .hce-rx .hce-xp-head .lines{color:#000}
${R} .hce-rx .hce-sf-wall button{border:2px outset #fff;border-radius:0;background:#c0c0c0;color:#000;font:bold 10px Verdana,sans-serif}
${R} .hce-rx .hce-sh-bond i{background:#e0e0e0;border:1px inset #fff;border-radius:0}${R} .hce-rx .hce-sh-bond i b{background:#000080;border-radius:0}
/* base sites and programs: a white 1998 page with blue links and bevel buttons; programs go grey */
${R} #scrollable-content[data-hce-site][data-hce-site-plain] .xcl-scroll-content{background:#c0c0c0!important;color:#000}
${R} #scrollable-content[data-hce-site][data-hce-site-plain] tw-hook[name=screen]{background:#fff;border:2px inset #fff;color:#000;font-family:Verdana,Tahoma,Arial,sans-serif;font-size:13px;text-shadow:none}
${R} .hce-site-head{font-family:Verdana,sans-serif;color:#000;border-bottom:3px double #808080;padding:10px 0 8px}
${R} .hce-site-head .brand{font:bold 26px Impact,"Arial Black",sans-serif;color:#ff1493;text-shadow:2px 2px 0 #000}
${R} .hce-site-head .brand i{filter:none}
${R} .hce-site-head .tag{color:#000080;font:italic 12px "Times New Roman",serif}
${R} .hce-site-head .url{color:#444;font-family:"Courier New",monospace}
${R} ${SITE_LINK}{background:#c0c0c0!important;border:2px outset #fff!important;color:#000!important;border-radius:0!important;padding:.35em .9em!important;font-family:Verdana,sans-serif!important;font-size:11px!important;font-weight:bold}
${R} ${SITE_LINK}:hover{background:#dcdcdc!important;border-color:#fff!important}
${R} ${SITE_INPUT}{background:#fff!important;border:2px inset #fff!important;color:#000!important;border-radius:0!important;font-family:Verdana,sans-serif!important}
${R} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .xcl-scroll-content{background:#c0c0c0!important;color:#000}
${R} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) tw-hook[name=screen]{color:#000;font-family:Tahoma,Verdana,"MS Sans Serif",sans-serif;font-size:12px;text-shadow:none}
${R} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) tw-link,${R} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-btn,${R} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .opt{background:#c0c0c0!important;border:2px outset #fff!important;color:#000!important;border-radius:0!important;box-shadow:none!important;text-shadow:none!important;font-family:Tahoma,Verdana,sans-serif!important}
${R} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-home,${R} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-nano,${R} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .code-window-no-overflow{background:#c0c0c0!important;color:#000!important;border:2px outset #fff!important;border-radius:0!important}
`;

    /* =================================================================== RETRO BARS: corporate intranet */
    const C = "html.hce-look-rc";
    const CSS_RC = `
${C} .hce-rx{background:#c0c0c0;color:#000;font:11px Arial,Helvetica,sans-serif;padding:8px;box-sizing:border-box}
${C} .hce-rx .hce-rx-appbar{height:auto;min-height:0;padding:8px 12px;background:#003366;border:2px inset #fff;border-bottom:0;color:#fff;gap:14px;flex-wrap:wrap}
${C} .hce-rx .hce-rx-logo{font:bold 16px Arial,sans-serif;color:#fff;flex-wrap:wrap;letter-spacing:0}
${C} .hce-rx .hce-rx-logo i{display:none}
${C} .hce-rx .hce-rx-logo img{height:26px!important;margin:0!important;filter:grayscale(1) brightness(2)}
${C} .hce-rx .hce-rx-logo small{display:block;width:100%;font:10px Arial,sans-serif;color:#bcd;text-transform:none;letter-spacing:0;margin:0}
${C} .hce-rx .hce-rx-logo small::before{content:"Online Ordering System v2.1 · "}
${C} .hce-rx .hce-rx-nav{gap:4px}
${C} .hce-rx .hce-rx-nav tw-link,${C} .hce-rx .hce-rx-nav .hce-rx-tab-on{background:transparent;color:#bcd;border:1px solid transparent;border-radius:0;padding:3px 8px;font:10px Arial,sans-serif;text-decoration:underline;text-shadow:none;box-shadow:none}
${C} .hce-rx .hce-rx-nav tw-link:hover{background:#0a4a80;color:#fff}
${C} .hce-rx .hce-rx-nav .hce-rx-tab-on{color:#fff;font-weight:bold;text-decoration:none;border-color:#bcd}
${C} .hce-rx .hce-rx-main{background:#fff;border:2px inset #fff;border-top:0;border-bottom:0;padding:10px 14px 16px}
${C} .hce-rx .hce-rx-foot{background:#c0c0c0;border:2px inset #fff;border-top:1px solid #808080;color:#000;font:10px Arial,sans-serif;padding:3px 4px}
${C} .hce-rx .hce-rx-foot::before{content:"Document: Done";display:inline-block;border:1px inset #fff;padding:1px 6px;margin-right:6px}
${C} .hce-rx .hce-rx-foot::after{content:"🔒 SSL 128-bit · Internal use only";display:inline-block;border:1px inset #fff;padding:1px 6px;margin-left:6px}
${C} .hce-rx tw-link{background:#c0c0c0;color:#000;border:2px outset #fff;border-radius:0;padding:3px 12px;font:11px Arial,sans-serif;text-shadow:none;box-shadow:none}
${C} .hce-rx tw-link:hover{background:#dcdcdc;color:#000}
${C} .hce-rx .hce-rx-h{font:bold 14px Arial,sans-serif;color:#003366;margin:10px 0 6px;padding-bottom:3px;border-bottom:2px solid #003366;text-shadow:none}
${C} .hce-rx .hce-rx-h small{font:10px Arial,sans-serif;color:#666}
${C} .hce-rx .hce-rx-eyebrow{font:10px Arial,sans-serif;color:#666;letter-spacing:0;text-transform:none}
${C} .hce-rx .hce-rx-eyebrow::before{content:"Catalogue > "}
${C} .hce-rx .hce-rx-muted{color:#666}
${heroesIn(C + " .hce-rx")}{background:#ffffcc;border:1px solid #cc9;border-radius:0;min-height:0;box-shadow:none;margin:0 0 10px}
${heroesIn(C + " .hce-rx", "::before")},${heroesIn(C + " .hce-rx", "::after")}{display:none}
${C} .hce-rx [class$="-hero"]>div{background:none!important;padding:6px 8px!important;max-width:100%!important}
${C} .hce-rx [class$="-hero"] h2{font:bold 11px Arial,sans-serif!important;color:#000!important;text-shadow:none!important;text-transform:none;margin:0 0 2px!important;letter-spacing:0;max-width:100%!important}
${C} .hce-rx [class$="-hero"] h2::before{content:"Notice: "}
${C} .hce-rx [class$="-hero"] p{font:10px Arial,sans-serif!important;color:#333!important;margin:0!important;max-width:100%!important}
${C} .hce-rx [class$="-hero"] .hce-rx-eyebrow{display:none}
${C} .hce-rx .hce-rx-tabs{gap:0;margin:8px 0 12px;background:#e8e8e8;border:1px solid #999;padding:3px 6px}
${C} .hce-rx .hce-rx-tabs tw-link,${C} .hce-rx .hce-rx-tabs .hce-rx-tab-on{background:transparent;color:#003366;border:0;border-radius:0;font:10px Arial,sans-serif;padding:3px 10px 3px 22px;box-shadow:none;text-shadow:none;position:relative;text-decoration:underline}
${C} .hce-rx .hce-rx-tabs tw-link::before,${C} .hce-rx .hce-rx-tabs .hce-rx-tab-on::before{content:"";position:absolute;left:6px;top:50%;width:12px;height:10px;margin-top:-5px;background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='10'><path d='M0 1h4l1 1h6v7H0z' fill='%23f0c040' stroke='%23806000'/></svg>") no-repeat}
${C} .hce-rx .hce-rx-tabs .hce-rx-tab-on{font-weight:bold;text-decoration:none;background:#dde6f0}
${C} .hce-rx .hce-rx-grid{gap:8px}
${C} .hce-rx .hce-rx-card{background:#fafafa;border:1px solid #999;border-radius:0;padding:8px;box-shadow:none}
${photosIn(C + " .hce-rx")}{border:1px solid #999!important;border-radius:0!important;box-shadow:none!important}
${C} .hce-rx .hce-rx-meta>b{font:bold 11px Arial,sans-serif;color:#003366}
${C} .hce-rx .hce-rx-meta>b sup{color:#666}
${C} .hce-rx .hce-rx-meta em{font:11px Arial,sans-serif;color:#000}
${C} .hce-rx .hce-rx-product{gap:14px}
${stagesIn(C + " .hce-rx")}{border:1px solid #999;border-radius:0;background:#000;box-shadow:none}
${C} .hce-rx [class*="-stage"] .hint{color:#9cf;font:10px Arial,sans-serif;letter-spacing:0;text-transform:none}
${C} .hce-rx [class*="-stage"] .hint::before{content:"Interactive 3D viewer. "}
${C} .hce-rx [class*="-stage"] .tag{background:#fff;color:#000;border:1px solid #999;border-radius:0;font:10px Arial,sans-serif}
${C} .hce-rx [class*="-stage"] .open{background:#c0c0c0;color:#000;border:2px outset #fff;border-radius:0;font:11px Arial,sans-serif;box-shadow:none}
${C} .hce-rx .hce-rx-leaflet{background:#fafafa;border:1px solid #999;border-radius:0;padding:10px 12px;gap:8px;box-shadow:none;backdrop-filter:none}
${C} .hce-rx .hce-rx-leaflet h1{font:bold 14px Arial,sans-serif;color:#003366;background:none;-webkit-text-fill-color:initial;text-shadow:none;border-bottom:2px solid #003366;padding-bottom:3px}
${C} .hce-rx .hce-rx-leaflet h1::before{content:"Product Detail: "}
${C} .hce-rx .hce-rx-leaflet h1 sup{color:#666;font:10px Arial,sans-serif}
${C} .hce-rx .hce-rx-leaflet h2{font:bold 11px Arial,sans-serif;color:#003366;letter-spacing:0;text-transform:none}
${C} .hce-rx .hce-rx-price{border:1px solid #ccc;background:#eef2f7;padding:4px 8px}
${C} .hce-rx .hce-rx-price b{font:bold 14px Arial,sans-serif;color:#000}
${C} .hce-rx .hce-rx-price b::before{content:"Online price: "}
${C} .hce-rx .hce-rx-price s{color:#666;font:11px Arial,sans-serif}
${C} .hce-rx .hce-rx-price span{color:#080;font:10px Arial,sans-serif}
${C} .hce-rx .hce-rx-facts{gap:0;border:1px solid #ccc;grid-template-columns:1fr}
${C} .hce-rx .hce-rx-facts::before{content:"Specification";display:block;background:#003366;color:#fff;font:bold 11px Arial,sans-serif;padding:3px 6px}
${C} .hce-rx .hce-rx-fact{flex-direction:row;gap:0;padding:0;border:0;border-bottom:1px solid #ccc;border-radius:0;background:#fff;align-items:stretch}
${C} .hce-rx .hce-rx-fact:nth-child(odd){background:#eef2f7}
${C} .hce-rx .hce-rx-fact:last-child{border-bottom:0}
${C} .hce-rx .hce-rx-fact span{flex:0 0 30%;padding:3px 6px;font:11px Arial,sans-serif;color:#000;letter-spacing:0;text-transform:none;border-right:1px solid #ccc}
${C} .hce-rx .hce-rx-fact b{padding:3px 6px;font:11px Arial,sans-serif;color:#000}
${C} .hce-rx .hce-rx-desc{font:11px Arial,sans-serif;color:#000}
${C} .hce-rx .hce-nd-say,${C} .hce-rx .hce-ss-blurb{background:#fff;border:1px solid #999;border-left-width:1px;border-radius:0;color:#000;font:11px Arial,sans-serif;font-style:normal}
${C} .hce-rx .hce-nd-say b,${C} .hce-rx .hce-ss-blurb b{color:#003366;font:bold 10px Arial,sans-serif;text-transform:none;letter-spacing:0}
${C} .hce-rx .hce-rx-effects li{background:#eef2f7;border:1px solid #ccc;border-radius:0;font:11px Arial,sans-serif}
${C} .hce-rx .hce-rx-effects li span{border-radius:0;border:1px solid #999;background:#fff}
${C} .hce-rx .hce-rx-buy{border:1px solid #999;background:#fafafa;padding:8px 10px;position:relative}
${C} .hce-rx .hce-rx-buy::before{content:"Order Entry";position:absolute;left:8px;top:-7px;background:#fafafa;padding:0 4px;font:bold 10px Arial,sans-serif;color:#003366}
${C} .hce-rx .hce-rx-buy select,${C} .hce-rx .hce-rx-buy tw-dropdown select{font:11px Arial,sans-serif;border:2px inset #fff;border-radius:0;background:#fff;color:#000}
${C} .hce-rx .hce-rx-buy tw-link{background:#c0c0c0;color:#000;font-weight:bold}
${C} .hce-rx .hce-rx-added{color:#080;font-weight:bold}
${C} .hce-rx .hce-rx-actions tw-link,${C} .hce-rx .hce-rx-actions tw-link:first-child{background:#c0c0c0;color:#000;border:2px outset #fff}
${C} .hce-rx .hce-rx-table{border:1px solid #999;border-radius:0;background:#fff;font:11px Arial,sans-serif}
${C} .hce-rx .hce-rx-table td{border-bottom:1px solid #ccc;color:#000;padding:4px 8px}
${C} .hce-rx .hce-rx-table tr:nth-child(even) td{background:#eef2f7}
${C} .hce-rx .hce-rx-table tr.sum td{color:#333}
${C} .hce-rx .hce-rx-table tr.total td{color:#000;background:#dde6f0}
${C} .hce-rx .hce-rx-table tw-link{background:#c0c0c0;color:#000;border:2px outset #fff;font-size:10px;padding:1px 8px}
${C} .hce-rx .hce-rx-order{background:#fff;border:1px solid #999;border-radius:0;color:#000;box-shadow:none}
${C} .hce-rx .hce-rx-order .id{font-family:"Courier New",monospace;color:#003366}
${C} .hce-rx .hce-rx-order .when,${C} .hce-rx .hce-rx-order .lines{color:#000}
${C} .hce-rx .hce-rx-order .status{border-radius:0;background:#ffffcc;color:#806000;border:1px solid #cc9;font:bold 10px Arial,sans-serif;text-transform:none;letter-spacing:0}
${C} .hce-rx .hce-rx-order .status.delivered{background:#e0ffe0;color:#080;border-color:#8c8}
${C} .hce-rx .hce-rx-banner{background:#ffffcc;border:1px solid #cc9;border-radius:0;color:#000;font:10px Arial,sans-serif}
${C} .hce-rx .hce-rx-banner::before{content:"Notice: ";font-weight:bold}
${C} .hce-rx .hce-ss-tracks li{background:#eef2f7;border:1px solid #ccc;border-radius:0;color:#000}
${C} .hce-rx .hce-ss-tracks li::before{font-family:"Courier New",monospace;color:#666}
${C} .hce-rx .hce-ss-preview{border:2px outset #fff;border-radius:0;background:#c0c0c0;color:#000;font:10px Arial,sans-serif}
${C} .hce-rx .hce-xp-parcel,${C} .hce-rx .hce-xp-rank,${C} .hce-rx .hce-sf-card,${C} .hce-rx .hce-sf-wall,${C} .hce-rx .hce-sh-blurb{background:#fff;border:1px solid #999;border-radius:0;color:#000}
${C} .hce-rx .hce-xp-steps li{background:#eef2f7;border:1px solid #ccc;border-radius:0}
${C} .hce-rx .hce-xp-steps li.now{background:#ffffcc;border-color:#cc9}
${C} .hce-rx .hce-sf-card b,${C} .hce-rx .hce-sh-card .hce-rx-meta>b{color:#003366}
${C} .hce-rx .hce-sf-card p,${C} .hce-rx .hce-sh-care,${C} .hce-rx .hce-xp-head .lines{color:#000;font-family:Arial,sans-serif}
${C} .hce-rx .hce-sf-wall button{border:2px outset #fff;border-radius:0;background:#c0c0c0;color:#000;font:10px Arial,sans-serif}
${C} .hce-rx .hce-sh-bond i{background:#e0e0e0;border:1px inset #fff;border-radius:0}${C} .hce-rx .hce-sh-bond i b{background:#003366;border-radius:0}
${C} #scrollable-content[data-hce-site][data-hce-site-plain] .xcl-scroll-content{background:#c0c0c0!important;color:#000}
${C} #scrollable-content[data-hce-site][data-hce-site-plain] tw-hook[name=screen]{background:#fff;border:2px inset #fff;color:#000;font:12px Arial,Helvetica,sans-serif;text-shadow:none}
${C} .hce-site-head{font-family:Arial,sans-serif;color:#fff;background:#003366;border:0;padding:8px 12px;margin:0 -18px 12px}
${C} .hce-site-head .brand{font:bold 16px Arial,sans-serif;color:#fff;text-shadow:none}
${C} .hce-site-head .brand i{filter:grayscale(1) brightness(2);font-size:18px}
${C} .hce-site-head .tag{color:#bcd;font:10px Arial,sans-serif}
${C} .hce-site-head .url{color:#bcd;font:10px "Courier New",monospace}
${C} ${SITE_LINK}{background:#c0c0c0!important;border:2px outset #fff!important;color:#000!important;border-radius:0!important;padding:.3em .9em!important;font-family:Arial,sans-serif!important;font-size:11px!important;font-weight:normal}
${C} ${SITE_LINK}:hover{background:#dcdcdc!important;border-color:#fff!important}
${C} ${SITE_INPUT}{background:#fff!important;border:2px inset #fff!important;color:#000!important;border-radius:0!important;font-family:Arial,sans-serif!important}
${C} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .xcl-scroll-content{background:#c0c0c0!important;color:#000}
${C} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) tw-hook[name=screen]{color:#000;font:11px Arial,"MS Sans Serif",sans-serif;text-shadow:none}
${C} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) tw-link,${C} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-btn,${C} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .opt{background:#c0c0c0!important;border:2px outset #fff!important;color:#000!important;border-radius:0!important;box-shadow:none!important;text-shadow:none!important;font-family:Arial,sans-serif!important}
${C} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-home,${C} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-nano,${C} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .code-window-no-overflow{background:#c0c0c0!important;color:#000!important;border:2px outset #fff!important;border-radius:0!important}
`;

    /* =================================================================== RETRO BARS: GeoCities */
    const G = "html.hce-look-rg";
    const STARS = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><rect width='120' height='120' fill='%23000010'/><circle cx='10' cy='20' r='1' fill='%23fff'/><circle cx='60' cy='70' r='1.5' fill='%23fff'/><circle cx='100' cy='30' r='1' fill='%23ccf'/><circle cx='40' cy='100' r='1' fill='%23fff'/><circle cx='85' cy='95' r='.8' fill='%23fff'/><circle cx='25' cy='60' r='.8' fill='%23ffc'/></svg>")`;
    const RAINBOW = "linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)";
    const CSS_RG = `
@keyframes hce-blink{50%{opacity:0}}
@keyframes hce-spin{to{transform:rotate(360deg)}}
${G} .hce-rx{background:#000010 ${STARS};color:#fff;font-family:"Comic Sans MS","Comic Neue",cursive;font-size:13px;text-align:center}
${G} .hce-rx .hce-rx-appbar{height:auto;min-height:0;padding:14px 16px 6px;background:transparent;border:0;flex-direction:column;gap:6px;justify-content:center}
${G} .hce-rx .hce-rx-logo{font:bold 38px "Comic Sans MS",cursive;background:${RAINBOW};-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(2px 2px 0 #fff);flex-direction:column;gap:0;letter-spacing:0}
${G} .hce-rx .hce-rx-logo::before{content:"~*~ ";-webkit-text-fill-color:#ff0}${G} .hce-rx .hce-rx-logo::after{content:" ~*~";-webkit-text-fill-color:#ff0}
${G} .hce-rx .hce-rx-logo i{display:none}
${G} .hce-rx .hce-rx-logo img{height:60px!important;margin:0!important;filter:drop-shadow(0 0 6px #f0f)}
${G} .hce-rx .hce-rx-logo small{display:block;font:14px "Comic Sans MS",cursive;color:#ff0;-webkit-text-fill-color:#ff0;text-transform:none;letter-spacing:0;margin:0;filter:none}
${G} .hce-rx .hce-rx-logo small::after{content:"!!!"}
${G} .hce-rx .hce-rx-nav{margin:0;gap:8px;justify-content:center;flex-wrap:wrap}
${G} .hce-rx .hce-rx-nav tw-link,${G} .hce-rx .hce-rx-nav .hce-rx-tab-on,${G} .hce-rx tw-link,${G} .hce-rx .hce-rx-tabs tw-link,${G} .hce-rx .hce-rx-tabs .hce-rx-tab-on{background:linear-gradient(#ff80ff,#800080);border:2px outset #ffc0ff;color:#fff;border-radius:0;padding:5px 12px;font:bold 13px "Comic Sans MS",cursive;text-shadow:1px 1px 0 #000;box-shadow:none}
${G} .hce-rx tw-link:hover,${G} .hce-rx .hce-rx-nav tw-link:hover{background:linear-gradient(#ffff80,#808000);color:#fff}
${G} .hce-rx .hce-rx-nav .hce-rx-tab-on,${G} .hce-rx .hce-rx-tabs .hce-rx-tab-on{border-style:inset;background:linear-gradient(#80ff80,#008000)}
${G} .hce-rx .hce-rx-tabs .hce-rx-tab-on::after{content:" NEW!";color:#ff0;animation:hce-blink .8s steps(1) infinite}
${G} .hce-rx .hce-rx-main{background:transparent;padding:6px 16px 20px;max-width:900px;margin:0 auto}
${G} .hce-rx .hce-rx-main::before{content:"♫ Now playing: wannabe.mid  [stop]";display:block;color:#0f0;font:11px "Courier New",monospace;text-align:center;margin-bottom:6px}
${G} .hce-rx .hce-rx-foot{background:transparent;border:0;color:#ccc;font:11px "Comic Sans MS",cursive;text-align:center;padding:12px}
${G} .hce-rx .hce-rx-foot::before{content:"";display:block;height:6px;background:${RAINBOW};box-shadow:0 0 8px #fff;margin:0 0 10px}
${G} .hce-rx .hce-rx-foot::after{content:"You are visitor number 004217 since Tuesday · Sign my guestbook! · This page is hosted for free. Don't steal my pills.";display:block;margin-top:6px;color:#0ff}
${G} .hce-rx .hce-rx-h{font:bold 22px "Comic Sans MS",cursive;color:#0f0;text-shadow:0 0 6px #0f0;justify-content:center;margin:12px 0 6px}
${G} .hce-rx .hce-rx-h small{font:12px "Comic Sans MS",cursive;color:#ff0}
${G} .hce-rx .hce-rx-eyebrow{font:bold 11px "Comic Sans MS",cursive;color:#0ff;letter-spacing:0}
${G} .hce-rx .hce-rx-muted{color:#ccc}
${heroesIn(G + " .hce-rx")}{background:#000040;border:4px ridge #0f0;border-radius:0;min-height:0;box-shadow:none;text-align:center}
${heroesIn(G + " .hce-rx", "::before")},${heroesIn(G + " .hce-rx", "::after")}{display:none}
${G} .hce-rx [class$="-hero"]>div{background:none!important;padding:10px 14px!important;max-width:100%!important;text-align:center}
${G} .hce-rx [class$="-hero"] h2{font:bold 20px "Comic Sans MS",cursive!important;color:#ff0!important;text-shadow:2px 2px 0 #f00!important;margin:0 0 4px!important;text-transform:none;max-width:100%!important}
${G} .hce-rx [class$="-hero"] p{font:13px "Comic Sans MS",cursive!important;color:#ffc!important;margin:0!important;max-width:100%!important}
${G} .hce-rx [class$="-hero"] .hce-rx-eyebrow{color:#f0f!important;animation:hce-blink 1s steps(1) infinite}
${G} .hce-rx .hce-rx-tabs{gap:8px;justify-content:center;margin:10px 0 12px;padding:0;background:transparent;border:0}
${G} .hce-rx .hce-rx-grid{gap:12px;justify-items:center}
${G} .hce-rx .hce-rx-card{background:#000040;border:4px ridge #f0f;border-radius:0;padding:8px;box-shadow:none;width:100%;box-sizing:border-box;align-items:stretch;text-align:center}
${photosIn(G + " .hce-rx")}{border:3px ridge #0ff!important;border-radius:0!important;box-shadow:none!important}
${G} .hce-rx .hce-rx-meta{align-items:center}
${G} .hce-rx .hce-rx-meta>b{font:bold 14px "Comic Sans MS",cursive;color:#0ff}
${G} .hce-rx .hce-rx-meta>b sup{color:#ff0}
${G} .hce-rx .hce-rx-meta em{font:bold 13px "Comic Sans MS",cursive;color:#ff0;text-shadow:1px 1px 0 #f00}
${G} .hce-rx .hce-rx-meta tw-link{align-self:center}
${G} .hce-rx .hce-rx-product{gap:16px;text-align:left}
${stagesIn(G + " .hce-rx")}{border:4px ridge #f0f;border-radius:0;background:#000;box-shadow:none}
${G} .hce-rx [class*="-stage"]::before{content:"💊";position:absolute;right:10px;top:8px;font-size:22px;z-index:2;animation:hce-spin 3s linear infinite}
${G} .hce-rx [class*="-stage"] .hint{color:#f0f;font:11px "Courier New",monospace;letter-spacing:0;text-transform:none}
${G} .hce-rx [class*="-stage"] .hint::before{content:"<< "}${G} .hce-rx [class*="-stage"] .hint::after{content:"!! >>"}
${G} .hce-rx [class*="-stage"] .tag{background:#000;color:#0f0;border:1px dotted #0f0;border-radius:0;font-family:"Courier New",monospace;right:40px}
${G} .hce-rx [class*="-stage"] .open{background:linear-gradient(#ff80ff,#800080);color:#fff;border:2px outset #ffc0ff;border-radius:0;font:bold 12px "Comic Sans MS",cursive;box-shadow:none}
${G} .hce-rx .hce-rx-leaflet{background:#000040;border:4px ridge #0f0;border-radius:0;padding:12px 14px;gap:10px;box-shadow:none;backdrop-filter:none}
${G} .hce-rx .hce-rx-leaflet h1{font:bold 26px "Comic Sans MS",cursive;color:#0f0;text-shadow:0 0 6px #0f0;background:none;-webkit-text-fill-color:initial;text-align:center}
${G} .hce-rx .hce-rx-leaflet h1 sup{color:#ff0;font:13px "Comic Sans MS",cursive}
${G} .hce-rx .hce-rx-leaflet h2{font:bold 13px "Comic Sans MS",cursive;color:#0ff;letter-spacing:0;text-transform:none}
${G} .hce-rx .hce-rx-price{justify-content:center}
${G} .hce-rx .hce-rx-price b{font:bold 28px "Comic Sans MS",cursive;color:#ff0;text-shadow:2px 2px 0 #f00}
${G} .hce-rx .hce-rx-price s{color:#ccc}
${G} .hce-rx .hce-rx-price span{color:#0f0;font:12px "Comic Sans MS",cursive}
${G} .hce-rx .hce-rx-facts{gap:0;grid-template-columns:1fr}
${G} .hce-rx .hce-rx-fact{flex-direction:row;gap:8px;padding:4px 6px;border:1px dotted #0ff;border-radius:0;background:transparent}
${G} .hce-rx .hce-rx-fact span{flex:0 0 130px;font:bold 13px "Comic Sans MS",cursive;color:#0ff;letter-spacing:0;text-transform:none}
${G} .hce-rx .hce-rx-fact b{font:13px "Comic Sans MS",cursive;color:#fff}
${G} .hce-rx .hce-rx-desc{font:13px "Comic Sans MS",cursive;color:#ffc}
${G} .hce-rx .hce-nd-say,${G} .hce-rx .hce-ss-blurb{background:#200030;border:3px double #ff0;border-radius:0;color:#fff;font:italic 13px "Comic Sans MS",cursive}
${G} .hce-rx .hce-nd-say b,${G} .hce-rx .hce-ss-blurb b{color:#ff0;font:bold 12px "Comic Sans MS",cursive;text-transform:none;letter-spacing:0}
${G} .hce-rx .hce-rx-effects li{background:#200030;border:1px dotted #0ff;border-radius:0;color:#fff}
${G} .hce-rx .hce-rx-effects li span{border-radius:0;border:1px solid #f0f;background:#000;color:#ff0}
${G} .hce-rx .hce-rx-buy{justify-content:center}
${G} .hce-rx .hce-rx-buy select,${G} .hce-rx .hce-rx-buy tw-dropdown select{font:12px "Comic Sans MS",cursive;border:2px inset #fff;border-radius:0;background:#fff;color:#000}
${G} .hce-rx .hce-rx-buy tw-link::after{content:" NEW!";color:#ff0;animation:hce-blink .8s steps(1) infinite}
${G} .hce-rx .hce-rx-added{color:#0f0;font-weight:bold;text-shadow:0 0 4px #0f0}
${G} .hce-rx .hce-rx-actions{justify-content:center}
${G} .hce-rx .hce-rx-actions tw-link,${G} .hce-rx .hce-rx-actions tw-link:first-child{background:linear-gradient(#ff80ff,#800080);color:#fff;border:2px outset #ffc0ff}
${G} .hce-rx .hce-rx-table{border:4px ridge #0ff;border-radius:0;background:#000040;color:#fff;font:13px "Comic Sans MS",cursive}
${G} .hce-rx .hce-rx-table td{border-bottom:1px dotted #0ff;color:#fff}
${G} .hce-rx .hce-rx-table tr.sum td{color:#ccc}
${G} .hce-rx .hce-rx-table tr.total td{color:#ff0;text-shadow:1px 1px 0 #f00}
${G} .hce-rx .hce-rx-table tw-link{font-size:11px;padding:2px 8px}
${G} .hce-rx .hce-rx-order{background:#000040;border:3px double #ff0;border-radius:0;color:#fff;box-shadow:none}
${G} .hce-rx .hce-rx-order .id{font-family:"Courier New",monospace;color:#0ff}
${G} .hce-rx .hce-rx-order .when,${G} .hce-rx .hce-rx-order .lines{color:#ffc}
${G} .hce-rx .hce-rx-order .status{border-radius:0;background:#800080;color:#ff0;border:1px solid #f0f;font:bold 11px "Comic Sans MS",cursive;text-transform:none;letter-spacing:0}
${G} .hce-rx .hce-rx-order .status.delivered{background:#008000;color:#fff;border-color:#0f0}
${G} .hce-rx .hce-rx-banner{background:#200030;border:3px double #ff0;border-radius:0;color:#ff0;font:13px "Comic Sans MS",cursive;text-align:center}
${G} .hce-rx .hce-ss-tracks li{background:#200030;border:1px dotted #0ff;border-radius:0;color:#fff}
${G} .hce-rx .hce-ss-tracks li::before{font-family:"Courier New",monospace;color:#0ff}
${G} .hce-rx .hce-ss-preview{border:2px outset #ffc0ff;border-radius:0;background:linear-gradient(#ff80ff,#800080);color:#fff;font:bold 11px "Comic Sans MS",cursive}
${G} .hce-rx .hce-xp-parcel,${G} .hce-rx .hce-xp-rank,${G} .hce-rx .hce-sf-card,${G} .hce-rx .hce-sf-wall,${G} .hce-rx .hce-sh-blurb{background:#000040;border:3px ridge #0f0;border-radius:0;color:#fff}
${G} .hce-rx .hce-xp-steps li{background:#200030;border:1px dotted #0ff;border-radius:0}
${G} .hce-rx .hce-xp-steps li b,${G} .hce-rx .hce-xp-steps li span,${G} .hce-rx .hce-xp-head .lines,${G} .hce-rx .hce-xp-head .from,${G} .hce-rx .hce-xp-rank .perk{color:#ffc}
${G} .hce-rx .hce-xp-steps li.now{background:#400040;border-color:#f0f}
${G} .hce-rx .hce-sf-card b,${G} .hce-rx .hce-sh-card .hce-rx-meta>b{color:#0ff}
${G} .hce-rx .hce-sf-card p,${G} .hce-rx .hce-sh-care,${G} .hce-rx .hce-sh-blurb,${G} .hce-rx .hce-sf-cols p{color:#ffc}
${G} .hce-rx .hce-sf-wall button{border:2px outset #ffc0ff;border-radius:0;background:linear-gradient(#ff80ff,#800080);color:#fff;font:bold 11px "Comic Sans MS",cursive}
${G} .hce-rx .hce-sh-bond i{background:#200030;border:1px dotted #0ff;border-radius:0}${G} .hce-rx .hce-sh-bond i b{background:#0f0;border-radius:0}
${G} #scrollable-content[data-hce-site][data-hce-site-plain] .xcl-scroll-content{background:#000010 ${STARS}!important;color:#fff}
${G} #scrollable-content[data-hce-site][data-hce-site-plain] tw-hook[name=screen]{color:#fff;font-family:"Comic Sans MS",cursive;font-size:14px;text-shadow:none}
${G} .hce-site-head{font-family:"Comic Sans MS",cursive;color:#fff;border-bottom:6px solid;border-image:${RAINBOW} 1;justify-content:center;text-align:center;flex-wrap:wrap}
${G} .hce-site-head .brand{font:bold 34px "Comic Sans MS",cursive;background:${RAINBOW};-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(2px 2px 0 #fff)}
${G} .hce-site-head .brand i{filter:none;-webkit-text-fill-color:initial}
${G} .hce-site-head .tag{color:#ff0;font:14px "Comic Sans MS",cursive;width:100%;text-align:center}
${G} .hce-site-head .url{color:#0f0;font:11px "Courier New",monospace;margin:0 auto}
${G} ${SITE_LINK}{background:linear-gradient(#ff80ff,#800080)!important;border:2px outset #ffc0ff!important;color:#fff!important;border-radius:0!important;padding:.35em .9em!important;font-family:"Comic Sans MS",cursive!important;font-size:13px!important;font-weight:bold;text-shadow:1px 1px 0 #000!important}
${G} ${SITE_LINK}:hover{background:linear-gradient(#ffff80,#808000)!important;border-color:#ffc!important}
${G} ${SITE_INPUT}{background:#fff!important;border:2px inset #fff!important;color:#000!important;border-radius:0!important;font-family:"Comic Sans MS",cursive!important}
${G} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .xcl-scroll-content{background:#c0c0c0!important;color:#000}
${G} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) tw-hook[name=screen]{color:#000;font-family:Tahoma,Verdana,sans-serif;font-size:12px;text-shadow:none}
${G} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) tw-link,${G} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-btn,${G} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .opt{background:#c0c0c0!important;border:2px outset #fff!important;color:#000!important;border-radius:0!important;box-shadow:none!important;text-shadow:none!important;font-family:Tahoma,Verdana,sans-serif!important}
${G} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-home,${G} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-nano,${G} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .code-window-no-overflow{background:#c0c0c0!important;color:#000!important;border:2px outset #fff!important;border-radius:0!important}
`;

    /* =================================================================== GLASS: terminal / CRT twist */
    const T = "html.hce-look-hg";
    const MONO = '"Lucida Console",Consolas,"Courier New",monospace';
    const CSS_HG = `
${T} .hce-rx .hce-rx-logo small{font-family:${MONO};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#4fe3e8}
${T} .hce-rx .hce-rx-appbar::after{content:"> NOW SERVING SUMMER CITY  ·  X-PRESS NEXT MORNING  ·  FREE OVER $300  ·  10% ONLINE HANDLING, WE ARE NOT SORRY";position:absolute;left:0;right:0;top:100%;padding:3px 22px;font:12px ${MONO};letter-spacing:.08em;color:#4fe3e8;background:rgba(79,227,232,.06);border-bottom:1px solid rgba(79,227,232,.2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-sizing:border-box}
${T} .hce-rx .hce-rx-appbar{position:relative;margin-bottom:22px}
${T} .hce-rx .hce-rx-eyebrow,${T} .hce-rx .hce-rx-fact span,${T} .hce-rx .hce-rx-h small,${T} .hce-rx .hce-rx-meta em,${T} .hce-rx .hce-rx-order .when,${T} .hce-rx .hce-rx-order .status,${T} .hce-rx .hce-nd-say b,${T} .hce-rx .hce-ss-blurb b{font-family:${MONO};letter-spacing:.1em;text-transform:uppercase;font-size:11px}
${T} .hce-rx .hce-rx-meta em{text-transform:none}
${T} .hce-rx .hce-rx-nav .hce-rx-tab-on,${T} .hce-rx .hce-rx-nav tw-link{border:1px solid transparent}
${T} .hce-rx .hce-rx-nav .hce-rx-tab-on{border-color:rgba(79,227,232,.5);box-shadow:0 0 12px rgba(79,227,232,.25)}
${stagesIn(T + " .hce-rx")}{position:relative}
${T} .hce-rx [class*="-stage"]::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px);pointer-events:none;z-index:2}
${T} .hce-rx [class*="-stage"]::before{content:"● REC";position:absolute;left:12px;top:12px;z-index:3;font:13px ${MONO};letter-spacing:.08em;color:#ff4fa3;animation:hce-blink 1.2s steps(1) infinite;pointer-events:none}
${T} .hce-rx [class*="-stage"] .tag{font-family:${MONO};color:#4fe3e8;background:rgba(0,0,0,.55);border:1px solid rgba(79,227,232,.4);border-radius:0;letter-spacing:.06em;z-index:3}
${T} .hce-rx [class*="-stage"] .hint{font-family:${MONO};letter-spacing:.08em;z-index:3}
${T} .hce-rx .hce-rx-leaflet h1{background:linear-gradient(180deg,#fff 0%,#ffd6f0 45%,#ff4fa3 50%,#ffe6f4 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
${T} .hce-rx.hce-bt .hce-rx-leaflet h1,${T} .hce-rx.hce-sc .hce-rx-leaflet h1,${T} .hce-rx.hce-sd .hce-rx-leaflet h1{background:linear-gradient(180deg,#3a2a44 0%,#6a3fb5 50%,#2a1f2b 100%);-webkit-background-clip:text;background-clip:text}
${T} .hce-rx .hce-rx-leaflet h1 sup{-webkit-text-fill-color:currentColor;color:#a897bd}
${T} .hce-rx .hce-rx-price{font-family:"Courier New",monospace;background:#f3ecdc;color:#1a1b2e;padding:10px 14px;border-radius:4px;position:relative;line-height:1.5;display:block}
${T} .hce-rx .hce-rx-price::before,${T} .hce-rx .hce-rx-price::after{content:"";position:absolute;left:0;right:0;height:6px;background:radial-gradient(circle,var(--hce-look-ground,#0f0b17) 3px,transparent 3.5px) 0 0/12px 6px}
${T} .hce-rx .hce-rx-price::before{top:-3px}${T} .hce-rx .hce-rx-price::after{bottom:-3px}
${T} .hce-rx .hce-rx-price b{display:block;font-family:"Courier New",monospace;font-size:24px;color:#1a1b2e}
${T} .hce-rx .hce-rx-price s{color:#5a5346}
${T} .hce-rx .hce-rx-price span{display:block;color:#1fb3a5;font-family:"Courier New",monospace;font-size:11px;letter-spacing:.06em;text-transform:uppercase}
${T} .hce-rx .hce-rx-fact b{font-family:"Courier New",monospace;font-weight:400}
${T} .hce-rx tw-link{box-shadow:0 0 14px rgba(255,79,163,.35),inset 0 1px 0 rgba(255,255,255,.35)}
${T} .hce-rx .hce-rx-nav tw-link,${T} .hce-rx .hce-rx-tabs tw-link,${T} .hce-rx .hce-rx-actions tw-link,${T} .hce-rx .hce-rx-table tw-link{box-shadow:none}
${T} .hce-rx .hce-rx-h{font-family:inherit}
${T} .hce-rx .hce-rx-order .id{font-family:${MONO}}
${T} #scrollable-content[data-hce-site][data-hce-site-plain] .xcl-scroll-content{position:relative}
${T} #scrollable-content[data-hce-site][data-hce-site-plain] .xcl-scroll-content::after{content:"";position:fixed;left:0;right:0;top:var(--hce-top);bottom:var(--hce-bottom);background:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px);pointer-events:none;z-index:1}
${T} .hce-site-head .tag,${T} .hce-site-head .url{font-family:${MONO};letter-spacing:.08em;text-transform:uppercase;font-size:11px;font-style:normal;color:#4fe3e8}
${T} .hce-site-head .brand{background:linear-gradient(180deg,#fff 0%,var(--hce-site-accent,var(--hce-trim)) 55%,#fff 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
${T} .hce-site-head .brand i{-webkit-text-fill-color:initial}
${T} ${SITE_LINK}{font-family:${MONO}!important;letter-spacing:.06em;text-transform:uppercase;font-size:.8rem!important;border-radius:0!important;box-shadow:0 0 12px color-mix(in srgb,var(--hce-site-accent,var(--hce-trim)) 35%,transparent)!important}
${T} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) tw-link,${T} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-btn,${T} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .opt{font-family:${MONO}!important;letter-spacing:.06em;text-transform:uppercase;border-radius:0!important}
`;

    /* =================================================================== GLASS: Outrun / 80s chrome */
    const O = "html.hce-look-ho";
    const CHROME = "linear-gradient(180deg,#fff 0%,#d0e8ff 42%,#3a5a8a 50%,#e8f2ff 56%,#8fb3e0 100%)";
    const SUN = "linear-gradient(90deg,#ff3cac,#ffb347)";
    const CSS_HO = `
${O} .hce-rx{background:#0b0518;color:#fdf0ff}
${O} .hce-rx .hce-rx-appbar{background:linear-gradient(180deg,rgba(255,60,172,.18),rgba(255,60,172,0));border-bottom:1px solid rgba(255,60,172,.35)}
${O} .hce-rx .hce-rx-logo{font-family:Impact,"Arial Black",sans-serif;font-style:italic;font-weight:400;font-size:22px;letter-spacing:.03em;background:${CHROME};-webkit-background-clip:text;background-clip:text;color:transparent;text-transform:none}
${O} .hce-rx .hce-rx-logo i{font-style:normal;border-radius:4px;background:${SUN};-webkit-text-fill-color:#fff;color:#fff;box-shadow:0 0 16px rgba(255,60,172,.7)}
${O} .hce-rx .hce-rx-logo img{filter:drop-shadow(0 0 10px rgba(255,60,172,.7))}
${O} .hce-rx .hce-rx-logo small{font:11px "Lucida Console",Consolas,monospace;letter-spacing:.2em;text-transform:uppercase;-webkit-text-fill-color:#ff3cac;color:#ff3cac;font-style:normal}
${O} .hce-rx .hce-rx-nav tw-link,${O} .hce-rx .hce-rx-nav .hce-rx-tab-on{color:#c9a8e0;font-size:11px;letter-spacing:.14em;text-transform:uppercase;border:1px solid transparent;border-radius:0;background:transparent;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
${O} .hce-rx .hce-rx-nav tw-link:hover{color:#fdf0ff;background:rgba(255,60,172,.15)}
${O} .hce-rx .hce-rx-nav .hce-rx-tab-on{color:#0b0518;background:${SUN}}
${O} .hce-rx .hce-rx-main{background:#0b0518}
${O} .hce-rx .hce-rx-foot{border-top-color:rgba(255,60,172,.35);color:#c9a8e0;font-family:"Lucida Console",Consolas,monospace;font-size:10px;letter-spacing:.08em;text-transform:uppercase}
${O} .hce-rx tw-link{background:${SUN};color:#0b0518;border-radius:0;font-size:11px;letter-spacing:.14em;text-transform:uppercase;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%);box-shadow:none;padding:9px 20px}
${O} .hce-rx tw-link:hover{background:linear-gradient(90deg,#ffb347,#ff3cac);color:#0b0518}
${O} .hce-rx .hce-rx-h{color:#fdf0ff;font-family:Impact,"Arial Black",sans-serif;font-style:italic;font-weight:400;letter-spacing:.04em;font-size:20px;background:${CHROME};-webkit-background-clip:text;background-clip:text;color:transparent}
${O} .hce-rx .hce-rx-h small{-webkit-text-fill-color:#4fe3e8;color:#4fe3e8;font:11px "Lucida Console",Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;font-style:normal}
${O} .hce-rx .hce-rx-eyebrow{font-family:"Lucida Console",Consolas,monospace;font-size:10px;letter-spacing:.22em;color:#ff3cac}
${O} .hce-rx .hce-rx-muted{color:#c9a8e0}
${heroesIn(O + " .hce-rx")}{background:linear-gradient(180deg,#1a0838 0%,#3b0f5c 45%,#ff3cac 70%,#ffb347 74%,#0b0518 74%);border:1px solid rgba(255,60,172,.4);border-radius:6px;position:relative;overflow:hidden}
${heroesIn(O + " .hce-rx", "::before")}{content:"";position:absolute;left:-50%;right:-50%;top:74%;bottom:0;background:linear-gradient(90deg,transparent 0 49%,#ff3cac 49% 51%,transparent 51%) 0 0/60px 100%,linear-gradient(0deg,transparent 0 88%,#ff3cac 88%) 0 0/100% 14px;transform:perspective(200px) rotateX(55deg);transform-origin:top;opacity:.7;z-index:0;width:auto;height:auto;border:0;border-radius:0;background-color:transparent;background-image:linear-gradient(90deg,transparent 0 49%,#ff3cac 49% 51%,transparent 51%),linear-gradient(0deg,transparent 0 88%,#ff3cac 88%);background-size:60px 100%,100% 14px}
${heroesIn(O + " .hce-rx", "::after")}{content:"";position:absolute;right:40px;top:8%;width:120px;height:120px;border-radius:50%;background:linear-gradient(180deg,#ffe066,#ff3cac 60%,#ff3cac 62%,transparent 62%,transparent 68%,#ff3cac 68%,#ff3cac 72%,transparent 72%,transparent 80%,#ff3cac 80%);opacity:.9;z-index:0;box-shadow:none;border:0}
${O} .hce-rx [class$="-hero"]>div{position:relative;z-index:1;background:linear-gradient(90deg,rgba(11,5,24,.85),rgba(11,5,24,.35) 70%,transparent)!important}
${O} .hce-rx [class$="-hero"] h2{font-family:Impact,"Arial Black",sans-serif!important;font-style:italic;font-weight:400!important;letter-spacing:.03em;background:${CHROME};-webkit-background-clip:text;background-clip:text;color:transparent!important;text-shadow:none!important;filter:drop-shadow(0 0 10px rgba(255,60,172,.5))}
${O} .hce-rx [class$="-hero"] p{color:#e8d8f5!important}
${O} .hce-rx [class$="-hero"] .hce-rx-eyebrow{color:#ffb347!important}
${O} .hce-rx .hce-rx-tabs tw-link,${O} .hce-rx .hce-rx-tabs .hce-rx-tab-on{background:transparent;color:#c9a8e0;border:1px solid rgba(79,227,232,.35);border-radius:0;font-family:"Lucida Console",Consolas,monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%)}
${O} .hce-rx .hce-rx-tabs .hce-rx-tab-on{background:${SUN};color:#0b0518;border-color:transparent}
${O} .hce-rx .hce-rx-card,${O} .hce-rx .hce-rx-leaflet,${O} .hce-rx .hce-rx-order,${O} .hce-rx .hce-xp-parcel,${O} .hce-rx .hce-xp-rank,${O} .hce-rx .hce-sf-card,${O} .hce-rx .hce-sf-wall{background:rgba(255,255,255,.04);border:1px solid rgba(255,60,172,.35);border-radius:6px;color:#fdf0ff;position:relative}
${O} .hce-rx .hce-rx-card::before,${O} .hce-rx .hce-rx-leaflet::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,#ff3cac,#ffb347,#4fe3e8);border-radius:6px 6px 0 0}
${O} .hce-rx .hce-rx-meta>b{color:#fdf0ff}
${O} .hce-rx .hce-rx-meta>b sup{color:#ffb347}
${O} .hce-rx .hce-rx-meta em{color:#4fe3e8;font-family:"Lucida Console",Consolas,monospace;font-size:11px;letter-spacing:.06em}
${O} .hce-rx .hce-rx-table,${O} .hce-rx .hce-rx-fact,${O} .hce-rx .hce-nd-say,${O} .hce-rx .hce-ss-blurb,${O} .hce-rx .hce-rx-effects li,${O} .hce-rx .hce-ss-tracks li,${O} .hce-rx .hce-xp-steps li,${O} .hce-rx .hce-rx-banner,${O} .hce-rx .hce-sh-blurb{background:rgba(255,255,255,.04);border-color:rgba(79,227,232,.3);color:#fdf0ff}
${O} .hce-rx .hce-rx-fact{border-radius:0;clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))}
${O} .hce-rx .hce-rx-fact span{font-family:"Lucida Console",Consolas,monospace;font-size:10px;letter-spacing:.18em;color:#4fe3e8}
${O} .hce-rx .hce-rx-fact b{color:#fdf0ff}
${O} .hce-rx .hce-rx-leaflet h1{font-family:Impact,"Arial Black",sans-serif;font-style:italic;font-weight:400;font-size:40px;letter-spacing:.02em;background:${CHROME};-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 10px rgba(255,60,172,.5))}
${O} .hce-rx .hce-rx-leaflet h1 sup{-webkit-text-fill-color:#ffb347;color:#ffb347;font-family:"Lucida Console",Consolas,monospace;font-style:normal;font-size:12px;letter-spacing:.14em}
${O} .hce-rx .hce-rx-leaflet h2{color:#4fe3e8;font-family:"Lucida Console",Consolas,monospace;letter-spacing:.18em}
${O} .hce-rx .hce-rx-price b{font-family:Impact,"Arial Black",sans-serif;font-size:32px;color:#ffb347;text-shadow:0 0 14px rgba(255,179,71,.6);font-weight:400}
${O} .hce-rx .hce-rx-price s{color:#c9a8e0}
${O} .hce-rx .hce-rx-price span{font-family:"Lucida Console",Consolas,monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#4fe3e8}
${O} .hce-rx .hce-rx-desc{color:#e8d8f5}
${O} .hce-rx .hce-rx-table td{border-bottom-color:rgba(79,227,232,.2);color:#fdf0ff}
${O} .hce-rx .hce-rx-table tr.sum td{color:#c9a8e0}
${O} .hce-rx .hce-rx-table tw-link,${O} .hce-rx .hce-rx-actions tw-link{background:transparent;color:#fdf0ff;border:1px solid rgba(255,255,255,.3);clip-path:none}
${O} .hce-rx .hce-rx-actions tw-link:first-child{background:${SUN};color:#0b0518;border-color:transparent;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)}
${O} .hce-rx .hce-rx-order .id{font-family:"Lucida Console",Consolas,monospace;color:#ffb347}
${O} .hce-rx .hce-rx-order .when,${O} .hce-rx .hce-rx-order .lines{color:#e8d8f5}
${O} .hce-rx .hce-rx-order .status{background:rgba(255,60,172,.2);color:#ffb347;border-radius:0}
${O} .hce-rx .hce-rx-order .status.delivered{background:rgba(79,227,232,.15);color:#4fe3e8}
${O} .hce-rx .hce-rx-added{color:#ffb347}
${O} .hce-rx .hce-rx-buy select,${O} .hce-rx .hce-rx-buy tw-dropdown select{background:#1a0838;color:#fdf0ff;border:1px solid rgba(255,60,172,.4);border-radius:0}
${O} .hce-rx .hce-nd-say b,${O} .hce-rx .hce-ss-blurb b{color:#ff3cac}
${O} .hce-rx .hce-nd-say,${O} .hce-rx .hce-ss-blurb{border-left:3px solid #ff3cac}
${O} .hce-rx .hce-ss-preview{border-color:#ff3cac;color:#ff3cac;border-radius:0}
${O} .hce-rx .hce-xp-steps li b,${O} .hce-rx .hce-xp-steps li span,${O} .hce-rx .hce-xp-head .lines,${O} .hce-rx .hce-xp-head .from,${O} .hce-rx .hce-xp-rank .perk,${O} .hce-rx .hce-sf-card p,${O} .hce-rx .hce-sh-care,${O} .hce-rx .hce-sf-cols p{color:#e8d8f5}
${O} .hce-rx .hce-sf-card b,${O} .hce-rx .hce-sh-card .hce-rx-meta>b,${O} .hce-rx .hce-xp-head .id{color:#ffb347}
${O} .hce-rx .hce-xp-steps li.now{background:rgba(255,60,172,.2);border-color:#ff3cac}
${O} .hce-rx .hce-sf-wall button{background:${SUN};color:#0b0518;border-radius:0;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
${O} .hce-rx .hce-sh-bond i{background:rgba(255,255,255,.1)}${O} .hce-rx .hce-sh-bond i b{background:${SUN}}
${stagesIn(O + " .hce-rx")}{border:1px solid rgba(255,60,172,.4);border-radius:6px;background:linear-gradient(180deg,#1a0838 0%,#3b0f5c 40%,#ff3cac 62%,#ffb347 66%,#0b0518 66%)}
${O} .hce-rx [class*="-stage"]::after{content:"";position:absolute;left:-50%;right:-50%;top:66%;bottom:0;background:linear-gradient(90deg,transparent 0 49%,#ff3cac 49% 51%,transparent 51%) 0 0/60px 100%,linear-gradient(0deg,transparent 0 92%,#ff3cac 92%) 0 0/100% 18px;transform:perspective(200px) rotateX(55deg);transform-origin:top;opacity:.7;pointer-events:none;z-index:0}
${O} .hce-rx [class*="-stage"] canvas{position:relative;z-index:1}
${O} .hce-rx [class*="-stage"] .tag{font-family:"Lucida Console",Consolas,monospace;font-size:10px;letter-spacing:.18em;color:#ffb347;background:transparent;border:0;text-transform:uppercase;z-index:2}
${O} .hce-rx [class*="-stage"] .hint{font-family:"Lucida Console",Consolas,monospace;letter-spacing:.14em;color:#c9a8e0;z-index:2}
${O} .hce-rx [class*="-stage"] .open{background:${SUN};color:#0b0518;border-radius:0;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%);box-shadow:none;letter-spacing:.14em;text-transform:uppercase;font-size:11px;z-index:2}
${O} #scrollable-content[data-hce-site][data-hce-site-plain] .xcl-scroll-content{background:#0b0518!important}
${O} .hce-site-head{border-bottom:1px solid rgba(255,60,172,.35)}
${O} .hce-site-head .brand{font-family:Impact,"Arial Black",sans-serif;font-style:italic;font-weight:400;letter-spacing:.03em;background:${CHROME};-webkit-background-clip:text;background-clip:text;color:transparent}
${O} .hce-site-head .brand i{-webkit-text-fill-color:initial;filter:drop-shadow(0 0 10px rgba(255,60,172,.6))}
${O} .hce-site-head .tag,${O} .hce-site-head .url{font-family:"Lucida Console",Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;font-size:10px;font-style:normal;color:#ff3cac}
${O} ${SITE_LINK}{background:${SUN}!important;color:#0b0518!important;border:0!important;border-radius:0!important;font-family:"Segoe UI",system-ui,sans-serif!important;font-size:.75rem!important;letter-spacing:.14em;text-transform:uppercase;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)}
${O} ${SITE_LINK}:hover{background:linear-gradient(90deg,#ffb347,#ff3cac)!important}
${O} ${SITE_INPUT}{background:#1a0838!important;border:1px solid rgba(255,60,172,.4)!important;border-radius:0!important;color:#fdf0ff!important}
${O} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .xcl-scroll-content{background:#0b0518!important}
${O} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) tw-link,${O} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-btn,${O} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .opt{background:${SUN}!important;color:#0b0518!important;border:0!important;border-radius:0!important;letter-spacing:.12em;text-transform:uppercase;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
`;

    /* =================================================================== GLASS: Y2K / Frutiger Aero */
    const A = "html.hce-look-ha";
    const AERO_BTN = "linear-gradient(180deg,#7fd0ff,#1d8fe0 50%,#0d6ec2 51%,#4fb3ff)";
    const AERO_GREEN = "linear-gradient(180deg,#8fe4a8,#2fb85a 50%,#1a9a3c 51%,#5ad47f)";
    const AERO_GLASS = "linear-gradient(180deg,rgba(255,255,255,.92),rgba(240,248,255,.78))";
    const BUBBLE = "radial-gradient(circle at 35% 30%,rgba(255,255,255,.95),rgba(180,230,255,.3) 50%,rgba(60,150,255,.08) 70%,transparent 72%)";
    const CSS_HA = `
${A} .hce-rx{background:linear-gradient(180deg,#bfe6ff 0%,#e6f6ff 45%,#f7fcff 100%);color:#12324a;font-family:"Segoe UI","Trebuchet MS",system-ui,sans-serif;position:relative}
${A} .hce-rx::before{content:"";position:absolute;right:-60px;top:40px;width:260px;height:260px;border-radius:50%;background:${BUBBLE};pointer-events:none;z-index:0}
${A} .hce-rx::after{content:"";position:absolute;left:30%;bottom:-90px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.9),rgba(140,230,160,.35) 45%,rgba(60,200,120,.15) 70%,transparent 72%);pointer-events:none;z-index:0}
${A} .hce-rx>*{position:relative;z-index:1}
${A} .hce-rx .hce-rx-appbar{background:linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,255,255,.4));border-bottom:1px solid rgba(255,255,255,.95);box-shadow:0 4px 18px rgba(40,120,200,.15)}
${A} .hce-rx .hce-rx-logo{color:#0b4f8a;text-shadow:0 1px 0 #fff;font-family:"Segoe UI","Trebuchet MS",sans-serif;font-style:normal;font-weight:800;letter-spacing:-.01em;text-transform:none;background:none;-webkit-text-fill-color:initial}
${A} .hce-rx .hce-rx-logo i{border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#ff8ac8 40%,#e4007c);color:#fff;box-shadow:0 4px 10px rgba(228,0,124,.35),inset 0 -6px 10px rgba(0,0,0,.15);font-style:normal;font-family:"Segoe UI",sans-serif}
${A} .hce-rx .hce-rx-logo img{filter:drop-shadow(0 2px 6px rgba(40,120,200,.4))}
${A} .hce-rx .hce-rx-logo small{font:600 12px "Segoe UI",sans-serif;color:#3b7fb5;letter-spacing:.04em;text-transform:none;-webkit-text-fill-color:#3b7fb5}
${A} .hce-rx .hce-rx-nav tw-link,${A} .hce-rx .hce-rx-nav .hce-rx-tab-on,${A} .hce-rx .hce-rx-tabs tw-link,${A} .hce-rx .hce-rx-tabs .hce-rx-tab-on{color:#3b7fb5;font-weight:700;padding:7px 16px;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.95),rgba(230,244,255,.8));border:1px solid rgba(120,180,230,.6);box-shadow:inset 0 1px 0 #fff,0 2px 6px rgba(40,120,200,.15);text-shadow:none;clip-path:none;letter-spacing:0;text-transform:none;font-family:inherit;font-size:12.5px}
${A} .hce-rx .hce-rx-nav tw-link:hover,${A} .hce-rx .hce-rx-tabs tw-link:hover{color:#0b4f8a;background:#fff;border-color:#0d6ec2}
${A} .hce-rx .hce-rx-nav .hce-rx-tab-on,${A} .hce-rx .hce-rx-tabs .hce-rx-tab-on{color:#fff;background:${AERO_BTN};border-color:#0d6ec2;text-shadow:0 1px 1px rgba(0,0,0,.3)}
${A} .hce-rx .hce-rx-main{background:transparent}
${A} .hce-rx .hce-rx-foot{border-top:1px solid rgba(255,255,255,.95);color:#3b7fb5;background:rgba(255,255,255,.35)}
${A} .hce-rx tw-link{color:#fff;background:${AERO_GREEN};border:1px solid #1a8a35;border-radius:999px;box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 4px 10px rgba(26,154,60,.3);text-shadow:0 1px 1px rgba(0,0,0,.3);clip-path:none;letter-spacing:0;text-transform:none;font-family:inherit;font-size:13px;padding:8px 18px}
${A} .hce-rx tw-link:hover{background:linear-gradient(180deg,#a8f0bb,#3fd070 50%,#22ad48 51%,#6fe08e);color:#fff}
${A} .hce-rx .hce-rx-h{color:#0b4f8a;text-shadow:0 1px 0 #fff;font-family:inherit;font-style:normal;font-weight:800;letter-spacing:0;background:none;-webkit-text-fill-color:initial}
${A} .hce-rx .hce-rx-h small{color:#3b7fb5;-webkit-text-fill-color:#3b7fb5;font:500 12px "Segoe UI",sans-serif;letter-spacing:0;text-transform:none}
${A} .hce-rx .hce-rx-eyebrow{color:#3b7fb5;font-family:inherit;letter-spacing:.16em}
${A} .hce-rx .hce-rx-muted{color:#3b7fb5}
${heroesIn(A + " .hce-rx")}{background:linear-gradient(100deg,#dff3ff 0%,#f7fcff 55%,#e2f7ea 100%);border:1px solid rgba(255,255,255,.95);border-radius:18px;box-shadow:0 10px 30px rgba(40,120,200,.15),inset 0 1px 0 #fff;position:relative;overflow:hidden}
${heroesIn(A + " .hce-rx", "::before")}{content:"";position:absolute;right:30px;top:-30px;width:150px;height:150px;border-radius:50%;background:${BUBBLE};background-color:transparent;background-image:${BUBBLE};border:0;transform:none;opacity:1;left:auto;bottom:auto;z-index:0;background-size:auto}
${heroesIn(A + " .hce-rx", "::after")}{content:"";position:absolute;right:170px;bottom:-40px;width:90px;height:90px;border-radius:50%;background:${BUBBLE};opacity:1;z-index:0;box-shadow:none;border:0;top:auto;left:auto;transform:none}
${A} .hce-rx [class$="-hero"]>div{position:relative;z-index:1;background:none!important}
${A} .hce-rx [class$="-hero"] h2{color:#0b4f8a!important;text-shadow:0 1px 0 #fff!important;font-family:inherit!important;font-style:normal;font-weight:800!important;letter-spacing:0;background:none;-webkit-text-fill-color:initial;filter:none}
${A} .hce-rx [class$="-hero"] p{color:#2a4a62!important}
${A} .hce-rx [class$="-hero"] .hce-rx-eyebrow{color:#3b7fb5!important}
${A} .hce-rx .hce-rx-card,${A} .hce-rx .hce-rx-leaflet,${A} .hce-rx .hce-rx-order,${A} .hce-rx .hce-xp-parcel,${A} .hce-rx .hce-xp-rank,${A} .hce-rx .hce-sf-card,${A} .hce-rx .hce-sf-wall,${A} .hce-rx .hce-rx-table{background:${AERO_GLASS};border:1px solid rgba(255,255,255,.95);border-radius:18px;color:#12324a;box-shadow:0 10px 30px rgba(40,120,200,.15),inset 0 1px 0 #fff;backdrop-filter:blur(10px)}
${A} .hce-rx .hce-rx-card::before,${A} .hce-rx .hce-rx-leaflet::before{display:none}
${A} .hce-rx .hce-rx-meta>b,${A} .hce-rx .hce-sf-card b,${A} .hce-rx .hce-sh-card .hce-rx-meta>b,${A} .hce-rx .hce-xp-head .id{color:#0b4f8a}
${A} .hce-rx .hce-rx-meta>b sup{color:#3b7fb5}
${A} .hce-rx .hce-rx-meta em{color:#3b7fb5;font-family:inherit;font-size:12.5px;letter-spacing:0}
${A} .hce-rx .hce-rx-fact,${A} .hce-rx .hce-nd-say,${A} .hce-rx .hce-ss-blurb,${A} .hce-rx .hce-rx-effects li,${A} .hce-rx .hce-ss-tracks li,${A} .hce-rx .hce-xp-steps li,${A} .hce-rx .hce-rx-banner,${A} .hce-rx .hce-sh-blurb{background:linear-gradient(180deg,rgba(255,255,255,.9),rgba(230,244,255,.7));border:1px solid rgba(255,255,255,.95);border-radius:12px;color:#12324a;box-shadow:inset 0 1px 0 #fff,0 2px 6px rgba(40,120,200,.1);clip-path:none}
${A} .hce-rx .hce-rx-fact span{color:#3b7fb5;font-family:inherit;letter-spacing:.12em;font-size:10.5px}
${A} .hce-rx .hce-rx-fact b{color:#12324a;font-family:inherit;font-weight:600}
${A} .hce-rx .hce-rx-leaflet h1{color:#0b4f8a;text-shadow:0 1px 0 #fff;font-family:inherit;font-style:normal;font-weight:800;letter-spacing:0;background:none;-webkit-text-fill-color:initial;filter:none;font-size:30px}
${A} .hce-rx .hce-rx-leaflet h1 sup{color:#3b7fb5;-webkit-text-fill-color:#3b7fb5;font-family:inherit;font-weight:500;letter-spacing:0}
${A} .hce-rx .hce-rx-leaflet h2{color:#3b7fb5;font-family:inherit}
${A} .hce-rx .hce-rx-price{background:none;padding:0;display:flex;color:#12324a}
${A} .hce-rx .hce-rx-price::before,${A} .hce-rx .hce-rx-price::after{display:none}
${A} .hce-rx .hce-rx-price b{font-family:inherit;font-size:28px;font-weight:800;color:#e4007c;text-shadow:0 1px 0 #fff;display:inline}
${A} .hce-rx .hce-rx-price s{color:#3b7fb5}
${A} .hce-rx .hce-rx-price span{display:inline;font-family:inherit;font-size:12.5px;color:#1a9a3c;font-weight:700;letter-spacing:0;text-transform:none}
${A} .hce-rx .hce-rx-desc{color:#2a4a62}
${A} .hce-rx .hce-rx-table td{border-bottom-color:rgba(120,180,230,.3);color:#12324a}
${A} .hce-rx .hce-rx-table tr.sum td{color:#3b7fb5}
${A} .hce-rx .hce-rx-table tw-link,${A} .hce-rx .hce-rx-actions tw-link{color:#0b4f8a;background:linear-gradient(180deg,#fff,#e6f4ff);border:1px solid rgba(120,180,230,.7);text-shadow:none;box-shadow:inset 0 1px 0 #fff,0 2px 6px rgba(40,120,200,.15)}
${A} .hce-rx .hce-rx-actions tw-link:first-child{color:#fff;background:${AERO_BTN};border-color:#0d6ec2;text-shadow:0 1px 1px rgba(0,0,0,.3)}
${A} .hce-rx .hce-rx-order .id{color:#0b4f8a;font-family:inherit}
${A} .hce-rx .hce-rx-order .when,${A} .hce-rx .hce-rx-order .lines{color:#2a4a62}
${A} .hce-rx .hce-rx-order .status{background:linear-gradient(180deg,#fff3c4,#f5d97a);color:#7a5200;border:1px solid #e0c060;border-radius:999px}
${A} .hce-rx .hce-rx-order .status.delivered{background:${AERO_GREEN};color:#fff;border-color:#1a8a35;text-shadow:0 1px 1px rgba(0,0,0,.3)}
${A} .hce-rx .hce-rx-added{color:#1a9a3c}
${A} .hce-rx .hce-rx-buy select,${A} .hce-rx .hce-rx-buy tw-dropdown select{background:#fff;color:#12324a;border:1px solid #b9d6ee;border-radius:8px}
${A} .hce-rx .hce-nd-say b,${A} .hce-rx .hce-ss-blurb b{color:#e4007c}
${A} .hce-rx .hce-nd-say,${A} .hce-rx .hce-ss-blurb{border-left:3px solid #e4007c;font-style:italic}
${A} .hce-rx .hce-ss-preview{border:1px solid #1a8a35;color:#fff;background:${AERO_GREEN};border-radius:999px;text-shadow:0 1px 1px rgba(0,0,0,.3)}
${A} .hce-rx .hce-xp-steps li b,${A} .hce-rx .hce-xp-steps li span,${A} .hce-rx .hce-xp-head .lines,${A} .hce-rx .hce-xp-head .from,${A} .hce-rx .hce-xp-rank .perk,${A} .hce-rx .hce-sf-card p,${A} .hce-rx .hce-sh-care,${A} .hce-rx .hce-sf-cols p,${A} .hce-rx .hce-ss-tracks li span{color:#2a4a62}
${A} .hce-rx .hce-xp-steps li.now{background:linear-gradient(180deg,#fff3c4,#f5d97a);border-color:#e0c060}
${A} .hce-rx .hce-sf-wall button{background:${AERO_GREEN};color:#fff;border:1px solid #1a8a35;border-radius:999px;text-shadow:0 1px 1px rgba(0,0,0,.3)}
${A} .hce-rx .hce-sh-bond i{background:#dfe9e6}${A} .hce-rx .hce-sh-bond i b{background:${AERO_BTN}}
${stagesIn(A + " .hce-rx")}{border:1px solid rgba(255,255,255,.95);border-radius:18px;background:radial-gradient(120% 90% at 50% 15%,#ffffff 0%,#d7eefc 60%,#a9d4f2 100%);box-shadow:0 18px 40px rgba(40,120,200,.2),inset 0 1px 0 #fff}
${A} .hce-rx [class*="-stage"]::before{content:"";position:absolute;left:6%;top:12%;width:70px;height:70px;border-radius:50%;background:${BUBBLE};pointer-events:none;z-index:2;animation:none}
${A} .hce-rx [class*="-stage"]::after{content:"";position:absolute;right:10%;bottom:14%;width:120px;height:120px;border-radius:50%;background:${BUBBLE};pointer-events:none;z-index:2;transform:none;opacity:1}
${A} .hce-rx [class*="-stage"] .tag{font-family:inherit;font-size:11px;font-weight:700;color:#0b4f8a;background:rgba(255,255,255,.8);border:1px solid rgba(255,255,255,.95);border-radius:999px;box-shadow:0 2px 6px rgba(40,120,200,.15);letter-spacing:0;text-transform:none;z-index:3}
${A} .hce-rx [class*="-stage"] .hint{color:#3b7fb5;font-family:inherit;letter-spacing:.1em;z-index:3}
${A} .hce-rx [class*="-stage"] .open{background:${AERO_GREEN};color:#fff;border:1px solid #1a8a35;border-radius:999px;text-shadow:0 1px 1px rgba(0,0,0,.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 4px 10px rgba(26,154,60,.3);z-index:3;clip-path:none;letter-spacing:0;text-transform:none}
${A} #scrollable-content[data-hce-site][data-hce-site-plain] .xcl-scroll-content{background:linear-gradient(180deg,#bfe6ff 0%,#e6f6ff 45%,#f7fcff 100%)!important;color:#12324a}
${A} #scrollable-content[data-hce-site][data-hce-site-plain] tw-hook[name=screen]{color:#12324a;text-shadow:none}
${A} .hce-site-head{color:#0b4f8a;border-bottom:1px solid rgba(255,255,255,.95);background:linear-gradient(180deg,rgba(255,255,255,.85),rgba(255,255,255,.35));margin:0 -18px 16px;padding:14px 18px 12px;box-shadow:0 4px 18px rgba(40,120,200,.15)}
${A} .hce-site-head .brand{color:#0b4f8a;text-shadow:0 1px 0 #fff;font-family:inherit;font-style:normal;font-weight:800;letter-spacing:0;background:none;-webkit-text-fill-color:initial}
${A} .hce-site-head .brand i{filter:drop-shadow(0 2px 6px rgba(40,120,200,.4));-webkit-text-fill-color:initial}
${A} .hce-site-head .tag,${A} .hce-site-head .url{color:#3b7fb5;font-family:inherit;letter-spacing:0;text-transform:none;font-size:12px}
${A} ${SITE_LINK}{color:#fff!important;background:${AERO_BTN}!important;border:1px solid #0d6ec2!important;border-radius:999px!important;text-shadow:0 1px 1px rgba(0,0,0,.3)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 3px 8px rgba(13,110,194,.3)!important;font-family:"Segoe UI","Trebuchet MS",sans-serif!important;letter-spacing:0;text-transform:none;font-size:.9rem!important;clip-path:none}
${A} ${SITE_LINK}:hover{background:linear-gradient(180deg,#a0dcff,#2f9ff0 50%,#1a80d4 51%,#66c2ff)!important}
${A} ${SITE_INPUT}{background:#fff!important;border:1px solid #b9d6ee!important;border-radius:8px!important;color:#12324a!important}
${A} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .xcl-scroll-content{background:linear-gradient(180deg,#bfe6ff 0%,#e6f6ff 45%,#f7fcff 100%)!important;color:#12324a}
${A} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) tw-hook[name=screen]{color:#12324a;text-shadow:none}
${A} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) tw-link,${A} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-btn,${A} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .opt{color:#fff!important;background:${AERO_BTN}!important;border:1px solid #0d6ec2!important;border-radius:999px!important;text-shadow:0 1px 1px rgba(0,0,0,.3)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 3px 8px rgba(13,110,194,.3)!important;letter-spacing:0;text-transform:none;clip-path:none}
${A} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-home,${A} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-nano,${A} #scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .code-window-no-overflow{background:${AERO_GLASS}!important;color:#12324a!important;border:1px solid rgba(255,255,255,.95)!important;border-radius:12px!important;box-shadow:0 10px 30px rgba(40,120,200,.15),inset 0 1px 0 #fff!important}
`;


    /* X-Battles surfaces (the standings table, the stat tiles, the pulls, the deck stage) under each look */
    const XB_SURF = ".hce-rx .hce-xb-table,.hce-rx .hce-xb-stat,.hce-rx .hce-xb-pull,.hce-rx .hce-xb-deckstage,.hce-rx .hce-pt-panel,.hce-rx .hce-pt-hero,.hce-rx .hce-xc-panel,.hce-rx .hce-xc-banner,.hce-rx .hce-kh-panel,.hce-rx .hce-kh-hero,.hce-rx .hce-jb-card";
    const CSS_XB = `
${R} ${XB_SURF.split(",").join("," + R + " ")}{background:#fff;border:1px solid #808080;border-radius:0;color:#000;box-shadow:none}
${R} .hce-rx .hce-xb-row{border-bottom:1px solid #ccc;font:12px Verdana,sans-serif;color:#000}
${R} .hce-rx .hce-xb-row.head{background:#c0c0c0;color:#000;font:bold 10px Verdana,sans-serif;letter-spacing:0}
${R} .hce-rx .hce-xb-row.me{background:#ffffcc;color:#000}
${R} .hce-rx .hce-xb-row span:first-child,${R} .hce-rx .hce-xb-row.me span:first-child{color:#444}
${R} .hce-rx .hce-xb-stat span,${R} .hce-rx .hce-xb-stat small,${R} .hce-rx .hce-xb-pullhead small,${R} .hce-rx .hce-xb-pullcard em{color:#444}
${R} .hce-rx .hce-xb-stat b,${R} .hce-rx .hce-xb-when .hce-xb-stat b{color:#000080;font-family:"Courier New",monospace}
${R} .hce-rx .hce-xb-hero{border-radius:0;border:1px solid #808080}
${R} .hce-rx .hce-xb-deckstage{background:#c0c0c0}
${C} ${XB_SURF.split(",").join("," + C + " ")}{background:#fff;border:1px solid #999;border-radius:0;color:#000;box-shadow:none}
${C} .hce-rx .hce-xb-row{border-bottom:1px solid #ccc;font:11px Arial,sans-serif;color:#000;padding:4px 10px}
${C} .hce-rx .hce-xb-row:nth-child(even){background:#eef2f7}
${C} .hce-rx .hce-xb-row.head{background:#dde6f0;color:#000;font:bold 10px Arial,sans-serif;letter-spacing:0;text-transform:none}
${C} .hce-rx .hce-xb-row.me{background:#ffffcc;color:#000}
${C} .hce-rx .hce-xb-row span:first-child,${C} .hce-rx .hce-xb-row.me span:first-child{color:#333}
${C} .hce-rx .hce-xb-stat span,${C} .hce-rx .hce-xb-stat small,${C} .hce-rx .hce-xb-pullhead small,${C} .hce-rx .hce-xb-pullcard em{color:#333}
${C} .hce-rx .hce-xb-stat b,${C} .hce-rx .hce-xb-when .hce-xb-stat b{color:#003366;font-family:Arial,sans-serif}
${C} .hce-rx .hce-xb-hero{border-radius:0;border:1px solid #999}
${C} .hce-rx .hce-xb-deckstage{background:#eef2f7}
${G} ${XB_SURF.split(",").join("," + G + " ")}{background:#000040;border:4px ridge #0ff;border-radius:0;color:#fff;box-shadow:none}
${G} .hce-rx .hce-xb-row{border-bottom:1px dotted #0ff;color:#fff;font:13px "Comic Sans MS",cursive}
${G} .hce-rx .hce-xb-row.head{background:#800080;color:#ff0;font:bold 12px "Comic Sans MS",cursive;letter-spacing:0;text-transform:none}
${G} .hce-rx .hce-xb-row.me{background:#008000;color:#fff}
${G} .hce-rx .hce-xb-row span:first-child{color:#0ff}
${G} .hce-rx .hce-xb-stat span,${G} .hce-rx .hce-xb-stat small,${G} .hce-rx .hce-xb-pullhead small,${G} .hce-rx .hce-xb-pullcard em{color:#0ff}
${G} .hce-rx .hce-xb-stat b,${G} .hce-rx .hce-xb-when .hce-xb-stat b{color:#ff0;text-shadow:1px 1px 0 #f00}
${G} .hce-rx .hce-xb-hero{border-radius:0;border:4px ridge #f0f}
${O} ${XB_SURF.split(",").join("," + O + " ")}{background:rgba(255,255,255,.04);border:1px solid rgba(255,60,172,.35);border-radius:6px;color:#fdf0ff;box-shadow:none}
${O} .hce-rx .hce-xb-row{border-bottom-color:rgba(79,227,232,.2);color:#fdf0ff}
${O} .hce-rx .hce-xb-row.head{background:rgba(255,60,172,.12);color:#c9a8e0}
${O} .hce-rx .hce-xb-row.me{background:rgba(255,179,71,.14);color:#ffb347}
${O} .hce-rx .hce-xb-row span:first-child{color:#c9a8e0}
${O} .hce-rx .hce-xb-stat span,${O} .hce-rx .hce-xb-stat small,${O} .hce-rx .hce-xb-pullhead small,${O} .hce-rx .hce-xb-pullcard em{color:#c9a8e0}
${O} .hce-rx .hce-xb-stat b{color:#fdf0ff}
${O} .hce-rx .hce-xb-when .hce-xb-stat b{color:#ffb347}
${O} .hce-rx .hce-xb-hero{border-radius:6px;border:1px solid rgba(255,60,172,.35)}
${A} ${XB_SURF.split(",").join("," + A + " ")}{background:${AERO_GLASS};border:1px solid rgba(255,255,255,.95);border-radius:18px;color:#12324a;box-shadow:0 10px 30px rgba(40,120,200,.15),inset 0 1px 0 #fff}
${A} .hce-rx .hce-xb-row{border-bottom-color:rgba(120,180,230,.3);color:#12324a}
${A} .hce-rx .hce-xb-row.head{background:rgba(120,180,230,.18);color:#3b7fb5}
${A} .hce-rx .hce-xb-row.me{background:rgba(255,220,120,.35);color:#12324a}
${A} .hce-rx .hce-xb-row span:first-child{color:#3b7fb5}
${A} .hce-rx .hce-xb-stat span,${A} .hce-rx .hce-xb-stat small,${A} .hce-rx .hce-xb-pullhead small,${A} .hce-rx .hce-xb-pullcard em{color:#3b7fb5}
${A} .hce-rx .hce-xb-stat b,${A} .hce-rx .hce-xb-when .hce-xb-stat b{color:#0b4f8a}
${A} .hce-rx .hce-xb-hero{border-radius:18px;border:1px solid rgba(255,255,255,.95)}
${A} .hce-rx .hce-xb-deckstage{background:linear-gradient(180deg,#bfe6ff,#e6f6ff)}
`;
    /* the side effect notes (the pharmacy's slide-down) under each look: readable on dark grounds, the chance chip legible */
    const CSS_SE = `
${G} .hce-rx .hce-rx-eff-info p,${T} .hce-rx .hce-rx-eff-info p,${O} .hce-rx .hce-rx-eff-info p{color:inherit;opacity:.9}
${O} .hce-rx .hce-rx-effects li span{background:rgba(0,0,0,.35);color:#ffb347;border:1px solid rgba(255,179,71,.5)}
${O} .hce-rx .hce-rx-effects li span.sure{color:#ff3cac;border-color:rgba(255,60,172,.6)}
${T} .hce-rx .hce-rx-effects li span{background:rgba(0,0,0,.35);color:#ff4fa3;border:1px solid rgba(255,79,163,.5)}
${G} .hce-rx .hce-rx-eff-info .hce-wk-jump,${T} .hce-rx .hce-rx-eff-info .hce-wk-jump,${O} .hce-rx .hce-rx-eff-info .hce-wk-jump{color:#ffb347}
${R} .hce-rx .hce-rx-eff-info .hce-wk-jump,${C} .hce-rx .hce-rx-eff-info .hce-wk-jump{color:#0000ee;text-decoration:underline;font-weight:400}
${A} .hce-rx .hce-rx-eff-info .hce-wk-jump{color:#0b4f8a}
`;
    /* the wiki is a white page under every look; the dark looks must not paint its text light */
    const CSS_WK = `
${G} .hce-rx.hce-wk,${O} .hce-rx.hce-wk{color:#202122;text-align:left}
${G} .hce-rx.hce-gz,${O} .hce-rx.hce-gz,${G} .hce-rx.hce-gz .hce-rx-main,${O} .hce-rx.hce-gz .hce-rx-main{color:#1c1a17;background:#efe9dc;text-align:left}
${G} .hce-rx.hce-gz .hce-gz-splash h1,${G} .hce-rx.hce-gz .hce-gz-story h3,${G} .hce-rx.hce-gz .hce-gz-section,${O} .hce-rx.hce-gz .hce-gz-splash h1,${O} .hce-rx.hce-gz .hce-gz-story h3,${O} .hce-rx.hce-gz .hce-gz-section{color:#1c1a17;text-shadow:none;font-style:normal;background:none;-webkit-text-fill-color:initial}
${G} .hce-rx.hce-gz .hce-rx-foot,${O} .hce-rx.hce-gz .hce-rx-foot{color:#6b625a;background:#f7f2e7}
${R} .hce-rx .hce-pt-hero,${C} .hce-rx .hce-pt-hero,${R} .hce-rx .hce-xc-banner,${C} .hce-rx .hce-xc-banner{border-radius:0}
${R} .hce-rx .hce-pt-balance b,${C} .hce-rx .hce-pt-balance b{color:#000080;font-family:"Courier New",monospace}
${R} .hce-rx .hce-pt-row,${C} .hce-rx .hce-pt-row{border-bottom:1px solid #ccc;color:#000}
${R} .hce-rx .hce-pt-row span,${C} .hce-rx .hce-pt-row span,${R} .hce-rx .hce-pt-hero p,${C} .hce-rx .hce-pt-hero p{color:#333}
${G} .hce-rx .hce-pt-row,${O} .hce-rx .hce-pt-row{border-bottom-color:rgba(255,255,255,.15)}
${G} .hce-rx .hce-pt-row span,${O} .hce-rx .hce-pt-row span,${G} .hce-rx .hce-pt-hero p,${O} .hce-rx .hce-pt-hero p,${G} .hce-rx .hce-xc-banner p,${O} .hce-rx .hce-xc-banner p{color:inherit;opacity:.85}
${G} .hce-rx .hce-pt-balance b,${O} .hce-rx .hce-pt-balance b,${G} .hce-rx .hce-xc-banner h2,${O} .hce-rx .hce-xc-banner h2,${G} .hce-rx .hce-kh-hero h2,${O} .hce-rx .hce-kh-hero h2{color:inherit}
${A} .hce-rx .hce-pt-row{border-bottom-color:rgba(120,180,230,.3)}
${A} .hce-rx .hce-pt-row span,${A} .hce-rx .hce-pt-hero p,${A} .hce-rx .hce-xc-banner p,${A} .hce-rx .hce-kh-hero p{color:#3b7fb5}
${A} .hce-rx .hce-pt-balance b,${A} .hce-rx .hce-xc-banner h2,${A} .hce-rx .hce-kh-hero h2,${A} .hce-rx .hce-kh-aph{color:#0b4f8a;text-shadow:0 1px 0 #fff}
${T} .hce-rx .hce-pt-row span,${T} .hce-rx .hce-pt-hero p{color:#3f6b70}
${G} .hce-rx.hce-wk .hce-rx-main,${O} .hce-rx.hce-wk .hce-rx-main{background:#f6f6f6}
${G} .hce-rx.hce-wk .hce-wk-article,${G} .hce-rx.hce-wk .hce-wk-welcome,${G} .hce-rx.hce-wk .hce-wk-shelf,${G} .hce-rx.hce-wk .hce-wk-infobox,${O} .hce-rx.hce-wk .hce-wk-article,${O} .hce-rx.hce-wk .hce-wk-welcome,${O} .hce-rx.hce-wk .hce-wk-shelf,${O} .hce-rx.hce-wk .hce-wk-infobox{color:#202122;text-align:left}
${G} .hce-rx.hce-wk .hce-wk-article h1,${G} .hce-rx.hce-wk .hce-wk-body h2,${G} .hce-rx.hce-wk .hce-wk-shelf h3,${G} .hce-rx.hce-wk .hce-wk-welcome h1,${O} .hce-rx.hce-wk .hce-wk-article h1,${O} .hce-rx.hce-wk .hce-wk-body h2,${O} .hce-rx.hce-wk .hce-wk-shelf h3,${O} .hce-rx.hce-wk .hce-wk-welcome h1{color:#202122;text-shadow:none;font-style:normal;background:none;-webkit-text-fill-color:initial}
${R} .hce-rx.hce-wk .hce-wk-link,${C} .hce-rx.hce-wk .hce-wk-link,${G} .hce-rx.hce-wk .hce-wk-link,${T} .hce-rx.hce-wk .hce-wk-link,${O} .hce-rx.hce-wk .hce-wk-link,${A} .hce-rx.hce-wk .hce-wk-link{display:inline;color:#0645ad;background:none;border:0;padding:0;margin:0;font:inherit;text-transform:none;letter-spacing:0;clip-path:none;box-shadow:none;text-shadow:none}
${R} .hce-rx.hce-wk .hce-wk-link.red,${C} .hce-rx.hce-wk .hce-wk-link.red,${G} .hce-rx.hce-wk .hce-wk-link.red,${T} .hce-rx.hce-wk .hce-wk-link.red,${O} .hce-rx.hce-wk .hce-wk-link.red,${A} .hce-rx.hce-wk .hce-wk-link.red{color:#ba0000}
`;
    /* contrast pass (0.7.9): what the audit found unreadable under a look */
    const FB = "#scrollable-content[data-hce-app]:not([data-hce-app=roulette]):not([data-hce-app=sheq]) .hce-fb";
    const LIGHT = ".hce-rx:not(.hce-nd):not(.hce-mg):not(.hce-ss):not(.hce-xb)";
    const CSS_FIX = `
${R} ${FB},${C} ${FB},${G} ${FB}{background:#c0c0c0;color:#000}
${R} ${FB} .side,${C} ${FB} .side,${G} ${FB} .side{background:#d4d0c8;border-right:1px solid #808080}
${R} ${FB} .side h4,${R} ${FB} .main h3,${R} ${FB} .bar .crumb,${R} ${FB} .bar .crumb b,${R} ${FB} .bar .cnt,${R} ${FB} .it b,${R} ${FB} .it i,${R} ${FB} .it small,${R} ${FB} .side .f,${R} ${FB} .side .f span,${R} ${FB} .side .f small,${R} ${FB} .row,${R} ${FB} .row .nm small,${R} ${FB} .row>span,${R} ${FB} .row.hd,${R} ${FB}.tb .st p,${C} ${FB} .side h4,${C} ${FB} .main h3,${C} ${FB} .bar .crumb,${C} ${FB} .bar .crumb b,${C} ${FB} .bar .cnt,${C} ${FB} .it b,${C} ${FB} .it i,${C} ${FB} .it small,${C} ${FB} .side .f,${C} ${FB} .side .f span,${C} ${FB} .side .f small,${C} ${FB} .row,${C} ${FB} .row .nm small,${C} ${FB} .row>span,${C} ${FB} .row.hd,${C} ${FB}.tb .st p,${G} ${FB} .side h4,${G} ${FB} .main h3,${G} ${FB} .bar .crumb,${G} ${FB} .bar .crumb b,${G} ${FB} .bar .cnt,${G} ${FB} .it b,${G} ${FB} .it i,${G} ${FB} .it small,${G} ${FB} .side .f,${G} ${FB} .side .f span,${G} ${FB} .side .f small,${G} ${FB} .row,${G} ${FB} .row .nm small,${G} ${FB} .row>span,${G} ${FB} .row.hd,${G} ${FB}.tb .st p{color:#000;text-shadow:none}
${R} ${FB} .side h4,${R} ${FB} .main h3,${C} ${FB} .side h4,${C} ${FB} .main h3,${G} ${FB} .side h4,${G} ${FB} .main h3{color:#000080}
${R} ${FB} .it small,${R} ${FB} .side .f small,${R} ${FB} .row .nm small,${R} ${FB} .row.hd,${C} ${FB} .it small,${C} ${FB} .side .f small,${C} ${FB} .row .nm small,${C} ${FB} .row.hd,${G} ${FB} .it small,${G} ${FB} .side .f small,${G} ${FB} .row .nm small,${G} ${FB} .row.hd{color:#444}
${R} ${FB} .it,${C} ${FB} .it,${G} ${FB} .it{background:#fff;border:1px solid #808080;border-radius:0}
${R} ${FB} .side .f.on,${C} ${FB} .side .f.on,${G} ${FB} .side .f.on{background:#000080;color:#fff}
${R} ${FB} .side .f.on span,${C} ${FB} .side .f.on span,${G} ${FB} .side .f.on span{color:#fff}
${T} ${LIGHT} .hce-rx-logo small{color:#0f7d84}
${T} ${LIGHT} .hce-rx-eyebrow,${T} ${LIGHT} .hce-rx-fact span,${T} ${LIGHT} .hce-rx-h small,${T} ${LIGHT} .hce-rx-meta em,${T} ${LIGHT} .hce-rx-order .when,${T} ${LIGHT} .hce-rx-muted{color:#3f6b70}
${heroesIn(A + " .hce-rx", ">div")}{background:transparent}
${heroesIn(A + " .hce-rx", " h2")},${heroesIn(A + " .hce-rx", " h1")}{color:#0b4f8a;text-shadow:0 1px 0 #fff}
${heroesIn(A + " .hce-rx", " p")}{color:#12324a}
${heroesIn(A + " .hce-rx", " .hce-rx-eyebrow")}{color:#3b7fb5}
${O} .hce-rx.hce-wk .hce-rx-foot,${G} .hce-rx.hce-wk .hce-rx-foot{color:#54595d;background:#f6f6f6;border-top:1px solid #a2a9b1}
${A} ${FB}{background:linear-gradient(180deg,#bfe6ff 0%,#e6f6ff 45%,#f7fcff 100%);color:#12324a}
${A} ${FB} .side{background:rgba(255,255,255,.5);border-right:1px solid rgba(255,255,255,.95)}
${A} ${FB} .side h4,${A} ${FB} .main h3,${A} ${FB} .bar .crumb{color:#0b4f8a;text-shadow:0 1px 0 #fff}
${A} ${FB} .bar .crumb b,${A} ${FB} .it b,${A} ${FB} .side .f span,${A} ${FB} .row,${A} ${FB} .row .nm{color:#12324a}
${A} ${FB} .it small,${A} ${FB} .side .f small,${A} ${FB} .bar .cnt,${A} ${FB} .row .nm small,${A} ${FB} .row>span:nth-child(3),${A} ${FB} .row.hd,${A} ${FB}.tb .st p{color:#3b7fb5}
${A} ${FB} .it{background:${AERO_GLASS};border:1px solid rgba(255,255,255,.95);border-radius:12px;box-shadow:0 6px 16px rgba(40,120,200,.12),inset 0 1px 0 #fff}
${A} ${FB} .side .f.on{background:${AERO_BTN};color:#fff}
${A} ${FB} .side .f.on span,${A} ${FB} .side .f.on small{color:#fff}
${A} ${FB} .main h3::after{background:rgba(120,180,230,.5)}
`;
    /* AphTube under each look (its own skin is the shipped dark video site) */
    const YT = ".hce-yt";
    const CSS_YT = `
${R} ${YT}{background:#fff;color:#000;font:12px Verdana,Arial,sans-serif}
${R} ${YT} tw-link{border-radius:0;background:#c0c0c0;color:#000;border:2px outset #fff;font:bold 11px Verdana,sans-serif;padding:2px 9px}
${R} ${YT} tw-link:hover{background:#d4d0c8;color:#000}
${R} ${YT} .hce-yt-appbar{background:#fff;border-bottom:2px solid #ff33cc;height:auto;padding:8px 14px;flex-wrap:wrap}
${R} ${YT} .hce-yt-logo{font:400 26px Impact,"Arial Black",sans-serif;color:#ff33cc;letter-spacing:.02em;text-shadow:2px 2px 0 #000}
${R} ${YT} .hce-yt-logo i{border-radius:0;background:#000;color:#ff33cc;border:1px solid #ff33cc}
${R} ${YT} .hce-yt-search{border-radius:0;border:2px inset #fff;background:#fff;color:#666;font:12px "Courier New",monospace;height:24px}
${R} ${YT} .hce-yt-user{color:#000080}
${R} ${YT} .hce-yt-rail{background:#c0c0c0;border-right:2px outset #fff;padding:8px}
${R} ${YT} .hce-yt-nav tw-link{border-radius:0;background:transparent;border:0;color:#000080;text-decoration:underline;font:bold 12px Verdana,sans-serif;padding:3px 6px}
${R} ${YT} .hce-yt-nav tw-link:hover{background:#000080;color:#fff;text-decoration:none}
${R} ${YT} .hce-yt-railhead{color:#000;font:bold 10px Verdana,sans-serif;background:#808080;color:#fff;padding:2px 6px;margin-top:6px}
${R} ${YT} .hce-yt-sub{color:#000}
${R} ${YT} .hce-yt-sub i,${R} ${YT} .hce-yt-meta small i,${R} ${YT} .hce-yt-ch i{border-radius:0;background:#fff;border:1px solid #808080;color:#000}
${R} ${YT} .hce-yt-h,${R} ${YT} .hce-yt-watch h2{color:#000080;font:bold 15px Verdana,sans-serif;border-bottom:1px solid #808080;padding-bottom:3px}
${R} ${YT} .hce-yt-h small{color:#444;font:11px Verdana,sans-serif}
${R} ${YT} .hce-yt-card{border:1px solid #808080;border-radius:0;padding:4px;background:#f4f4f4}
${R} ${YT} .hce-yt-thumb{border-radius:0;border:2px inset #fff;background:#000}
${R} ${YT} .hce-yt-thumb tw-link{background:#c0c0c0;color:#000}
${R} ${YT} .hce-yt-meta b{color:#000080;text-decoration:underline;font-weight:bold}
${R} ${YT} .hce-yt-meta small,${R} ${YT} .hce-yt-views{color:#444}
${R} ${YT} .hce-yt-meta em{color:#000}
${R} ${YT} .hce-yt-player{border-radius:0;border:2px inset #fff;background:#000}
${R} ${YT} .hce-yt-line{border-bottom:1px solid #808080}
${R} ${YT} .hce-yt-btn{border-radius:0;background:#c0c0c0;color:#000;border:2px outset #fff}
${R} ${YT} .hce-yt-desc{background:#ffffcc;border:1px solid #cc9;border-radius:0;color:#000}
${R} ${YT} .hce-yt-desc mark{color:#c00}
${R} ${YT} .hce-yt-actions tw-link:first-child{background:#ff33cc;color:#fff;border-color:#fff}
${R} ${YT} .hce-yt-offline{background:#ffffcc;border:1px solid #cc9;border-radius:0;color:#000}
${R} ${YT} .hce-yt-offline b{color:#c00}
${R} ${YT} .hce-yt-foot{background:#fff;border-top:1px solid #808080;color:#444;font:10px Verdana,sans-serif}
${R} ${YT} .hce-yt-foot b{color:#000}
${R} ${YT} .hce-yt-foot::after{content:" · Best viewed in RealPlayer 8 · 56k friendly";color:#008000}

${C} ${YT}{background:#f4f4f4;color:#000;font:11px Arial,Helvetica,sans-serif}
${C} ${YT} tw-link{border-radius:0;background:#e6e6e6;color:#000;border:1px solid #999;font:11px Arial,sans-serif;padding:2px 8px;font-weight:400}
${C} ${YT} tw-link:hover{background:#dde6f0;color:#000}
${C} ${YT} .hce-yt-appbar{background:#003366;border-bottom:3px solid #6699cc;color:#fff;height:44px}
${C} ${YT} .hce-yt-logo{font:bold 15px Arial,sans-serif;color:#fff;letter-spacing:0}
${C} ${YT} .hce-yt-logo::after{content:"Video Library v2.1";font:11px Arial,sans-serif;color:#b8cce4;margin-left:10px}
${C} ${YT} .hce-yt-logo i{border-radius:0;background:#fff;color:#003366;font-weight:bold}
${C} ${YT} .hce-yt-search{border-radius:0;border:1px solid #999;background:#fff;color:#666;font:11px Arial,sans-serif;height:22px}
${C} ${YT} .hce-yt-user{color:#b8cce4}
${C} ${YT} .hce-yt-rail{background:#fff;border-right:1px solid #999;padding:8px}
${C} ${YT} .hce-yt-nav tw-link{border-radius:0;background:transparent;border:0;color:#0000cc;text-decoration:underline;font:11px Arial,sans-serif;padding:2px 4px}
${C} ${YT} .hce-yt-nav tw-link::before{content:"📁 "}
${C} ${YT} .hce-yt-nav tw-link:hover{background:transparent;color:#cc0000}
${C} ${YT} .hce-yt-railhead{background:#dde6f0;color:#003366;font:bold 10px Arial,sans-serif;letter-spacing:0;text-transform:none;padding:3px 6px;border:1px solid #b8cce4}
${C} ${YT} .hce-yt-sub{color:#000}
${C} ${YT} .hce-yt-sub i,${C} ${YT} .hce-yt-meta small i,${C} ${YT} .hce-yt-ch i{border-radius:0;background:#fff;border:1px solid #999;color:#000}
${C} ${YT} .hce-yt-h,${C} ${YT} .hce-yt-watch h2{color:#003366;font:bold 13px Arial,sans-serif;background:#dde6f0;padding:4px 8px;border:1px solid #b8cce4}
${C} ${YT} .hce-yt-h small{color:#333;font:11px Arial,sans-serif}
${C} ${YT} .hce-yt-card{border:1px solid #999;border-radius:0;padding:4px;background:#fff}
${C} ${YT} .hce-yt-thumb{border-radius:0;border:1px solid #666;background:#000}
${C} ${YT} .hce-yt-thumb tw-link{background:#e6e6e6;color:#000}
${C} ${YT} .hce-yt-meta b{color:#0000cc;text-decoration:underline;font-weight:400}
${C} ${YT} .hce-yt-meta small,${C} ${YT} .hce-yt-views{color:#333}
${C} ${YT} .hce-yt-meta em{color:#000}
${C} ${YT} .hce-yt-player{border-radius:0;border:1px solid #666;background:#000}
${C} ${YT} .hce-yt-line{border-bottom:1px solid #999}
${C} ${YT} .hce-yt-btn{border-radius:0;background:#e6e6e6;color:#000;border:1px solid #999}
${C} ${YT} .hce-yt-desc{background:#ffffcc;border:1px solid #cc9;border-radius:0;color:#000}
${C} ${YT} .hce-yt-desc mark{color:#cc0000}
${C} ${YT} .hce-yt-actions tw-link:first-child{background:#003366;color:#fff;border-color:#003366}
${C} ${YT} .hce-yt-offline{background:#ffffcc;border:1px solid #cc9;border-radius:0;color:#000}
${C} ${YT} .hce-yt-offline b{color:#cc0000}
${C} ${YT} .hce-yt-foot{background:#dde6f0;border-top:1px solid #999;color:#333;font:10px Arial,sans-serif}
${C} ${YT} .hce-yt-foot b{color:#003366}
${C} ${YT} .hce-yt-foot::after{content:" · Document: Done";color:#333}

${G} ${YT}{background:#000010 ${STARS};color:#fff;font:13px "Comic Sans MS","Comic Neue",cursive}
${G} ${YT} tw-link{border-radius:0;background:linear-gradient(#c0f,#609);color:#fff;border:2px outset #f6f;font:bold 12px "Comic Sans MS",cursive;padding:3px 10px;text-shadow:1px 1px 0 #000}
${G} ${YT} tw-link:hover{background:linear-gradient(#f6f,#c0f);color:#ff0}
${G} ${YT} .hce-yt-appbar{background:transparent;border-bottom:4px ridge #f0f;height:auto;padding:8px 14px;flex-wrap:wrap;justify-content:center}
${G} ${YT} .hce-yt-logo{font:bold 30px "Comic Sans MS",cursive;background:${RAINBOW};-webkit-background-clip:text;background-clip:text;color:transparent;letter-spacing:.02em}
${G} ${YT} .hce-yt-logo i{-webkit-text-fill-color:#fff;color:#fff;border-radius:0;background:#f0f;border:2px outset #f6f}
${G} ${YT} .hce-yt-logo::after{content:" (under construction 🚧)";-webkit-text-fill-color:#ff0;font-size:12px;animation:hce-blink 1s step-end infinite}
${G} ${YT} .hce-yt-search{border-radius:0;border:2px inset #f6f;background:#200030;color:#f6f;font:12px "Courier New",monospace}
${G} ${YT} .hce-yt-user{color:#0ff}
${G} ${YT} .hce-yt-rail{background:#200030;border-right:4px ridge #0ff;padding:8px}
${G} ${YT} .hce-yt-nav tw-link{border-radius:0;background:transparent;border:0;color:#0ff;text-decoration:underline;font:bold 13px "Comic Sans MS",cursive;padding:3px 6px;text-shadow:none}
${G} ${YT} .hce-yt-nav tw-link:hover{background:transparent;color:#ff0}
${G} ${YT} .hce-yt-railhead{color:#ff0;font:bold 11px "Comic Sans MS",cursive;letter-spacing:0;text-transform:none;border-bottom:1px dotted #0ff}
${G} ${YT} .hce-yt-sub{color:#fff}
${G} ${YT} .hce-yt-sub i,${G} ${YT} .hce-yt-meta small i,${G} ${YT} .hce-yt-ch i{border-radius:0;background:#000;border:1px solid #f0f;color:#ff0}
${G} ${YT} .hce-yt-h,${G} ${YT} .hce-yt-watch h2{color:#ff0;font:bold 18px "Comic Sans MS",cursive;text-shadow:2px 2px 0 #f00;text-align:center}
${G} ${YT} .hce-yt-h small{color:#0ff;font:12px "Comic Sans MS",cursive}
${G} ${YT} .hce-yt-card{border:4px ridge #0ff;border-radius:0;padding:6px;background:#000040}
${G} ${YT} .hce-yt-thumb{border-radius:0;border:2px inset #f6f;background:#000}
${G} ${YT} .hce-yt-thumb tw-link{padding:2px 8px}
${G} ${YT} .hce-yt-meta b{color:#0ff;text-decoration:underline}
${G} ${YT} .hce-yt-meta small,${G} ${YT} .hce-yt-views{color:#ff0}
${G} ${YT} .hce-yt-meta em{color:#fff}
${G} ${YT} .hce-yt-player{border-radius:0;border:4px ridge #f0f;background:#000}
${G} ${YT} .hce-yt-line{border-bottom:1px dotted #0ff}
${G} ${YT} .hce-yt-btn{border-radius:0;background:linear-gradient(#c0f,#609);color:#fff;border:2px outset #f6f}
${G} ${YT} .hce-yt-desc{background:#200030;border:4px ridge #0f0;border-radius:0;color:#fff}
${G} ${YT} .hce-yt-desc mark{color:#ff0}
${G} ${YT} .hce-yt-actions tw-link:first-child{background:linear-gradient(#f0f,#909);color:#fff}
${G} ${YT} .hce-yt-offline{background:#200030;border:4px ridge #f00;border-radius:0;color:#fff}
${G} ${YT} .hce-yt-offline b{color:#ff0}
${G} ${YT} .hce-yt-foot{background:transparent;border-top:4px ridge #f0f;color:#0ff;font:11px "Comic Sans MS",cursive;text-align:center}
${G} ${YT} .hce-yt-foot b{color:#ff0}
${G} ${YT} .hce-yt-foot::after{content:" · 🎵 now playing: aphtube.mid · sign my guestbook!";color:#0f0}

${T} ${YT}{font-family:${MONO}}
${T} ${YT} .hce-yt-logo{font-family:${MONO};letter-spacing:.06em;text-transform:uppercase;font-size:16px}
${T} ${YT} .hce-yt-logo i{border-radius:2px}
${T} ${YT} .hce-yt-appbar{border-bottom:1px solid #ff2d6b}
${T} ${YT} .hce-yt-search{border-radius:2px;border:1px solid #ff2d6b;background:#000;color:#ff2d6b;font-family:${MONO};font-size:11px;letter-spacing:.06em;text-transform:uppercase}
${T} ${YT} .hce-yt-search::before{content:"> ";color:#ff2d6b}
${T} ${YT} .hce-yt-railhead,${T} ${YT} .hce-yt-h small,${T} ${YT} .hce-yt-meta small,${T} ${YT} .hce-yt-views,${T} ${YT} .hce-yt-user,${T} ${YT} .hce-yt-foot{font-family:${MONO};font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#4fe3e8}
${T} ${YT} .hce-yt-h,${T} ${YT} .hce-yt-watch h2{font-family:${MONO};letter-spacing:.04em;text-transform:uppercase;color:#fff}
${T} ${YT} .hce-yt-h::before,${T} ${YT} .hce-yt-watch h2::before{content:"// ";color:#ff2d6b}
${T} ${YT} tw-link,${T} ${YT} .hce-yt-btn{border-radius:2px;font-family:${MONO};font-size:11px;letter-spacing:.06em;text-transform:uppercase;border:1px solid #ff2d6b;background:#000;color:#ff2d6b}
${T} ${YT} tw-link:hover,${T} ${YT} .hce-yt-btn:hover{background:#ff2d6b;color:#000}
${T} ${YT} .hce-yt-nav tw-link{border:0;color:#f1f1f1;background:transparent}
${T} ${YT} .hce-yt-nav tw-link:hover{background:#272727;color:#ff2d6b}
${T} ${YT} .hce-yt-actions tw-link:first-child{background:#ff2d6b;color:#000}
${T} ${YT} .hce-yt-card,${T} ${YT} .hce-yt-thumb,${T} ${YT} .hce-yt-player,${T} ${YT} .hce-yt-desc,${T} ${YT} .hce-yt-offline{border-radius:2px}
${T} ${YT} .hce-yt-thumb::after{content:"● REC";position:absolute;left:8px;top:6px;font-family:${MONO};font-size:10px;letter-spacing:.1em;color:#ff2d6b;text-shadow:0 0 6px #ff2d6b;animation:hce-blink 1.2s step-end infinite}
${T} ${YT} .hce-yt-desc{background:#000;border:1px solid #2a2a2e;color:#e8e8e8;font-family:${MONO};font-size:12px}
${T} ${YT} .hce-yt-desc mark{color:#4fe3e8}

${O} ${YT}{background:#0b0518;color:#fdf0ff;font-family:"Segoe UI",system-ui,sans-serif}
${O} ${YT} .hce-yt-appbar{background:linear-gradient(90deg,#1a0838,#3b0f5c 60%,#0b0518);border-bottom:1px solid rgba(255,60,172,.5)}
${O} ${YT} .hce-yt-logo{font:italic 900 20px "Segoe UI",sans-serif;background:linear-gradient(180deg,#fff 0%,#ffd6f0 45%,#ff3cac 50%,#ffe6f4 100%);-webkit-background-clip:text;background-clip:text;color:transparent;letter-spacing:.02em}
${O} ${YT} .hce-yt-logo i{-webkit-text-fill-color:#fff;color:#fff;border-radius:0;background:linear-gradient(90deg,#ff3cac,#ffb347);clip-path:polygon(15% 0,100% 0,85% 100%,0 100%)}
${O} ${YT} .hce-yt-search{border-radius:0;border:1px solid rgba(255,60,172,.5);background:rgba(0,0,0,.35);color:#c9a8e0;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
${O} ${YT} .hce-yt-user,${O} ${YT} .hce-yt-railhead,${O} ${YT} .hce-yt-meta small,${O} ${YT} .hce-yt-views,${O} ${YT} .hce-yt-h small,${O} ${YT} .hce-yt-foot{color:#c9a8e0}
${O} ${YT} .hce-yt-rail{background:rgba(255,255,255,.03);border-right:1px solid rgba(255,60,172,.3)}
${O} ${YT} tw-link,${O} ${YT} .hce-yt-btn{border-radius:0;background:linear-gradient(90deg,#ff3cac,#ffb347);color:#1a0838;font-weight:800;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%);padding:6px 16px}
${O} ${YT} tw-link:hover,${O} ${YT} .hce-yt-btn:hover{background:linear-gradient(90deg,#ffb347,#ff3cac);color:#1a0838}
${O} ${YT} .hce-yt-nav tw-link{background:transparent;color:#fdf0ff;clip-path:none;font-weight:600}
${O} ${YT} .hce-yt-nav tw-link:hover{background:rgba(255,60,172,.2);color:#ffb347}
${O} ${YT} .hce-yt-sub{color:#fdf0ff}
${O} ${YT} .hce-yt-sub i,${O} ${YT} .hce-yt-meta small i,${O} ${YT} .hce-yt-ch i{background:rgba(255,60,172,.25);border:1px solid rgba(255,60,172,.5);color:#fdf0ff}
${O} ${YT} .hce-yt-h,${O} ${YT} .hce-yt-watch h2{font-style:italic;font-weight:900;background:linear-gradient(180deg,#fff 0%,#ffd6f0 45%,#ff3cac 50%,#ffe6f4 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
${O} ${YT} .hce-yt-h small{-webkit-text-fill-color:#c9a8e0}
${O} ${YT} .hce-yt-card{background:rgba(255,255,255,.04);border:1px solid rgba(255,60,172,.35);border-radius:6px;padding:6px;position:relative}
${O} ${YT} .hce-yt-card::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,#ff3cac,#ffb347,#4fe3e8);border-radius:6px 6px 0 0}
${O} ${YT} .hce-yt-thumb{border-radius:4px}
${O} ${YT} .hce-yt-thumb tw-link{clip-path:none;padding:4px 9px}
${O} ${YT} .hce-yt-meta b{color:#fdf0ff}
${O} ${YT} .hce-yt-meta em{color:#c9a8e0}
${O} ${YT} .hce-yt-player{border-radius:6px;border:1px solid rgba(255,60,172,.5);box-shadow:0 0 30px rgba(255,60,172,.25)}
${O} ${YT} .hce-yt-line{border-bottom:1px solid rgba(255,60,172,.3)}
${O} ${YT} .hce-yt-desc,${O} ${YT} .hce-yt-offline{background:rgba(255,255,255,.04);border:1px solid rgba(255,60,172,.35);border-radius:6px;color:#fdf0ff}
${O} ${YT} .hce-yt-desc mark{color:#ffb347}
${O} ${YT} .hce-yt-actions tw-link:first-child{background:linear-gradient(90deg,#4fe3e8,#ff3cac);color:#1a0838}
${O} ${YT} .hce-yt-foot{border-top:1px solid rgba(255,60,172,.3);background:linear-gradient(0deg,rgba(255,60,172,.12),transparent)}
${O} ${YT} .hce-yt-foot b{color:#ffb347}

${A} ${YT}{background:linear-gradient(180deg,#bfe6ff 0%,#e6f6ff 45%,#f7fcff 100%);color:#12324a;font-family:"Segoe UI","Trebuchet MS",system-ui,sans-serif}
${A} ${YT} .hce-yt-appbar{background:linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,255,255,.4));border-bottom:1px solid rgba(255,255,255,.95);box-shadow:0 4px 18px rgba(40,120,200,.15)}
${A} ${YT} .hce-yt-logo{color:#0b4f8a;text-shadow:0 1px 0 #fff;font-weight:800}
${A} ${YT} .hce-yt-logo i{border-radius:50%;width:24px;height:24px;background:radial-gradient(circle at 35% 30%,#fff,#ff8ac8 40%,#e4007c);color:#fff;box-shadow:0 4px 10px rgba(228,0,124,.35),inset 0 -6px 10px rgba(0,0,0,.15)}
${A} ${YT} .hce-yt-search{background:#fff;border:1px solid #b9d6ee;color:#3b7fb5;box-shadow:inset 0 2px 4px rgba(40,120,200,.12)}
${A} ${YT} .hce-yt-user,${A} ${YT} .hce-yt-railhead,${A} ${YT} .hce-yt-meta small,${A} ${YT} .hce-yt-views,${A} ${YT} .hce-yt-h small,${A} ${YT} .hce-yt-foot{color:#3b7fb5}
${A} ${YT} .hce-yt-rail{background:${AERO_GLASS};border-right:1px solid rgba(255,255,255,.95)}
${A} ${YT} tw-link,${A} ${YT} .hce-yt-btn{background:${AERO_GREEN};color:#fff;border:1px solid #1a8a35;border-radius:999px;text-shadow:0 1px 1px rgba(0,0,0,.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 2px 6px rgba(20,100,40,.25)}
${A} ${YT} tw-link:hover,${A} ${YT} .hce-yt-btn:hover{background:linear-gradient(180deg,#b6f5c8,#3ecf64 50%,#1fa848 51%,#7fe89d);color:#fff}
${A} ${YT} .hce-yt-nav tw-link{background:transparent;color:#0b4f8a;border:0;box-shadow:none;text-shadow:none;border-radius:8px}
${A} ${YT} .hce-yt-nav tw-link:hover{background:rgba(255,255,255,.7);color:#0b4f8a}
${A} ${YT} .hce-yt-sub{color:#12324a}
${A} ${YT} .hce-yt-sub i,${A} ${YT} .hce-yt-meta small i,${A} ${YT} .hce-yt-ch i{background:#fff;border:1px solid #b9d6ee;color:#0b4f8a}
${A} ${YT} .hce-yt-h,${A} ${YT} .hce-yt-watch h2{color:#0b4f8a;text-shadow:0 1px 0 #fff}
${A} ${YT} .hce-yt-card{background:${AERO_GLASS};border:1px solid rgba(255,255,255,.95);border-radius:14px;padding:8px;box-shadow:0 10px 30px rgba(40,120,200,.15),inset 0 1px 0 #fff}
${A} ${YT} .hce-yt-thumb{border-radius:10px;border:1px solid rgba(120,180,230,.5)}
${A} ${YT} .hce-yt-thumb tw-link{padding:3px 9px}
${A} ${YT} .hce-yt-meta b{color:#0b4f8a}
${A} ${YT} .hce-yt-meta em{color:#12324a}
${A} ${YT} .hce-yt-player{border-radius:14px;border:1px solid rgba(255,255,255,.95);box-shadow:0 10px 30px rgba(40,120,200,.2)}
${A} ${YT} .hce-yt-line{border-bottom:1px solid rgba(120,180,230,.4)}
${A} ${YT} .hce-yt-desc,${A} ${YT} .hce-yt-offline{background:${AERO_GLASS};border:1px solid rgba(255,255,255,.95);border-radius:14px;color:#12324a;box-shadow:inset 0 1px 0 #fff}
${A} ${YT} .hce-yt-desc mark{color:#0b4f8a;font-weight:700}
${A} ${YT} .hce-yt-actions tw-link:first-child{background:${AERO_BTN};border-color:#0d6ec2}
${A} ${YT} .hce-yt-offline b{color:#0b4f8a}
${A} ${YT} .hce-yt-foot{border-top:1px solid rgba(255,255,255,.95);background:rgba(255,255,255,.35)}
${A} ${YT} .hce-yt-foot b{color:#0b4f8a}
`;
    /* the light pass for apps that are not ours (X-Fans, Backpage, Frontpage, Foam, the Loose Ends
       mail behind Eudora): page ground, type, buttons and inputs follow the look, their layouts and
       panels stay theirs. Each takes a root the app itself owns, so a mod update that renames
       internals costs nothing but the look. */
    const XF = "#scrollable-content[data-hce-site=xfans] #xf2-app", BP = "#scrollable-content[data-hce-site=backpage] .bp-app", FP = "#scrollable-content[data-hce-site=frontpage] tw-hook[name=screen]", FM = "#scrollable-content .xcl-fin-root", LE = "#scrollable-content[data-hce-app=eudora] #xcl-le-mail";
    const THIRD = [XF, BP, FP, FM, LE];
    function each(prefix, suffix, decl) { return THIRD.map(function (r) { return prefix + " " + r + (suffix || ""); }).join(",") + "{" + decl + "}"; }
    const CSS_3P = `
${each(R, "", "font-family:Verdana,Arial,sans-serif;font-size:12px")}
${each(R, " tw-link", "border-radius:0!important;background:#c0c0c0!important;color:#000!important;border:2px outset #fff!important;font:bold 11px Verdana,sans-serif!important;padding:2px 9px!important;text-shadow:none!important;box-shadow:none!important")}
${each(R, " tw-link:hover", "background:#d4d0c8!important;color:#000!important")}
${each(R, " input", "border-radius:0!important;border:2px inset #fff!important;background:#fff!important;color:#000!important;font:12px 'Courier New',monospace!important;box-shadow:none!important")}
${R} ${LE},${R} ${FM}{background:#c0c0c0;color:#000}
${R} ${LE} .le-title{background:#000080;color:#fff;font:bold 12px Verdana,sans-serif}
${R} ${LE} .le-toolbar,${R} ${LE} .le-status{background:#c0c0c0;color:#000;border-top:1px solid #808080;border-bottom:1px solid #fff}
${R} ${LE} .le-list-pane,${R} ${LE} .le-panes>tw-hook{background:#fff;color:#000;border:2px inset #fff}
${R} ${LE} .le-fineprint{color:#444;font:10px Verdana,sans-serif}
${R} ${XF} .xf2-appbar,${R} ${BP} .bp-head{font-family:Verdana,Arial,sans-serif}

${each(C, "", "font-family:Arial,Helvetica,sans-serif;font-size:11px")}
${each(C, " tw-link", "border-radius:0!important;background:#e6e6e6!important;color:#000!important;border:1px solid #999!important;font:11px Arial,sans-serif!important;padding:2px 8px!important;text-shadow:none!important;box-shadow:none!important")}
${each(C, " tw-link:hover", "background:#dde6f0!important;color:#000!important")}
${each(C, " input", "border-radius:0!important;border:1px solid #999!important;background:#fff!important;color:#000!important;font:11px Arial,sans-serif!important;box-shadow:none!important")}
${C} ${LE},${C} ${FM}{background:#f4f4f4;color:#000}
${C} ${LE} .le-title{background:#003366;color:#fff;font:bold 12px Arial,sans-serif;border-bottom:3px solid #6699cc}
${C} ${LE} .le-toolbar,${C} ${LE} .le-status{background:#dde6f0;color:#003366;border:1px solid #b8cce4}
${C} ${LE} .le-list-pane,${C} ${LE} .le-panes>tw-hook{background:#fff;color:#000;border:1px solid #999}
${C} ${LE} .le-fineprint{color:#333;font:10px Arial,sans-serif}

${each(G, "", "font-family:'Comic Sans MS','Comic Neue',cursive;font-size:13px")}
${each(G, " tw-link", "border-radius:0!important;background:linear-gradient(#c0f,#609)!important;color:#fff!important;border:2px outset #f6f!important;font:bold 12px 'Comic Sans MS',cursive!important;padding:3px 10px!important;text-shadow:1px 1px 0 #000!important;box-shadow:none!important")}
${each(G, " tw-link:hover", "background:linear-gradient(#f6f,#c0f)!important;color:#ff0!important")}
${each(G, " input", "border-radius:0!important;border:2px inset #f6f!important;background:#200030!important;color:#f6f!important;font:12px 'Courier New',monospace!important")}
${G} ${LE},${G} ${FM}{background:#000040;color:#fff}
${G} ${LE} .le-title{background:#800080;color:#ff0;font:bold 14px 'Comic Sans MS',cursive;border:4px ridge #f0f}
${G} ${LE} .le-toolbar,${G} ${LE} .le-status{background:#200030;color:#0ff;border:1px dotted #0ff}
${G} ${LE} .le-list-pane,${G} ${LE} .le-panes>tw-hook{background:#000040;color:#fff;border:4px ridge #0ff}
${G} ${LE} .le-fineprint{color:#0ff}

${each(T, "", "font-family:" + MONO.replace(/"/g, "'"))}
${each(T, " tw-link", "border-radius:2px!important;background:#000!important;color:#ff4fa3!important;border:1px solid #ff4fa3!important;font-family:" + MONO.replace(/"/g, "'") + "!important;font-size:11px!important;letter-spacing:.06em!important;text-transform:uppercase!important;text-shadow:none!important;box-shadow:none!important")}
${each(T, " tw-link:hover", "background:#ff4fa3!important;color:#000!important")}
${each(T, " input", "border-radius:2px!important;border:1px solid #ff4fa3!important;background:#000!important;color:#ff4fa3!important;font-family:" + MONO.replace(/"/g, "'") + "!important")}
${T} ${LE} .le-title{font-family:${MONO};letter-spacing:.06em;text-transform:uppercase}

${each(O, "", "font-family:'Segoe UI',system-ui,sans-serif")}
${each(O, " tw-link", "border-radius:0!important;background:linear-gradient(90deg,#ff3cac,#ffb347)!important;color:#1a0838!important;border:0!important;font-weight:800!important;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%);padding:6px 16px!important;text-shadow:none!important;box-shadow:none!important")}
${each(O, " tw-link:hover", "background:linear-gradient(90deg,#ffb347,#ff3cac)!important;color:#1a0838!important")}
${each(O, " input", "border-radius:0!important;border:1px solid rgba(255,60,172,.5)!important;background:rgba(0,0,0,.35)!important;color:#fdf0ff!important")}
${O} ${LE},${O} ${FM}{background:#0b0518;color:#fdf0ff}
${O} ${LE} .le-title{background:linear-gradient(90deg,#1a0838,#3b0f5c 60%,#0b0518);color:#ffb347;font-style:italic;font-weight:900;border-bottom:1px solid rgba(255,60,172,.5)}
${O} ${LE} .le-toolbar,${O} ${LE} .le-status{background:rgba(255,255,255,.04);color:#c9a8e0;border:1px solid rgba(255,60,172,.3)}
${O} ${LE} .le-list-pane,${O} ${LE} .le-panes>tw-hook{background:rgba(255,255,255,.04);border:1px solid rgba(255,60,172,.35);color:#fdf0ff}

${each(A, "", "font-family:'Segoe UI','Trebuchet MS',system-ui,sans-serif")}
${each(A, " tw-link", "border-radius:999px!important;background:" + AERO_GREEN + "!important;color:#fff!important;border:1px solid #1a8a35!important;text-shadow:0 1px 1px rgba(0,0,0,.3)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 2px 6px rgba(20,100,40,.25)!important")}
${each(A, " tw-link:hover", "background:linear-gradient(180deg,#b6f5c8,#3ecf64 50%,#1fa848 51%,#7fe89d)!important;color:#fff!important")}
${each(A, " input", "border-radius:8px!important;border:1px solid #b9d6ee!important;background:#fff!important;color:#12324a!important;box-shadow:inset 0 2px 4px rgba(40,120,200,.12)!important")}
${A} ${LE},${A} ${FM}{background:linear-gradient(180deg,#bfe6ff 0%,#e6f6ff 45%,#f7fcff 100%);color:#12324a}
${A} ${LE} .le-title{background:linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,255,255,.4));color:#0b4f8a;text-shadow:0 1px 0 #fff;border-bottom:1px solid rgba(255,255,255,.95)}
${A} ${LE} .le-toolbar,${A} ${LE} .le-status{background:rgba(255,255,255,.5);color:#3b7fb5;border:1px solid rgba(255,255,255,.95)}
${A} ${LE} .le-list-pane,${A} ${LE} .le-panes>tw-hook{background:${AERO_GLASS};border:1px solid rgba(255,255,255,.95);border-radius:14px;color:#12324a}
${A} ${LE} .le-fineprint{color:#3b7fb5}
`;
    /* the Media Player's playback UI under each look: title bar, control strip, buttons, the
       scrubber (a native range, drawn with the webkit track/thumb pseudo-elements), the time
       readout and the "now playing" bar under the player */
    const PL = "#scrollable-content[data-hce-app=media] .hce-player", TB = "#scrollable-content[data-hce-app=media] .hce-fb.tb";
    function range(prefix, track, thumb, height, radius) {
      return prefix + " .ctl input[type=range]{-webkit-appearance:none;appearance:none;height:" + height + "px;background:transparent;accent-color:auto}" +
        prefix + " .ctl input[type=range]::-webkit-slider-runnable-track{height:" + height + "px;border-radius:" + radius + ";" + track + "}" +
        prefix + " .ctl input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;" + thumb + "}" +
        prefix + " .ctl input[type=range]::-moz-range-track{height:" + height + "px;border-radius:" + radius + ";" + track + "}" +
        prefix + " .ctl input[type=range]::-moz-range-thumb{" + thumb + "}";
    }
    const CSS_PL = `
${R} ${PL}{background:#000;color:#000;font:12px Verdana,Arial,sans-serif}
${R} ${PL} .pt{background:#000080;color:#fff;border-bottom:2px solid #c0c0c0;font:bold 11px Verdana,sans-serif;height:24px}
${R} ${PL} .pt small{color:#c0c0c0;font-family:"Courier New",monospace}
${R} ${PL} .stage{background:#000;border:2px inset #fff}
${R} ${PL} .ctl{background:#c0c0c0;border-top:2px outset #fff;height:40px}
${R} ${PL} .ctl .pb{border-radius:0;background:#c0c0c0;border:2px outset #fff;color:#000;width:26px;height:22px;font-size:12px}
${R} ${PL} .ctl .pb:hover{background:#d4d0c8}
${R} ${PL} .ctl .pb:active{border-style:inset}
${R} ${PL} .ctl .tm{color:#000;background:#fff;border:2px inset #fff;font:11px "Courier New",monospace;padding:2px 6px}
${range(R + " " + PL, "background:#e4e4e4;border:1px solid #808080;box-shadow:inset 1px 1px 0 #404040,inset -1px -1px 0 #fff", "width:12px;height:22px;margin-top:-6px;border-radius:0;background:#c0c0c0;border:1px solid #404040;box-shadow:inset 1px 1px 0 #fff,inset -1px -1px 0 #808080;cursor:pointer", 12, "0")}
${R} ${TB}{background:#c0c0c0;border-top:2px outset #fff;color:#000}
${R} ${TB} .st p{color:#000;font:italic 12px Verdana,sans-serif}

${C} ${PL}{background:#000;color:#000;font:11px Arial,sans-serif}
${C} ${PL} .pt{background:#003366;color:#fff;border-bottom:3px solid #6699cc;font:bold 11px Arial,sans-serif;height:26px}
${C} ${PL} .pt small{color:#b8cce4;font-family:Arial,sans-serif}
${C} ${PL} .stage{background:#000;border:1px solid #666}
${C} ${PL} .ctl{background:#dde6f0;border-top:1px solid #999;height:38px}
${C} ${PL} .ctl .pb{border-radius:0;background:#e6e6e6;border:1px solid #999;color:#000;width:26px;height:22px;font-size:12px}
${C} ${PL} .ctl .pb:hover{background:#fff}
${C} ${PL} .ctl .tm{color:#003366;font:11px Arial,sans-serif}
${range(C + " " + PL, "background:linear-gradient(180deg,#e8eef5,#c9d6e6);border:1px solid #666;box-shadow:inset 1px 1px 0 #999", "width:10px;height:18px;margin-top:-5px;border-radius:0;background:#003366;border:1px solid #001a33;cursor:pointer", 10, "0")}
${C} ${TB}{background:#f4f4f4;border-top:1px solid #999;color:#000}
${C} ${TB} .st p{color:#333;font:italic 11px Arial,sans-serif}

${G} ${PL}{background:#000010;color:#fff;font:13px "Comic Sans MS","Comic Neue",cursive}
${G} ${PL} .pt{background:#800080;color:#ff0;border-bottom:4px ridge #f0f;font:bold 13px "Comic Sans MS",cursive;height:auto;padding:4px 12px}
${G} ${PL} .pt small{color:#0ff;font-family:"Courier New",monospace}
${G} ${PL} .stage{background:#000;border:4px ridge #0ff}
${G} ${PL} .ctl{background:#200030;border-top:4px ridge #f0f;height:46px}
${G} ${PL} .ctl .pb{border-radius:0;background:linear-gradient(#c0f,#609);border:2px outset #f6f;color:#fff;width:28px;height:26px;text-shadow:1px 1px 0 #000}
${G} ${PL} .ctl .pb:hover{background:linear-gradient(#f6f,#c0f);color:#ff0}
${G} ${PL} .ctl .tm{color:#ff0;font:12px "Courier New",monospace;text-shadow:1px 1px 0 #f00}
${range(G + " " + PL, "background:" + RAINBOW + ";border:2px inset #f6f;box-shadow:none", "width:16px;height:22px;margin-top:-7px;border-radius:0;background:linear-gradient(#c0f,#609);border:2px outset #f6f;cursor:pointer", 10, "0")}
${G} ${TB}{background:#200030;border-top:4px ridge #0ff;color:#fff}
${G} ${TB} .st p{color:#0ff;font:italic 12px "Comic Sans MS",cursive}

${T} ${PL}{font-family:${MONO}}
${T} ${PL} .pt{background:#000;border-bottom:1px solid #ff4fa3;font-family:${MONO};font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#ff4fa3}
${T} ${PL} .pt b::before{content:"> PLAY ";color:#4fe3e8}
${T} ${PL} .pt small{color:#4fe3e8}
${T} ${PL} .ctl{background:#000;border-top:1px solid #ff4fa3}
${T} ${PL} .ctl .pb{border-radius:2px;border:1px solid #ff4fa3;color:#ff4fa3;background:#000;font-size:12px}
${T} ${PL} .ctl .pb:hover{background:#ff4fa3;color:#000}
${T} ${PL} .ctl .tm{color:#4fe3e8;font-family:${MONO}}
${range(T + " " + PL, "background:#1a0a12;border:1px solid #ff4fa3;box-shadow:0 0 8px rgba(255,79,163,.35) inset", "width:8px;height:18px;margin-top:-5px;border-radius:1px;background:#ff4fa3;border:0;box-shadow:0 0 10px #ff4fa3;cursor:pointer", 10, "1px")}
${T} ${TB}{background:#000;border-top:1px solid #ff4fa3}
${T} ${TB} .st p{color:#4fe3e8;font-family:${MONO};font-size:11px;letter-spacing:.06em;text-transform:uppercase;font-style:normal}

${O} ${PL}{font-family:"Segoe UI",system-ui,sans-serif;color:#fdf0ff}
${O} ${PL} .pt{background:linear-gradient(90deg,#1a0838,#3b0f5c 60%,#0b0518);border-bottom:1px solid rgba(255,60,172,.5);color:#ffb347;font-style:italic;font-weight:800}
${O} ${PL} .pt small{color:#c9a8e0}
${O} ${PL} .stage{background:#0b0518}
${O} ${PL} .ctl{background:linear-gradient(0deg,rgba(255,60,172,.15),rgba(11,5,24,.9));border-top:1px solid rgba(255,60,172,.5)}
${O} ${PL} .ctl .pb{border-radius:0;background:linear-gradient(90deg,#ff3cac,#ffb347);color:#1a0838;clip-path:polygon(20% 0,100% 0,80% 100%,0 100%);width:34px}
${O} ${PL} .ctl .pb:hover{background:linear-gradient(90deg,#ffb347,#ff3cac)}
${O} ${PL} .ctl .tm{color:#ffb347;font-family:"Segoe UI",sans-serif;font-style:italic;font-weight:700}
${range(O + " " + PL, "background:linear-gradient(90deg,#ff3cac,#ffb347);box-shadow:0 0 12px rgba(255,60,172,.5);border:0", "width:14px;height:20px;margin-top:-7px;border-radius:0;background:#fdf0ff;border:0;clip-path:polygon(25% 0,100% 0,75% 100%,0 100%);box-shadow:0 0 10px #fff;cursor:pointer", 6, "0")}
${O} ${TB}{background:rgba(255,255,255,.04);border-top:1px solid rgba(255,60,172,.3);color:#fdf0ff}
${O} ${TB} .st p{color:#c9a8e0}

${A} ${PL}{font-family:"Segoe UI","Trebuchet MS",system-ui,sans-serif;color:#12324a;background:linear-gradient(180deg,#bfe6ff 0%,#e6f6ff 45%,#f7fcff 100%)}
${A} ${PL} .pt{background:linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,255,255,.4));border-bottom:1px solid rgba(255,255,255,.95);color:#0b4f8a;text-shadow:0 1px 0 #fff;font-weight:700}
${A} ${PL} .pt small{color:#3b7fb5}
${A} ${PL} .stage{background:#0b1f33;border-radius:0}
${A} ${PL} .ctl{background:linear-gradient(180deg,rgba(255,255,255,.85),rgba(230,244,255,.6));border-top:1px solid rgba(255,255,255,.95);box-shadow:inset 0 1px 0 #fff}
${A} ${PL} .ctl .pb{border-radius:50%;background:${AERO_BTN};color:#fff;border:1px solid #0d6ec2;text-shadow:0 1px 1px rgba(0,0,0,.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 2px 6px rgba(40,120,200,.25)}
${A} ${PL} .ctl .pb:hover{background:linear-gradient(180deg,#a0dcff,#2f9ff0 50%,#1a80d4 51%,#66c2ff)}
${A} ${PL} .ctl .tm{color:#0b4f8a;font-family:"Segoe UI",sans-serif;font-weight:600}
${range(A + " " + PL, "background:linear-gradient(180deg,#8fd0ff,#2f9ff0 50%,#1a80d4 51%,#66c2ff);border:1px solid #0d6ec2;box-shadow:inset 0 1px 0 rgba(255,255,255,.6)", "width:18px;height:18px;margin-top:-5px;border-radius:50%;background:" + AERO_GREEN + ";border:1px solid #1a8a35;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 2px 5px rgba(20,100,40,.3);cursor:pointer", 10, "999px")}
${A} ${TB}{background:rgba(255,255,255,.5);border-top:1px solid rgba(255,255,255,.95);color:#12324a}
${A} ${TB} .st p{color:#3b7fb5}
`;
    const CSS = "@keyframes hce-blink{50%{opacity:0}}\n" + CSS_R98 + CSS_RC + CSS_RG + CSS_HG + CSS_HO + CSS_HA + CSS_XB + CSS_SE + CSS_WK + CSS_FIX + CSS_YT + CSS_3P + CSS_PL;
    function injectStyle() {
      if (document.getElementById("hce-looks-style")) { return; }
      const s = document.createElement("style"); s.id = "hce-looks-style"; s.textContent = CSS; document.head.appendChild(s);
    }
    injectStyle();
    document.addEventListener("DOMContentLoaded", injectStyle);
    ROOT.HCE_LOOKS = Object.freeze({ css: CSS, reinject: function () { const s = document.getElementById("hce-looks-style"); if (s) { s.remove(); } injectStyle(); } });
  } catch (e) {
    try { console.error("[hce-looks] failed to load", e); } catch (err) {}
  }
})();
