;/* Home Computer Expanded: the information sites (DESIGN.md 4.9).

   X-Press Delivery (tracking and the courier job), Summer City Farms and the Summer City Animal
   Shelter are twee pages on the pharmacy's page bones (`.hce-rx`); this file carries their skins
   and one piece of behaviour: the Farms wallpaper wall, which lists the -Media pack's farms set
   from the frame's own catalogue and sets the desktop wallpaper through HCE.setWallpaper. */
(function () {
  "use strict";
  try {
    const ROOT = window;
    const CSS = `
/* X-Press: courier white, ink black, one orange */
.hce-rx.hce-xp{background:#f6f7f9;color:#14161f}
.hce-rx.hce-xp .hce-rx-logo i{background:#ff5a1f;color:#fff;font-family:Impact,"Arial Black",sans-serif;box-shadow:0 6px 16px rgba(255,90,31,.35)}
.hce-rx.hce-xp .hce-rx-logo{font-family:Impact,"Arial Black",sans-serif;font-weight:400;letter-spacing:.06em;text-transform:uppercase}
.hce-rx.hce-xp .hce-rx-logo small{font-family:system-ui,"Segoe UI",sans-serif;text-transform:none;letter-spacing:.02em;font-weight:600}
.hce-rx.hce-xp tw-link:hover{background:#ff5a1f}
.hce-rx.hce-xp .hce-rx-nav{gap:8px}
.hce-rx.hce-xp .hce-rx-nav tw-link{padding:6px 12px;border:1px solid #dfe2ee;background:#fff;color:#5d6078;font-size:12.5px;font-weight:600;border-radius:999px;display:inline-block;text-shadow:none;box-shadow:none}
.hce-rx.hce-xp .hce-rx-nav .hce-rx-tab-on{display:inline-block;padding:6px 12px;border-radius:999px;font-size:12.5px;font-weight:600;background:#14161f;color:#fff;border:1px solid #14161f}
.hce-rx.hce-xp .hce-rx-nav tw-hook,.hce-rx.hce-xp .hce-rx-nav tw-expression{display:contents}
.hce-rx.hce-xp .hce-rx-price span,.hce-rx.hce-xp .hce-rx-added{color:#ff5a1f}
.hce-xp-hero{position:relative;border-radius:16px;overflow:hidden;min-height:130px;margin:4px 0 16px;background:#14161f;border:1px solid #14161f}
.hce-xp-hero::after{content:"";position:absolute;right:-40px;top:-40px;width:260px;height:260px;border-radius:50%;background:#ff5a1f;opacity:.9}
.hce-xp-hero>div{position:relative;z-index:1;padding:24px 26px;max-width:62%}
.hce-xp-hero .hce-rx-eyebrow{color:#ff5a1f}
.hce-xp-hero h2{margin:6px 0 8px;font-size:26px;line-height:1.1;color:#fff;font-family:Impact,"Arial Black",sans-serif;font-weight:400;letter-spacing:.04em;text-transform:uppercase;text-shadow:none;text-align:left}
.hce-xp-hero p{margin:0;color:#c9cbd6;font-size:13px;max-width:56ch}
.hce-xp-parcel{background:#fff;border:1px solid #dfe2ee;border-radius:14px;padding:14px 16px;margin-bottom:12px}
.hce-xp-head{display:grid;grid-template-columns:auto 1fr auto;gap:4px 16px;align-items:baseline;margin-bottom:12px}
.hce-xp-head .id{font-family:ui-monospace,Consolas,monospace;font-weight:700;font-size:15px}
.hce-xp-head .from{color:#5d6078;font-size:12.5px}
.hce-xp-head .lines{grid-column:1/3;font-size:13px;color:#14161f}
.hce-xp-head .paid{grid-column:3;grid-row:1/3;font-family:ui-monospace,Consolas,monospace;font-weight:600;font-size:15px;align-self:start}
.hce-xp-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.hce-xp-steps li{position:relative;padding:10px 12px 10px 34px;border-radius:10px;background:#f1f2f8;border:1px solid transparent;display:flex;flex-direction:column;gap:2px}
.hce-xp-steps li::before{content:"";position:absolute;left:12px;top:14px;width:12px;height:12px;border-radius:50%;background:#c9cbd6}
.hce-xp-steps li b{font-size:13px}
.hce-xp-steps li span{font-size:12px;color:#5d6078}
.hce-xp-steps li.done::before{background:#14161f}
.hce-xp-steps li.now{background:#fff1ea;border-color:#ffb08f}
.hce-xp-steps li.now::before{background:#ff5a1f;box-shadow:0 0 0 4px rgba(255,90,31,.2)}
.hce-xp-facts{grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-bottom:14px}
.hce-xp-ranks{display:flex;flex-direction:column;gap:8px;margin-bottom:14px}
.hce-xp-rank{display:grid;grid-template-columns:150px 1fr 110px 90px 110px;gap:4px 14px;align-items:center;background:#fff;border:1px solid #dfe2ee;border-radius:12px;padding:10px 14px}
.hce-xp-rank b{font-size:14px}
.hce-xp-rank .perk{color:#5d6078;font-size:12.5px}
.hce-xp-rank .num{font-family:ui-monospace,Consolas,monospace;font-size:12.5px;text-align:right;white-space:nowrap}
@media (max-width:900px){.hce-xp-rank{grid-template-columns:1fr 1fr;} .hce-xp-rank .perk{grid-column:1/3}}
/* Summer City Farms: sunlit cream, pasture green, a strip of cow print */
/* Job Board: a cork noticeboard, cream index cards on pins */
.hce-rx.hce-jb{background:#c9a26b;background-image:radial-gradient(rgba(0,0,0,.08) 1px,transparent 1.5px),radial-gradient(rgba(255,255,255,.12) 1px,transparent 1.5px);background-size:9px 9px,13px 13px;background-position:0 0,4px 6px;color:#2b2418}
.hce-rx.hce-jb .hce-rx-appbar{background:#3b2a1a;border-bottom:4px solid #2a1c10;color:#f3e7cf}
.hce-rx.hce-jb .hce-rx-logo{color:#f3e7cf}
.hce-rx.hce-jb .hce-rx-logo i{background:#e4433b;box-shadow:0 6px 16px rgba(228,67,59,.35)}
.hce-rx.hce-jb .hce-rx-logo small{color:#d6c3a3}
.hce-rx.hce-jb .hce-rx-nav tw-link{color:#d6c3a3}
.hce-rx.hce-jb .hce-rx-nav tw-link:hover{color:#fff;border-color:#8a6a45}
.hce-rx.hce-jb .hce-rx-tab-on{background:#f3e7cf;color:#3b2a1a}
.hce-rx.hce-jb .hce-rx-foot{background:#3b2a1a;color:#d6c3a3;border-top:0}
html .hce-rx.hce-jb .hce-rx-appbar::after{background:#2a1c10}
.hce-jb-hero{position:relative;background:#f7efdc;border:1px solid #d8c7a4;padding:18px 22px;margin:8px 0 18px;transform:rotate(-.6deg);box-shadow:0 8px 18px rgba(40,25,10,.22)}
.hce-jb-hero::before{content:"";position:absolute;left:50%;top:-8px;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff7b72,#b8231a 70%);box-shadow:0 2px 3px rgba(0,0,0,.4);transform:translateX(-50%)}
.hce-jb-hero{color:#2b2418}
.hce-jb-hero .hce-rx-eyebrow{color:inherit;opacity:.7}
.hce-jb-hero h2{margin:6px 0 8px;font:700 22px/1.15 Georgia,"Times New Roman",serif;color:inherit;text-shadow:none;text-align:left;max-width:34ch}
.hce-jb-hero p{margin:0;color:inherit;opacity:.8;font-size:13px}
.hce-jb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:18px 16px;margin-bottom:22px}
.hce-jb-card{position:relative;background:#fbf5e6;border:1px solid #d8c7a4;padding:16px 16px 12px;box-shadow:0 6px 14px rgba(40,25,10,.22);font-size:13px;color:#2b2418;background-image:repeating-linear-gradient(180deg,transparent 0 23px,rgba(120,90,60,.12) 23px 24px);background-position:0 14px}
.hce-jb-card:nth-child(3n+1){transform:rotate(-.8deg)}
.hce-jb-card:nth-child(3n+2){transform:rotate(.5deg)}
.hce-jb-card:nth-child(3n){transform:rotate(-.3deg)}
.hce-jb-pin{position:absolute;left:50%;top:-7px;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#8fd3ff,#1f6fb0 70%);box-shadow:0 2px 3px rgba(0,0,0,.4);transform:translateX(-50%)}
.hce-jb-card:nth-child(2n) .hce-jb-pin{background:radial-gradient(circle at 35% 35%,#ffe58a,#c99a12 70%)}
.hce-jb-card:nth-child(3n) .hce-jb-pin{background:radial-gradient(circle at 35% 35%,#ff9b93,#b8231a 70%)}
.hce-jb-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin-bottom:6px}
.hce-jb-head b{font:700 16px Georgia,"Times New Roman",serif;color:inherit}
.hce-jb-head em{font-style:normal;color:inherit;opacity:.7;font-size:12px;letter-spacing:.04em}
.hce-jb-badge{margin-left:auto;font-style:normal;font-size:10px;letter-spacing:.14em;text-transform:uppercase;padding:2px 8px;border:1px solid #8a6a45;color:#5b4a34;background:#f3e7cf;transform:rotate(-2deg)}
.hce-jb-badge.hired{border-color:#2f7a3a;color:#fff;background:#2f7a3a}
.hce-jb-badge.applied,.hce-jb-badge.training{border-color:#b8860b;color:#3b2a1a;background:#ffe58a}
.hce-jb-badge.rejected,.hce-jb-badge.fired{border-color:#b8231a;color:#fff;background:#b8231a}
.hce-jb-badge.note{border-color:#1f6fb0;color:#fff;background:#1f6fb0;text-transform:none;letter-spacing:.02em}
.hce-jb-card:has(.hce-jb-badge.hired){border-color:#2f7a3a;box-shadow:0 6px 14px rgba(40,25,10,.22),inset 0 0 0 2px rgba(47,122,58,.25)}
.hce-jb-blurb{margin:0 0 8px;color:inherit;line-height:1.5;font-style:italic}
.hce-jb-facts{display:grid;grid-template-columns:auto minmax(0,1fr);gap:3px 10px;margin:0;font-size:12.5px}
.hce-jb-facts dt{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:inherit;opacity:.65;padding-top:2px}
.hce-jb-facts dd{margin:0;color:inherit}
.hce-rx.hce-sf{background:#fbf7ea;color:#2b2418}
.hce-rx.hce-sf .hce-rx-appbar{background:#fffdf5;border-bottom-color:#e6dcc4}
.hce-rx.hce-sf .hce-rx-logo i{background:#fff;color:#2b2418;border:2px solid #2b2418;box-shadow:none;font-size:18px}
.hce-rx.hce-sf .hce-rx-logo{font-family:"Trebuchet MS","Segoe UI",sans-serif;font-weight:800}
.hce-rx.hce-sf .hce-rx-logo small{color:#7a6f57}
.hce-rx.hce-sf tw-link{background:#2b2418;color:#fbf7ea}
.hce-rx.hce-sf tw-link:hover{background:#6a8f3c;color:#fff}
.hce-rx.hce-sf .hce-rx-nav{gap:8px;flex-wrap:wrap}
.hce-rx.hce-sf .hce-rx-nav tw-link{padding:6px 12px;border:1px solid #e6dcc4;background:#fffdf5;color:#7a6f57;font-size:12.5px;font-weight:600;border-radius:999px;display:inline-block;text-shadow:none;box-shadow:none}
.hce-rx.hce-sf .hce-rx-nav .hce-rx-tab-on{display:inline-block;padding:6px 12px;border-radius:999px;font-size:12.5px;font-weight:600;background:#6a8f3c;color:#fff;border:1px solid #6a8f3c}
.hce-rx.hce-sf .hce-rx-nav tw-hook,.hce-rx.hce-sf .hce-rx-nav tw-expression{display:contents}
.hce-rx.hce-sf .hce-rx-foot{border-top-color:#e6dcc4;color:#7a6f57}
.hce-rx.hce-sf .hce-rx-h{color:#2b2418}
.hce-rx.hce-sf .hce-rx-h small,.hce-rx.hce-sf .hce-rx-muted,.hce-rx.hce-sf .hce-rx-eyebrow,.hce-rx.hce-sf .hce-rx-fact span{color:#7a6f57}
.hce-rx.hce-sf .hce-rx-fact{background:#fffdf5;border-color:#e6dcc4}
.hce-sf-hero{position:relative;border-radius:16px;overflow:hidden;min-height:140px;margin:4px 0 16px;background:#fffdf5;border:1px solid #e6dcc4}
.hce-sf-hero::before{content:"";position:absolute;right:0;top:0;bottom:0;width:34%;background-color:#fff;background-image:radial-gradient(ellipse 60px 40px at 20% 30%,#151515 98%,transparent 100%),radial-gradient(ellipse 70px 55px at 70% 65%,#151515 98%,transparent 100%),radial-gradient(ellipse 45px 60px at 85% 15%,#151515 98%,transparent 100%),radial-gradient(ellipse 55px 35px at 40% 85%,#151515 98%,transparent 100%),radial-gradient(ellipse 30px 30px at 10% 80%,#151515 98%,transparent 100%);border-left:1px solid #e6dcc4}
.hce-sf-hero>div{position:relative;padding:24px 26px;max-width:64%}
.hce-sf-hero .hce-rx-eyebrow{color:#6a8f3c}
.hce-sf-hero h2{margin:6px 0 8px;font-size:22px;font-weight:800;line-height:1.15;color:#2b2418;font-family:"Trebuchet MS","Segoe UI",sans-serif;text-shadow:none;text-align:left;max-width:30ch}
.hce-sf-hero p{margin:0;color:#5b5240;font-size:13px;max-width:60ch}
.hce-sf-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:16px}
.hce-sf-card{background:#fffdf5;border:1px solid #e6dcc4;border-radius:14px;padding:14px 16px}
.hce-sf-card b{display:block;font-size:15px;margin-bottom:6px;color:#2b2418}
.hce-sf-card p{margin:0;font-size:13px;line-height:1.5;color:#3f372a}
.hce-sf-tag{display:inline-block;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:#6a8f3c;font-weight:700;margin-bottom:6px}
.hce-sf-facts{grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-bottom:14px}
.hce-sf-walls{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px}
.hce-sf-wall{background:#fffdf5;border:1px solid #e6dcc4;border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
.hce-sf-wall img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important}
.hce-sf-wall span{padding:8px 10px 2px;font-size:12.5px;font-weight:600}
.hce-sf-wall button{margin:6px 10px 10px;align-self:flex-start;font:inherit;font-size:12px;font-weight:700;padding:6px 12px;border-radius:999px;border:0;background:#2b2418;color:#fbf7ea;cursor:pointer}
.hce-sf-wall button:hover{background:#6a8f3c}
.hce-sf-wall button.on{background:#6a8f3c}
/* the shelter: a clean vet's-office white with a sea-green */
.hce-rx.hce-sh{background:#eef6f4;color:#1f2a2a}
.hce-rx.hce-sh .hce-rx-appbar{background:#fff;border-bottom-color:#d7e6e1}
.hce-rx.hce-sh .hce-rx-logo i{background:#2f8f7a;color:#fff;box-shadow:0 6px 16px rgba(47,143,122,.3);font-size:17px}
.hce-rx.hce-sh .hce-rx-logo small{color:#5f7370}
.hce-rx.hce-sh tw-link{background:#1f2a2a;color:#fff}
.hce-rx.hce-sh tw-link:hover{background:#2f8f7a}
.hce-rx.hce-sh .hce-rx-nav{gap:8px;flex-wrap:wrap}
.hce-rx.hce-sh .hce-rx-nav tw-link{padding:6px 12px;border:1px solid #d7e6e1;background:#fff;color:#5f7370;font-size:12.5px;font-weight:600;border-radius:999px;display:inline-block;text-shadow:none;box-shadow:none}
.hce-rx.hce-sh .hce-rx-nav .hce-rx-tab-on{display:inline-block;padding:6px 12px;border-radius:999px;font-size:12.5px;font-weight:600;background:#2f8f7a;color:#fff;border:1px solid #2f8f7a}
.hce-rx.hce-sh .hce-rx-nav tw-hook,.hce-rx.hce-sh .hce-rx-nav tw-expression{display:contents}
.hce-rx.hce-sh .hce-rx-foot{border-top-color:#d7e6e1;color:#5f7370}
.hce-rx.hce-sh .hce-rx-h small,.hce-rx.hce-sh .hce-rx-muted,.hce-rx.hce-sh .hce-rx-eyebrow,.hce-rx.hce-sh .hce-rx-meta em,.hce-rx.hce-sh .hce-rx-fact span{color:#5f7370}
.hce-rx.hce-sh .hce-rx-card,.hce-rx.hce-sh .hce-rx-fact{background:#fff;border-color:#d7e6e1}
.hce-rx.hce-sh .hce-rx-banner{background:#fff1ea;border-color:#ffb08f;color:#7a3a1a}
.hce-sh-hero{position:relative;border-radius:16px;overflow:hidden;min-height:130px;margin:4px 0 16px;background:linear-gradient(100deg,#dff0ea 0%,#eef6f4 60%,#f7efe2 100%);border:1px solid #d7e6e1}
.hce-sh-hero>div{padding:24px 26px}
.hce-sh-hero .hce-rx-eyebrow{color:#2f8f7a}
.hce-sh-hero h2{margin:6px 0 8px;font-size:22px;font-weight:800;line-height:1.15;color:#1f2a2a;font-family:inherit;text-shadow:none;text-align:left;max-width:30ch}
.hce-sh-hero p{margin:0;color:#3f4f4d;font-size:13px;max-width:60ch}
.hce-sh-grid{grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}
.hce-sh-photo{display:block;aspect-ratio:4/3;border-radius:8px;background:#dfe9e6 center 20%/cover no-repeat}
.hce-sh-tank{display:grid;place-items:center;font-size:44px}
.hce-sh-card .hce-rx-meta>b sup{display:block;font-size:11px;color:#5f7370;font-weight:600;letter-spacing:.04em;margin-top:2px}
.hce-sh-blurb{margin:0;font-size:12.5px;line-height:1.5;color:#1f2a2a}
.hce-sh-care{margin:0;font-size:12px;line-height:1.45;color:#5f7370;font-style:italic}
.hce-sh-bond{display:flex;align-items:center;gap:8px;font-size:12px}
.hce-sh-bond>span{color:#5f7370;text-transform:uppercase;letter-spacing:.1em;font-size:10.5px;font-weight:700}
.hce-sh-bond i{flex:1;display:block;height:8px;border-radius:999px;background:#dfe9e6;overflow:hidden}
.hce-sh-bond i b{display:block;height:100%;background:#2f8f7a;border-radius:999px}
.hce-sh-bond>em{font-family:ui-monospace,Consolas,monospace;font-style:normal}
.hce-sh-facts{grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-bottom:14px}
/* the wiki: white page, serif headings with a rule, an infobox on the right, blue links, red for missing */
.hce-rx.hce-wk{background:#f6f6f6;color:#202122;font-family:sans-serif}
.hce-rx.hce-wk .hce-rx-appbar{background:#fff;border-bottom:1px solid #a2a9b1}
.hce-rx.hce-wk .hce-rx-logo{font-family:"Linux Libertine",Georgia,"Times New Roman",serif;font-weight:400;font-size:22px;color:#202122;letter-spacing:0}
.hce-rx.hce-wk .hce-rx-logo i{background:#fff;color:#202122;border:1px solid #a2a9b1;font-family:Georgia,serif;box-shadow:none;border-radius:50%}
.hce-rx.hce-wk .hce-rx-logo small{color:#54595d;text-transform:none;letter-spacing:0;font-size:11px}
.hce-rx.hce-wk tw-link{background:transparent;color:#0645ad;border:0;border-radius:0;padding:0;font:inherit;font-weight:400;text-decoration:none}
.hce-rx.hce-wk tw-link:hover{background:transparent;color:#0b0080;text-decoration:underline}
.hce-rx.hce-wk .hce-rx-nav{gap:16px}
.hce-rx.hce-wk .hce-rx-nav tw-link{padding:0;font-size:13px;color:#0645ad}
.hce-rx.hce-wk .hce-rx-nav tw-link:hover{border-color:transparent;color:#0b0080}
.hce-wk-go{display:none}
.hce-rx.hce-wk .hce-rx-main{padding:16px 24px 30px;max-width:1180px;margin:0 auto}
.hce-rx.hce-wk .hce-rx-foot{border-top:1px solid #a2a9b1;background:#f6f6f6;color:#54595d;font-size:11.5px}
.hce-wk-front{display:flex;flex-direction:column;gap:18px}
.hce-wk-welcome{background:#fff;border:1px solid #a7d7f9;padding:18px 22px}
.hce-wk-welcome h1{margin:0 0 6px;font:400 26px "Linux Libertine",Georgia,serif;color:#202122;text-shadow:none;text-align:left}
.hce-wk-welcome p{margin:0 0 10px;font-size:14px;line-height:1.5;max-width:70ch}
.hce-rx.hce-wk .hce-rx-actions tw-link,.hce-rx.hce-wk .hce-rx-actions tw-link:first-child{background:#fff;color:#0645ad;border:1px solid #a2a9b1;border-radius:2px;padding:5px 10px;font-size:13px}
.hce-wk-shelves{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
.hce-wk-shelf{background:#fff;border:1px solid #c8ccd1;padding:12px 16px}
.hce-wk-shelf h3{margin:0 0 8px;font:400 18px "Linux Libertine",Georgia,serif;border-bottom:1px solid #a2a9b1;padding-bottom:4px;color:#202122;text-shadow:none}
.hce-wk-shelf ul{list-style:none;margin:0;padding:0}
.hce-wk-shelf li{padding:5px 0;border-bottom:1px solid #eaecf0;font-size:13.5px}
.hce-wk-shelf li span{display:block;color:#54595d;font-size:12px;line-height:1.4;margin-top:1px}
.hce-wk-article{background:#fff;border:1px solid #a7d7f9;padding:18px 26px 22px}
.hce-wk-crumb{font-size:12px;color:#54595d;margin-bottom:8px}
.hce-wk-crumb b{color:#202122}
.hce-wk-article h1{margin:0 0 12px;font:400 30px "Linux Libertine",Georgia,"Times New Roman",serif;border-bottom:1px solid #a2a9b1;padding-bottom:4px;color:#202122;text-shadow:none;text-align:left}
.hce-wk-cols{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:22px;align-items:start}
@media (max-width:820px){.hce-wk-cols{grid-template-columns:1fr}}
.hce-wk-body{font-size:14px;line-height:1.6;max-width:72ch}
.hce-wk-body p{margin:0 0 12px}
.hce-wk-body h2{font:400 21px "Linux Libertine",Georgia,serif;border-bottom:1px solid #a2a9b1;margin:18px 0 8px;padding-bottom:3px;color:#202122;text-shadow:none;text-align:left}
.hce-wk-body ul{margin:0 0 12px 22px;padding:0}
.hce-wk-body li{margin:3px 0}
.hce-wk-body code{background:#f8f9fa;border:1px solid #eaecf0;padding:1px 4px;font-size:12px}
.hce-wk-body>br{display:none}
.hce-wk-link{color:#0645ad;cursor:pointer}
.hce-wk-link:hover{text-decoration:underline;color:#0b0080}
.hce-wk-link.red{color:#ba0000}
.hce-wk-lead,.hce-wk-missing{font-size:14px;color:#54595d;line-height:1.5}
.hce-wk-missing{color:#ba0000}
.hce-wk-infobox{background:#f8f9fa;border:1px solid #a2a9b1;padding:8px;font-size:12.5px}
.hce-wk-infobox>b{display:block;text-align:center;font-size:14px;padding:4px 0 8px;background:#cedff2;margin:-8px -8px 8px}
.hce-wk-pic{display:block;aspect-ratio:4/3;background:#eaecf0 center/cover no-repeat;margin-bottom:8px;border:1px solid #c8ccd1}
#scrollable-content .hce-wk-infobox table{width:100%;border-collapse:collapse;background:transparent;border:0;margin:0;font-size:12.5px;box-shadow:none}
#scrollable-content .hce-wk-infobox tr{background:transparent}
#scrollable-content .hce-wk-infobox th{text-align:left;vertical-align:top;padding:3px 6px 3px 0;width:38%;font-weight:700;color:#202122;background:transparent;border:0;font-size:12.5px;line-height:1.4}
#scrollable-content .hce-wk-infobox td{padding:3px 0;color:#202122;background:transparent;border:0;font-size:12.5px;line-height:1.4;text-align:left}
.hce-wk-seealso{margin-top:10px;padding-top:8px;border-top:1px solid #c8ccd1;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline}
.hce-wk-seealso>span{font-weight:700;color:#54595d;font-size:11px;letter-spacing:.08em;text-transform:uppercase;width:100%}
.hce-wk-catline{margin-top:18px;padding-top:8px;border-top:1px solid #a2a9b1;font-size:12.5px;color:#54595d}
.hce-wk-list{list-style:none;margin:0;padding:0;columns:3;column-gap:24px}
@media (max-width:820px){.hce-wk-list{columns:1}}
.hce-wk-list li{padding:3px 0;font-size:13.5px;break-inside:avoid}
.hce-wk-list li span{color:#54595d;font-size:11.5px;margin-left:6px}
/* Pelican Trust Online: bank navy, teal accents, a serif wordmark */
.hce-rx.hce-pt{background:#f2f5f8;color:#12263a}
.hce-rx.hce-pt .hce-rx-appbar{background:#0e2a47;border-bottom:3px solid #1fb3a5;color:#fff}
.hce-rx.hce-pt .hce-rx-logo{font-family:Georgia,"Times New Roman",serif;font-weight:700;letter-spacing:.01em;color:#fff}
.hce-rx.hce-pt .hce-rx-logo i{background:#1fb3a5;color:#0e2a47;font-family:Georgia,serif;border-radius:4px;box-shadow:none}
.hce-rx.hce-pt .hce-rx-logo small{color:#9fc3d6;text-transform:none;letter-spacing:.02em;font-family:system-ui,"Segoe UI",sans-serif}
.hce-rx.hce-pt tw-link{background:#0e2a47;color:#fff;border-radius:4px}
.hce-rx.hce-pt tw-link:hover{background:#1fb3a5;color:#0e2a47}
.hce-rx.hce-pt .hce-rx-nav tw-link{background:transparent;color:#9fc3d6}
.hce-rx.hce-pt .hce-rx-nav tw-link:hover{background:transparent;color:#fff;border-color:#1fb3a5}
.hce-rx.hce-pt .hce-rx-nav .hce-rx-tab-on{background:#1fb3a5;color:#0e2a47;border-color:#1fb3a5;padding:6px 12px;border-radius:4px;font-weight:700}
.hce-rx.hce-pt .hce-rx-foot{border-top-color:#d5dde6;color:#5a6b7d;background:#e9eef3}
.hce-rx.hce-pt .hce-rx-h{color:#0e2a47;font-family:Georgia,serif}
.hce-rx.hce-pt .hce-rx-h small,.hce-rx.hce-pt .hce-rx-muted,.hce-rx.hce-pt .hce-rx-eyebrow,.hce-rx.hce-pt .hce-rx-meta em{color:#5a6b7d}
.hce-rx.hce-pt .hce-rx-card{background:#fff;border-color:#d5dde6;border-radius:6px}
.hce-rx.hce-pt .hce-rx-meta>b{color:#0e2a47}
.hce-rx.hce-pt .hce-rx-added{color:#0f7d6f}
.hce-rx.hce-pt .hce-rx-actions tw-link{background:transparent;color:#0e2a47;border:1px solid #c5d0db}
.hce-rx.hce-pt .hce-rx-actions tw-link:first-child{background:#0e2a47;color:#fff;border-color:#0e2a47}
.hce-pt-hero{background:#fff;border:1px solid #d5dde6;border-radius:6px;padding:20px 24px;margin:4px 0 16px;display:flex;flex-direction:column;gap:6px}
.hce-pt-hero p{margin:6px 0 0;max-width:66ch;color:#3b4c5e;font-size:13.5px}
.hce-pt-balance{display:flex;align-items:baseline;gap:14px}
.hce-pt-balance span{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#5a6b7d;font-weight:700}
.hce-pt-balance b{font-family:Georgia,serif;font-size:36px;color:#0e2a47;font-weight:700}
.hce-pt-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.hce-pt-cards .hce-rx-meta .hce-rx-muted{font-size:12px;line-height:1.4}
.hce-pt-cards tw-link{align-self:flex-start;margin-top:4px}
.hce-pt-panel{background:#fff;border:1px solid #d5dde6;border-radius:6px;padding:16px 20px;margin-bottom:18px}
.hce-pt-panel p{margin:8px 0 0;max-width:70ch}
.hce-pt-row{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid #eef2f6;font-size:13.5px}
.hce-pt-row span{color:#5a6b7d}
.hce-pt-row b{font-family:ui-monospace,Consolas,monospace;font-weight:600;text-align:right}
.hce-pt-row b small{color:#0f7d6f;font-weight:600;font-family:inherit}
.hce-pt-bad{color:#b3261e!important}
.hce-pt-good{color:#0f7d6f!important}
.hce-pt-pay{margin-top:12px}
.hce-pt-pay tw-link{font-family:ui-monospace,Consolas,monospace;background:#0e2a47!important;color:#fff!important;border:0!important}
.hce-pt-note{min-height:20px;margin:8px 0;font-size:13px}
.hce-pt-toggle{margin-top:6px;font-size:13px}
.hce-pt-toggle input{margin-right:6px}
.hce-pt-board{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-bottom:12px}
.hce-rx-btn{display:inline-block;padding:7px 14px;border-radius:999px;background:#1a1b2e;color:#fff;font:inherit;font-weight:700;font-size:13px;cursor:pointer;text-shadow:none;box-shadow:none;border:0}
.hce-rx.hce-pt .hce-rx-btn{background:#0e2a47;border-radius:4px}

/* The Gazette: newsprint, a blackletter masthead, columns */
.hce-rx.hce-gz{background:#efe9dc;color:#1c1a17;font-family:Georgia,"Times New Roman",serif}
.hce-rx.hce-gz .hce-rx-appbar{background:#f7f2e7;border-bottom:3px double #1c1a17;height:auto;padding:12px 22px;flex-wrap:wrap}
.hce-rx.hce-gz .hce-rx-logo{font-family:"Old English Text MT","UnifrakturMaguntia",Georgia,serif;font-size:26px;font-weight:400;letter-spacing:0;color:#1c1a17}
.hce-rx.hce-gz .hce-rx-logo i{background:#1c1a17;color:#f7f2e7;font-family:Georgia,serif;border-radius:0;box-shadow:none}
.hce-rx.hce-gz .hce-rx-logo small{color:#6b625a;font-family:Georgia,serif;font-style:italic;text-transform:none;letter-spacing:0;font-size:12px}
.hce-rx.hce-gz tw-link{background:transparent;color:#1c1a17;border:1px solid #1c1a17;border-radius:0;font-family:Georgia,serif;font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:.08em;padding:5px 10px}
.hce-rx.hce-gz tw-link:hover{background:#1c1a17;color:#f7f2e7}
.hce-rx.hce-gz .hce-rx-nav{gap:6px;flex-wrap:wrap}
.hce-rx.hce-gz .hce-rx-nav tw-link{background:transparent;color:#1c1a17;border:0;border-bottom:2px solid transparent;padding:4px 6px}
.hce-rx.hce-gz .hce-rx-nav tw-link:hover{background:transparent;color:#1c1a17;border-color:#1c1a17}
.hce-rx.hce-gz .hce-rx-nav .hce-rx-tab-on{background:#1c1a17;color:#f7f2e7;padding:4px 8px;font-size:12px;text-transform:uppercase;letter-spacing:.08em;font-weight:700}
.hce-rx.hce-gz .hce-rx-main{padding:14px 26px 30px;max-width:1100px;margin:0 auto;width:100%;box-sizing:border-box}
.hce-rx.hce-gz .hce-rx-foot{border-top:1px solid #1c1a17;color:#6b625a;background:#f7f2e7;font-family:Georgia,serif;font-style:italic}
.hce-gz-mast{display:flex;justify-content:space-between;gap:12px;border-top:1px solid #1c1a17;border-bottom:1px solid #1c1a17;padding:5px 0;font-size:12px;text-transform:uppercase;letter-spacing:.1em;margin-bottom:16px}
.hce-gz-splash{border-bottom:1px solid #1c1a17;padding-bottom:14px;margin-bottom:14px}
.hce-gz-splash h1{margin:2px 0 8px;font-size:38px;line-height:1.05;font-weight:700;font-family:Georgia,serif;color:#1c1a17;text-shadow:none;text-align:left;text-wrap:balance}
.hce-gz-kicker{display:inline-block;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#8a2b2b;font-weight:700;font-family:system-ui,"Segoe UI",sans-serif}
.hce-gz-lede{font-size:16px;line-height:1.5;margin:0;max-width:72ch}
.hce-gz-lede::first-letter{font-size:2.6em;float:left;line-height:.8;padding:4px 6px 0 0;font-weight:700}
.hce-gz-cols{column-count:3;column-gap:22px;column-rule:1px solid #cfc6b6}
@media (max-width:900px){.hce-gz-cols{column-count:2}}
.hce-gz-story{break-inside:avoid;margin-bottom:14px;padding-bottom:12px;border-bottom:1px dotted #cfc6b6}
.hce-gz-story h3{margin:2px 0 6px;font-size:17px;line-height:1.2;font-family:Georgia,serif;color:#1c1a17;text-shadow:none;text-align:left}
.hce-gz-story p{margin:0;font-size:13.5px;line-height:1.5}
.hce-gz-section{font-family:Georgia,serif;font-size:24px;border-bottom:3px double #1c1a17;margin:0 0 14px;padding-bottom:4px;color:#1c1a17;text-shadow:none;text-align:left}

/* X-Change intranet: a corporate portal that has seen a Windows deployment */
.hce-rx.hce-xc{background:#eef1f5;color:#1a2433;font-family:"Segoe UI",Tahoma,Arial,sans-serif}
.hce-rx.hce-xc .hce-rx-appbar{background:#1f3b64;border-bottom:4px solid #e4007c;color:#fff}
.hce-rx.hce-xc .hce-rx-logo{color:#fff;font-weight:800;letter-spacing:0}
.hce-rx.hce-xc .hce-rx-logo i{background:#e4007c;color:#fff;border-radius:3px;box-shadow:none}
.hce-rx.hce-xc .hce-rx-logo small{color:#b8c8dd;text-transform:none;letter-spacing:0;font-size:11.5px}
.hce-rx.hce-xc tw-link{background:#1f3b64;color:#fff;border-radius:3px}
.hce-rx.hce-xc tw-link:hover{background:#e4007c;color:#fff}
.hce-rx.hce-xc .hce-rx-nav tw-link{background:transparent;color:#b8c8dd}
.hce-rx.hce-xc .hce-rx-nav tw-link:hover{background:transparent;color:#fff;border-color:#e4007c}
.hce-rx.hce-xc .hce-rx-nav .hce-rx-tab-on{background:#e4007c;color:#fff;border-color:#e4007c;padding:6px 12px;border-radius:3px;font-weight:700}
.hce-rx.hce-xc .hce-rx-foot{border-top-color:#c9d3df;color:#5c6b7f;background:#e2e8ef}
.hce-rx.hce-xc .hce-rx-h{color:#1f3b64}
.hce-rx.hce-xc .hce-rx-h small,.hce-rx.hce-xc .hce-rx-muted,.hce-rx.hce-xc .hce-rx-eyebrow,.hce-rx.hce-xc .hce-rx-meta em{color:#5c6b7f}
.hce-rx.hce-xc .hce-rx-card{background:#fff;border-color:#c9d3df;border-radius:4px;position:relative}
.hce-rx.hce-xc .hce-rx-card:has(.hce-xc-you){border-color:#e4007c;box-shadow:inset 3px 0 0 #e4007c}
.hce-rx.hce-xc .hce-rx-meta>b{color:#1f3b64}
.hce-rx.hce-xc .hce-xb-stats{margin-bottom:18px}
.hce-rx.hce-xc .hce-xb-stat{background:#fff;border-color:#c9d3df;border-radius:4px}
.hce-rx.hce-xc .hce-xb-stat span,.hce-rx.hce-xc .hce-xb-stat small{color:#5c6b7f}
.hce-rx.hce-xc .hce-xb-stat b{color:#1f3b64}
.hce-rx.hce-xc .hce-xb-table{background:#fff;border-color:#c9d3df;border-radius:4px}
.hce-rx.hce-xc .hce-xb-row{border-bottom-color:#e2e8ef;color:#1a2433}
.hce-rx.hce-xc .hce-xb-row.head{background:#1f3b64;color:#fff}
.hce-rx.hce-xc .hce-xb-row.me{background:#fde8f2;color:#1a2433}
.hce-rx.hce-xc .hce-xb-row span:first-child{color:#5c6b7f}
.hce-rx.hce-xc .hce-xb-row.head span:first-child{color:#fff}
.hce-xc-row{grid-template-columns:44px minmax(0,1fr) 100px 100px 70px}
.hce-xc-row small{color:#5c6b7f;font-size:11.5px;margin-left:6px}
.hce-xc-flag{font-style:normal;font-size:10px;letter-spacing:.1em;text-transform:uppercase;padding:1px 6px;border-radius:2px;margin-left:6px}
.hce-xc-flag.bad{background:#fde8e8;color:#b3261e}
.hce-xc-flag.good{background:#e6f6ec;color:#1a7f4b}
.hce-xc-banner{background:#fff;border:1px solid #c9d3df;border-left:6px solid #e4007c;border-radius:4px;padding:16px 20px;margin:4px 0 16px}
.hce-xc-banner h2{margin:4px 0 4px;font-size:24px;color:#1f3b64;font-family:inherit;text-shadow:none;text-align:left}
.hce-xc-banner p{margin:0;color:#5c6b7f;font-size:13px}
.hce-xc-panel{background:#fff;border:1px solid #c9d3df;border-radius:4px;padding:14px 18px;margin-bottom:16px}
.hce-xc-panel p{margin:6px 0;max-width:70ch}
.hce-xc-list{margin:8px 0 12px 20px;padding:0}
.hce-xc-handbook h4{margin:12px 0 4px;color:#1f3b64;font-size:13px;text-transform:uppercase;letter-spacing:.08em;font-family:inherit;text-shadow:none;text-align:left}
.hce-xc-grid{grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}

/* Keyholder: black steel, a brass accent, Aphrodite's voice in a serif */
.hce-rx.hce-kh{background:#111014;color:#eae6f0}
.hce-rx.hce-kh .hce-rx-appbar{background:#0a090c;border-bottom:1px solid #b08d3c}
.hce-rx.hce-kh .hce-rx-logo{font-family:Georgia,serif;font-weight:400;letter-spacing:.14em;text-transform:uppercase;color:#e9d29a}
.hce-rx.hce-kh .hce-rx-logo i{background:transparent;color:#e9d29a;box-shadow:none;font-size:16px}
.hce-rx.hce-kh .hce-rx-logo small{color:#8f8899;font-family:Georgia,serif;font-style:italic;text-transform:none;letter-spacing:0}
.hce-rx.hce-kh tw-link{background:#b08d3c;color:#111014}
.hce-rx.hce-kh tw-link:hover{background:#e9d29a;color:#111014}
.hce-rx.hce-kh .hce-rx-nav tw-link{background:transparent;color:#8f8899}
.hce-rx.hce-kh .hce-rx-nav tw-link:hover{background:transparent;color:#eae6f0;border-color:#b08d3c}
.hce-rx.hce-kh .hce-rx-nav .hce-rx-tab-on{background:#b08d3c;color:#111014;border-color:#b08d3c;padding:6px 12px;border-radius:999px;font-weight:700}
.hce-rx.hce-kh .hce-rx-foot{border-top-color:#2a2730;color:#8f8899}
.hce-rx.hce-kh .hce-rx-h{color:#eae6f0;font-family:Georgia,serif;font-weight:400;letter-spacing:.04em}
.hce-rx.hce-kh .hce-rx-h small,.hce-rx.hce-kh .hce-rx-muted,.hce-rx.hce-kh .hce-rx-eyebrow,.hce-rx.hce-kh .hce-rx-meta em{color:#8f8899}
.hce-rx.hce-kh .hce-rx-card,.hce-rx.hce-kh .hce-rx-table,.hce-rx.hce-kh .hce-rx-order,.hce-rx.hce-kh .hce-xb-stat{background:#1a181f;border-color:#2a2730}
.hce-rx.hce-kh .hce-xb-stat span,.hce-rx.hce-kh .hce-xb-stat small{color:#8f8899}
.hce-rx.hce-kh .hce-xb-stat b{color:#e9d29a}
.hce-rx.hce-kh .hce-rx-table td{border-bottom-color:#2a2730}
.hce-rx.hce-kh .hce-rx-table tr.sum td{color:#8f8899}
.hce-rx.hce-kh .hce-rx-table tw-link,.hce-rx.hce-kh .hce-rx-actions tw-link{background:transparent;color:#eae6f0;border:1px solid #2a2730}
.hce-rx.hce-kh .hce-rx-actions tw-link:first-child{background:#b08d3c;color:#111014;border-color:#b08d3c}
.hce-rx.hce-kh .hce-rx-added{color:#e9d29a}
.hce-rx.hce-kh .hce-rx-buy select{background:#1a181f;color:#eae6f0;border-color:#2a2730}
.hce-rx.hce-kh .hce-rx-order .status{background:#3d3416;color:#e9d29a}
.hce-rx.hce-kh .hce-rx-order .status.delivered{background:#16402a;color:#7cff5a}
.hce-kh-hero{border-radius:14px;padding:22px 26px;margin:4px 0 18px;border:1px solid #2a2730;background:#1a181f}
.hce-kh-hero.locked{background:linear-gradient(135deg,#1a181f,#2c2417);border-color:#b08d3c}
.hce-kh-hero h2{margin:4px 0 8px;font-family:Georgia,serif;font-weight:400;font-size:28px;letter-spacing:.04em;color:#e9d29a;text-shadow:none;text-align:left}
.hce-kh-hero p{margin:0;max-width:64ch;color:#eae6f0;line-height:1.5}
.hce-kh-panel{background:#1a181f;border:1px solid #2a2730;border-radius:14px;padding:16px 20px;margin-bottom:16px}
.hce-kh-panel p{margin:8px 0;max-width:70ch;line-height:1.5}
.hce-kh-aph{font-family:Georgia,serif;font-style:italic;color:#e9d29a;font-size:15px}
.hce-kh-bar{height:12px;border-radius:999px;background:#0a090c;border:1px solid #2a2730;overflow:hidden;margin:12px 0}
.hce-kh-bar i{display:block;height:100%;background:linear-gradient(90deg,#b08d3c,#e9d29a);transition:width .4s}
.hce-kh-pick tw-link{background:transparent!important;color:#e9d29a!important;border:1px solid #b08d3c!important}
.hce-kh-grid{grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}
.hce-kh-pill{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;aspect-ratio:16/9;border-radius:12px;background:radial-gradient(circle at 50% 40%,#2c2417,#0a090c 70%);border:1px solid #2a2730;color:#e9d29a}
.hce-kh-pill i{width:64px;height:28px;border-radius:999px;background:linear-gradient(90deg,#b08d3c 50%,#eae6f0 50%);box-shadow:0 6px 16px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.4)}
.hce-kh-pill b{font-family:Georgia,serif;letter-spacing:.14em;text-transform:uppercase;font-weight:400}
.hce-kh-pill small{color:#8f8899;font-size:11px}

/* programs that render inline (the calendar, the trophy room, the games): they inherit the
   page's colour and build their surfaces from it, so every look gets them for free */
.hce-prog{color:inherit;font-family:system-ui,"Segoe UI",Roboto,sans-serif;font-size:13px;line-height:1.4;text-align:left}
.hce-prog-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 14px;padding-bottom:10px;border-bottom:1px solid color-mix(in srgb,currentColor 25%,transparent)}
.hce-prog-head b{font-size:17px}
.hce-prog-head span{opacity:.75;font-size:12.5px}
.hce-prog-tab{display:inline-block;padding:5px 12px;border-radius:999px;border:1px solid color-mix(in srgb,currentColor 35%,transparent);font-weight:700;font-size:12.5px}
.hce-prog-tab.on{background:color-mix(in srgb,currentColor 14%,transparent)}
.hce-prog-head tw-link{margin-left:4px}
.hce-prog-section{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin:14px 0 8px}
.hce-prog-section b{font-size:14px}
.hce-prog-section.sub b{font-size:13px;letter-spacing:.06em;text-transform:uppercase}
.hce-prog-muted{opacity:.7;font-size:12.5px}
.hce-cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:8px}
.hce-cal-wd{font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.7;padding:2px 6px;font-weight:700}
.hce-cal-cell{min-height:64px;border-radius:8px;border:1px solid color-mix(in srgb,currentColor 22%,transparent);background:color-mix(in srgb,currentColor 5%,transparent);padding:4px 6px;display:flex;flex-direction:column;gap:3px;font-size:11.5px}
.hce-cal-cell .n{font-family:ui-monospace,Consolas,monospace;opacity:.7}
.hce-cal-cell.today{border-color:currentColor;background:color-mix(in srgb,currentColor 14%,transparent)}
.hce-cal-cell.today .n{opacity:1;font-weight:700}
.hce-cal-cell.past{opacity:.45}
.hce-cal-chip{display:block;padding:2px 5px;border-radius:5px;background:color-mix(in srgb,currentColor 16%,transparent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px}
.hce-cal-list{display:flex;flex-direction:column;gap:6px}
.hce-cal-row{display:grid;grid-template-columns:150px minmax(0,1fr) 90px;gap:12px;align-items:center;padding:8px 12px;border-radius:8px;background:color-mix(in srgb,currentColor 6%,transparent);border:1px solid color-mix(in srgb,currentColor 18%,transparent)}
.hce-cal-row .when{font-size:12px;opacity:.8}
.hce-cal-row .what{display:flex;flex-direction:column;gap:2px}
.hce-cal-row .what small{opacity:.7;font-size:11.5px}
.hce-cal-row .in{text-align:right;font-family:ui-monospace,Consolas,monospace;font-size:12px;opacity:.8}
.hce-tr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin-bottom:10px}
.hce-tr-card{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:10px;border:1px solid color-mix(in srgb,currentColor 18%,transparent);background:color-mix(in srgb,currentColor 5%,transparent);opacity:.55}
.hce-tr-card.got{opacity:1;border-color:color-mix(in srgb,currentColor 40%,transparent);background:color-mix(in srgb,currentColor 12%,transparent)}
.hce-tr-card.hidden{opacity:.4;font-style:italic}
.hce-tr-card i{font-style:normal;font-size:22px;width:30px;text-align:center;flex:none}
.hce-tr-card span{display:flex;flex-direction:column;gap:2px;min-width:0}
.hce-tr-card b{font-size:13px}
.hce-tr-card small{opacity:.8;font-size:11.5px;line-height:1.35}
.hce-tr-sets{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}
.hce-tr-set{display:flex;gap:12px;align-items:center;padding:10px;border-radius:10px;border:1px solid color-mix(in srgb,currentColor 18%,transparent);background:color-mix(in srgb,currentColor 5%,transparent)}
.hce-tr-setpic{width:56px;aspect-ratio:732/1024;border-radius:5px;overflow:hidden;background:#222;flex:none;box-shadow:0 4px 10px rgba(0,0,0,.35)}
.hce-tr-setpic.none{filter:grayscale(1);opacity:.5}
.hce-tr-setpic img{width:100%;height:100%;object-fit:cover;display:block;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important}
.hce-tr-setmeta{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}
.hce-tr-setmeta b{font-size:13.5px}
.hce-tr-setmeta small{opacity:.75;font-size:11.5px}
.hce-tr-setmeta em{font-style:normal;opacity:.7;font-size:11px}
.hce-tr-bar{display:block;height:8px;border-radius:999px;background:color-mix(in srgb,currentColor 12%,transparent);overflow:hidden}
.hce-tr-bar i{display:block;height:100%;background:currentColor;opacity:.7}`;
    function injectStyle() {
      if (document.getElementById("hce-sites-style")) { return; }
      const s = document.createElement("style"); s.id = "hce-sites-style"; s.textContent = CSS; document.head.appendChild(s);
    }
    /* the Farms wallpaper wall: the frame's "farms" group, when the -Media pack is installed */
    function fillWalls(box) {
      const H = ROOT.HCE;
      if (!H || !H.state || H.state.mediaPack !== true || !Array.isArray(H.media)) { return; }
      const group = box.getAttribute("data-hce-walls") || "farms";
      const walls = H.media.filter(function (w) { return w.group === group; });
      if (!walls.length) { return; }
      box.textContent = "";
      let current = "";
      try { current = String((H.state.display && H.state.display.get) ? H.state.display.get("wallpaper") : ""); } catch (e) {}
      walls.forEach(function (w) {
        const card = document.createElement("div"); card.className = "hce-sf-wall";
        const img = document.createElement("img"); img.src = w.thumb || w.src; img.alt = ""; img.loading = "lazy"; card.appendChild(img);
        const cap = document.createElement("span"); cap.textContent = w.label; card.appendChild(cap);
        const btn = document.createElement("button"); btn.type = "button"; btn.textContent = current === w.id ? "On your desktop" : "Set as wallpaper"; if (current === w.id) { btn.className = "on"; }
        btn.addEventListener("click", function () {
          if (typeof H.setWallpaper === "function" && H.setWallpaper(w.id)) {
            box.querySelectorAll("button").forEach(function (b) { b.className = ""; b.textContent = "Set as wallpaper"; });
            btn.className = "on"; btn.textContent = "On your desktop";
          }
        });
        card.appendChild(btn); box.appendChild(card);
      });
    }
    /* the wiki's cross-links: <w>Title</w> or <w to="Title">text</w> in an article body (square
       brackets are Harlowe hook markup, so they cannot be the marker). Clicking sets $hce_wiki_pick
       and fires the page's hidden reload link, so the twee side does the lookup. */
    function wikiLinks(body) {
      const known = (function () { const k = document.querySelector(".hce-wk-known"); return k ? String(k.getAttribute("data-titles") || "").split("||") : []; })();
      const H = ROOT.XLowe || ROOT.Harlowe;
      function go(target) {
        try { H.variable("$hce_wiki_pick", String(target)); } catch (e) { return; }
        const link = document.querySelector(".hce-wk-go tw-link");
        if (link) { link.click(); }
      }
      body.querySelectorAll("w").forEach(function (w) {
        const target = String(w.getAttribute("to") || w.textContent || "").trim();
        if (!target) { return; }
        const a = document.createElement("a"); a.className = "hce-wk-link" + (known.length && known.indexOf(target.toLowerCase()) < 0 ? " red" : "");
        a.textContent = (w.textContent || target).trim(); a.setAttribute("data-to", target);
        a.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); go(target); });
        w.replaceWith(a);
      });
    }
    /* a wiki jump from another site (the pharmacy's side effects): set the pick, open the wiki */
    if (!ROOT.__hceWikiJump) {
      ROOT.__hceWikiJump = function (ev) {
        const a = ev.target.closest && ev.target.closest(".hce-wk-jump");
        if (!a) { return; }
        ev.preventDefault(); ev.stopPropagation();
        const H = ROOT.XLowe || ROOT.Harlowe;
        const open = a.getAttribute("data-open");
        if (open) { if (ROOT.HCE && typeof ROOT.HCE.open === "function") { ROOT.HCE.open(open); } return; }
        try { H.variable("$hce_wiki_pick", String(a.getAttribute("data-to") || "")); } catch (e) { return; }
        if (ROOT.HCE && typeof ROOT.HCE.open === "function") { ROOT.HCE.open("wiki"); }
      };
      document.addEventListener("click", ROOT.__hceWikiJump, true);
    }
    /* ---------------- readers for the Gazette, the Calendar, the intranet and the Trophy Room ----------------
       Plain reads of base's JS systems, handed to twee as arrays of datamaps. */
    function mm(obj) { return new Map(Object.entries(obj)); }
    function hv(name, fallback) { try { const H = ROOT.XLowe || ROOT.Harlowe; const v = H.variable(name); return v === undefined || v === null ? fallback : v; } catch (e) { return fallback; } }
    function regMacro(name, fn) {
      if (ROOT.GE && typeof ROOT.GE.registerMacroOnce === "function") { ROOT.GE.registerMacroOnce(name, fn); }
      else if (ROOT.Harlowe && typeof ROOT.Harlowe.macro === "function") { try { ROOT.Harlowe.macro(name, fn); } catch (e) {} }
    }
    /* the Foam's day: every listed security with today's move, sorted by the size of the move */
    regMacro("hce_foam_movers", function () {
      const mk = ROOT.XCLStockMarket; if (!mk || typeof mk.quotes !== "function") { return []; }
      let qs = []; try { qs = mk.quotes(undefined, true) || []; } catch (e) { return []; }
      return qs.map(function (q) { return mm({ ticker: String(q.ticker || ""), name: String(q.name || q.ticker || ""), price: Number(q.price) || 0, change: Number(q.change) || 0, pct: Number(q.changePct) || 0, owned: Number(q.ownedShares) || 0, index: Number(q.tier) === 0 }); })
        .sort(function (a, b) { return Math.abs(b.get("pct")) - Math.abs(a.get("pct")); });
    });
    /* the office leaderboard as base displays it: rank, name, role, credit, raw sales, closes, you */
    regMacro("hce_leaderboard", function () {
      const lb = hv("$leaderboard", null); const LB = ROOT.GE && ROOT.GE.Leaderboard;
      if (!(lb instanceof Map) || !LB || typeof LB.buildDisplayLeaderboard !== "function") { return []; }
      let d; try { d = LB.buildDisplayLeaderboard(lb, hv("$npcs_men", null), String(hv("$your_name", "You") || "You")); } catch (e) { return []; }
      if (!(d instanceof Map)) { return []; }
      const order = d.get("order"); const data = d.get("data");
      if (!Array.isArray(order) || !(data instanceof Map)) { return []; }
      const rows = [];
      order.forEach(function (id) {
        const e = data.get(id); if (!(e instanceof Map)) { return; }
        rows.push(mm({ id: String(id), name: String(e.get("name") || id), role: String(e.get("role") || ""), rank: Number(e.get("rank")) || 0, credit: Number(e.get("review credit")) || 0, sales: Number(e.get("raw sales")) || 0, closes: Number(e.get("closes")) || 0, pip: !!e.get("pip warning"), big: !!e.get("big deal"), you: id === "player" || !!e.get("is player") }));
      });
      rows.sort(function (a, b) { return (a.get("rank") || 999) - (b.get("rank") || 999); });
      return rows;
    });
    /* achievements: every registered one with its unlock state, newest unlock first */
    regMacro("hce_achievements", function () {
      const db = ROOT.GE && ROOT.GE.achievement_database; const store = ROOT.XCLAchievementStore;
      if (!db) { return []; }
      /* Unlocked = the profile store (records {condition_name, firstAt, ...}; older builds gave
         [name, record] pairs or bare names) plus the save's own $achievement_triggers, so an unlock
         counts whichever layer holds it. 1.0.0 read the record itself as the key and saw nothing. */
      let unlocked = {};
      try {
        if (store && typeof store.entries === "function") {
          store.entries().forEach(function (e) {
            let k, r;
            if (Array.isArray(e)) { k = e[0]; r = e[1] || {}; }
            else if (e && typeof e === "object") { k = e.condition_name || e.name || e.id; r = e; }
            else { k = e; r = {}; }
            if (k) { unlocked[String(k)] = Number((r && r.firstAt) || 0) || 1; }
          });
        }
      } catch (e) {}
      try { const tr = hv("$achievement_triggers", null); if (Array.isArray(tr)) { tr.forEach(function (k) { if (k && !unlocked[String(k)]) { unlocked[String(k)] = 1; } }); } } catch (e) {}
      /* base writes visible as the STRING "1" / "0" (a boolean or number from a mod pack is honoured
         too); the cheat-menu achievement only exists on a save that has cheated, as in base's counter */
      const isVis = function (v) { return v === true || v === 1 || String(v) === "1"; };
      const cheated = hv("$cheated", "") === "yes";
      const out = [];
      (db instanceof Map ? Array.from(db.values()) : Array.isArray(db) ? db : Object.values(db)).forEach(function (a) {
        if (!a) { return; }
        const cond = String(get(a, "condition_name") || get(a, "condition") || ""); if (!cond) { return; }
        if (cond === "cheat-menu-basepack" && !cheated) { return; }
        const at = unlocked[cond] || 0;
        out.push(mm({ id: cond, name: String(get(a, "name") || cond), pack: String(get(a, "pack_name") || get(a, "pack") || ""), hint: String(get(a, "hint") || ""), flavor: String(get(a, "flavor") || ""), visible: isVis(get(a, "visible")), unlocked: at > 0, at: at }));
      });
      out.sort(function (a, b) { return (b.get("at") || 0) - (a.get("at") || 0) || a.get("name").localeCompare(b.get("name")); });
      return out;
    });
    /* the binder by set: every set in the card database with what you hold of it */
    regMacro("hce_card_sets", function () {
      const db = ROOT.GE && ROOT.GE.trading_card_database; if (!db) { return []; }
      const inv = hv("$card_inventory", []); const held = {}; (Array.isArray(inv) ? inv : []).forEach(function (id) { held[String(id)] = (held[String(id)] || 0) + 1; });
      const sets = {};
      (Array.isArray(db) ? db : Array.from(db)).forEach(function (c) {
        const id = String(get(c, "id") || ""); const set = String(get(c, "set") || "Unsorted"); const foil = String(get(c, "type") || "") === "foil";
        if (!sets[set]) { sets[set] = { set: set, total: 0, owned: 0, foils: 0, foilsOwned: 0, copies: 0, sample: "", sampleOwned: "" }; }
        const S = sets[set]; S.total += 1; if (foil) { S.foils += 1; }
        const front = "img/tc/" + String(get(c, "id_base") || "") + (foil ? ".mp4" : ".png");
        if (!S.sample && !foil) { S.sample = front; }
        if (held[id]) { S.owned += 1; S.copies += held[id]; if (foil) { S.foilsOwned += 1; } if (!S.sampleOwned && !foil) { S.sampleOwned = front; } }
      });
      return Object.keys(sets).sort().map(function (k) { return mm(sets[k]); });
    });
    function get(c, k) { return typeof c.get === "function" ? c.get(k) : c[k]; }
    function scan() {
      injectStyle();
      document.querySelectorAll(".hce-wk-body").forEach(function (el) { if (!el.hasAttribute("data-hce-wired")) { el.setAttribute("data-hce-wired", "1"); wikiLinks(el); } });
      document.querySelectorAll("[data-hce-walls]").forEach(function (el) { if (!el.hasAttribute("data-hce-wired")) { el.setAttribute("data-hce-wired", "1"); fillWalls(el); } });
    }
    function install() {
      const api = ROOT.XLowe || ROOT.Harlowe;
      if (!api) { return false; }
      const prev = ROOT.__hceSitesScan;
      if (prev) { document.removeEventListener("xlowe:render", prev); if (typeof api.offRender === "function") { try { api.offRender(prev); } catch (e) {} } }
      ROOT.__hceSitesScan = scan;
      if (typeof api.onRender === "function") { api.onRender(scan); }
      document.addEventListener("xlowe:render", scan);
      scan();
      return true;
    }
    if (!install()) { let tries = 0; const timer = setInterval(function () { if (install() || ++tries > 120) { clearInterval(timer); } }, 250); }
    ROOT.HCE_SITES = Object.freeze({ scan: scan });
  } catch (e) {
    try { console.error("[hce-sites] failed to load", e); } catch (err) {}
  }
})();
