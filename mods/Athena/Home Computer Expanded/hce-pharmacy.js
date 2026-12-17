;/* Home Computer Expanded - hce-pharmacy.js
   The Summer City Pharmacy product page: the UK-style carton drawn with three.js, the blister and the
   trading card that slide out of it, and the site's stylesheet.

   three.js is vendored as img/hce/vendor/three.min.js.bin and injected as an inline script (the
   loader concatenates every .js into one strict function body, so a library's top-level globals
   would never reach window; a .bin is served as octet-stream and fetched instead). Under file://
   the fetch is blocked, and if it fails for any reason the stage falls back to a printed flat
   carton, so the page is never blank.

   The leading `;` guards against a preceding mod file that ends without one. */
(function () {
  try {
    if (window.HCE_RX) { return; }
    const VENDOR = "img/hce/vendor/three.min.js.bin";
    const CSS = `
.hce-rx{display:flex;flex-direction:column;min-height:calc(var(--hce-vh) - var(--hce-top,94px) - var(--hce-bottom,38px));background:#f4f5fa;color:#1a1b2e;font-family:system-ui,"Segoe UI",Roboto,sans-serif;text-shadow:none;text-align:left;font-size:14px;line-height:1.45}
.hce-rx tw-link{display:inline-block;padding:7px 14px;border-radius:999px;background:#1a1b2e;color:#fff;font:inherit;font-weight:700;font-size:13px;cursor:pointer;text-shadow:none;box-shadow:none;border:0}
.hce-rx tw-link:hover{background:#ff4fa3;color:#fff}
.hce-rx-appbar{display:flex;align-items:center;flex-wrap:wrap;gap:6px 18px;padding:8px 22px;min-height:58px;box-sizing:border-box;background:#fff;border-bottom:1px solid #dfe2ee;flex:none}
.hce-rx-logo{display:flex;align-items:center;gap:10px;font-size:19px;font-weight:800;letter-spacing:-.01em}
.hce-rx-logo i{font-style:normal;width:32px;height:32px;border-radius:9px;background:#ff4fa3;color:#fff;display:grid;place-items:center;font-size:20px;box-shadow:0 6px 16px rgba(255,79,163,.35)}
.hce-rx-logo small{font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#5d6078;margin-left:6px}
.hce-rx-nav{margin-left:auto;display:flex;flex-wrap:wrap;gap:6px}
.hce-rx-nav tw-link{background:transparent;color:#5d6078;border:1px solid transparent}
.hce-rx-nav tw-link:hover{background:transparent;color:#1a1b2e;border-color:#dfe2ee}
.hce-rx-main{flex:1;padding:18px 22px 26px;width:100%;margin:0 auto;box-sizing:border-box}
.hce-rx-foot{padding:12px 22px;border-top:1px solid #dfe2ee;color:#5d6078;font-size:12px;flex:none}
.hce-rx-h{margin:14px 0 12px;font-size:17px;font-weight:800;font-family:inherit;text-shadow:none;color:#1a1b2e;display:flex;align-items:baseline;gap:10px}
.hce-rx-h small{font-size:12px;font-weight:500;color:#5d6078}
.hce-rx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;margin-bottom:22px}
.hce-rx-card{display:flex;flex-direction:column;gap:10px;background:#fff;border:1px solid #dfe2ee;border-radius:14px;padding:12px;min-width:0;overflow-wrap:anywhere}
.hce-rx-box{display:block;position:relative;aspect-ratio:5/3;border-radius:8px;background:#fff;border:1px solid #dfe2ee;overflow:hidden;box-shadow:0 8px 18px rgba(26,27,46,.08)}
.hce-rx-box::before{content:"";position:absolute;left:0;right:0;top:0;height:22%;background:var(--box)}
.hce-rx-box b{position:absolute;left:10px;bottom:10px;font-size:20px;font-weight:800;color:var(--box);letter-spacing:-.01em;text-shadow:0 1px 0 rgba(0,0,0,.35),0 0 6px rgba(0,0,0,.25)}
.hce-rx-box i{position:absolute;right:12px;top:40%;width:52px;height:24px;border-radius:999px;background:linear-gradient(90deg,var(--a) 50%,var(--b) 50%);border:1px solid rgba(0,0,0,.12);transform:rotate(-25deg)}
.hce-rx-meta{display:flex;flex-direction:column;gap:6px}
.hce-rx-meta>b{font-weight:700;font-size:14px}
.hce-rx-meta>b sup{font-size:.6em;color:#5d6078;font-weight:500}
.hce-rx-meta em{font-style:normal;color:#5d6078;font-family:ui-monospace,Consolas,monospace;font-size:12.5px}
.hce-rx-meta em s{margin-right:6px}
.hce-rx-meta tw-link{align-self:flex-start}
.hce-rx-product{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:24px;align-items:start}
@media (max-width:900px){.hce-rx-product{grid-template-columns:1fr}}
.hce-rx-stage{position:relative;aspect-ratio:5/4;border-radius:16px;overflow:hidden;background:radial-gradient(120% 90% at 50% 20%,#eceef7 0%,#dfe3f2 100%);border:1px solid #dfe2ee;box-shadow:0 18px 40px rgba(26,27,46,.10)}
.hce-rx-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.hce-rx-stage .hint{position:absolute;left:14px;bottom:14px;max-width:55%;line-height:1.3;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#5d6078;pointer-events:none}
.hce-rx-stage .tag{position:absolute;right:12px;top:12px;font-family:ui-monospace,Consolas,monospace;font-size:11px;color:#5d6078;background:rgba(255,255,255,.85);padding:4px 8px;border-radius:6px;border:1px solid #dfe2ee;max-width:70%}
.hce-rx-stage .open{position:absolute;right:12px;bottom:12px;font:inherit;font-weight:700;font-size:13px;padding:9px 16px;border-radius:999px;border:0;background:#ff4fa3;color:#fff;cursor:pointer;box-shadow:0 8px 20px rgba(255,79,163,.35)}
.hce-rx-flat{position:absolute;inset:0;display:grid;place-items:center;padding:24px}
.hce-rx-flat .carton{width:min(86%,460px);aspect-ratio:5/3;background:#fff;border-radius:10px;box-shadow:0 18px 40px rgba(26,27,46,.18);position:relative;overflow:hidden;font-family:inherit}
.hce-rx-flat .carton::before{content:"";position:absolute;left:0;right:0;top:0;height:22%;background:var(--box)}
.hce-rx-flat .carton b{position:absolute;left:8%;top:34%;font-size:clamp(22px,calc(var(--hce-vw) * 0.06),44px);font-weight:800;color:#1a1b2e}
.hce-rx-flat .carton small{position:absolute;left:8%;bottom:14%;color:#5d6078;font-family:ui-monospace,Consolas,monospace;font-size:12px}
.hce-rx-flat .carton i{position:absolute;right:8%;top:40%;width:70px;height:32px;border-radius:999px;background:linear-gradient(90deg,var(--a) 50%,var(--b) 50%);border:1px solid rgba(0,0,0,.12);transform:rotate(-25deg)}
.hce-rx-leaflet{background:#fff;border:1px solid #dfe2ee;border-radius:16px;padding:20px 22px;display:flex;flex-direction:column;gap:14px}
.hce-rx-eyebrow{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#5d6078;font-weight:700}
.hce-rx-leaflet h1{margin:0;font-size:28px;font-weight:800;line-height:1.1;font-family:inherit;text-shadow:none;color:#1a1b2e;text-align:left}
.hce-rx-leaflet h1 sup{font-size:.45em;font-weight:500;color:#5d6078}
.hce-rx-leaflet h2{margin:4px 0 0;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#5d6078;font-weight:700;font-family:inherit;text-shadow:none;text-align:left}
.hce-rx-price{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.hce-rx-price b{font-family:ui-monospace,Consolas,monospace;font-size:26px;font-weight:600}
.hce-rx-price s{color:#5d6078;font-family:ui-monospace,Consolas,monospace}
.hce-rx-price span{font-size:12.5px;color:#1fb3a5;font-weight:700}
.hce-rx-facts{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.hce-rx-fact{border:1px solid #dfe2ee;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}
.hce-rx-fact span{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#5d6078;font-weight:700}
.hce-rx-fact b{font-family:ui-monospace,Consolas,monospace;font-size:15px;font-weight:500}
.hce-rx-meter{height:8px;border-radius:999px;background:#e6e8f2;overflow:hidden;margin-top:6px}
.hce-rx-meter i{display:block;height:100%;border-radius:999px;background:#e8962b}
.hce-rx-meter i.hi{background:#d9364c}.hce-rx-meter i.lo{background:#1fb3a5}
.hce-rx-desc{margin:0;max-width:62ch}
.hce-rx-effects{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.hce-rx-effects li{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:9px 12px;border-radius:10px;background:#f1f2f8}
.hce-rx-effects li.none{color:#5d6078}
.hce-rx-effects li span{font-family:ui-monospace,Consolas,monospace;font-size:12.5px;padding:3px 9px;border-radius:999px;background:#fff;border:1px solid #dfe2ee}
.hce-rx-effects li span.sure{color:#d9364c;border-color:rgba(217,54,76,.4)}
.hce-rx-effects li.hce-rx-eff{display:block;padding:0;overflow:hidden}
.hce-rx-eff-head{display:flex;justify-content:space-between;gap:12px;align-items:center;width:100%;padding:9px 12px;border:0;background:transparent;font:inherit;color:inherit;cursor:pointer;text-align:left}
.hce-rx-eff-head b{flex:1}
.hce-rx-eff-head i{font-style:normal;color:#5d6078;transition:transform .3s ease;margin-left:4px}
.hce-rx-eff.open .hce-rx-eff-head i{transform:rotate(180deg)}
.hce-rx-eff-info{max-height:0;overflow:hidden;transition:max-height .35s ease}
.hce-rx-eff.open .hce-rx-eff-info{max-height:900px}
.hce-rx-eff-info p{margin:0;padding:0 12px 12px;font-size:12.5px;line-height:1.5;color:#3b3f55;max-width:62ch}
.hce-rx-eff-info .hce-wk-jump{color:#ff4fa3;font-weight:700;cursor:pointer;white-space:nowrap}
.hce-rx-eff-info .hce-wk-jump:hover{text-decoration:underline}
.hce-rx.hce-nd .hce-rx-eff-info p,.hce-rx.hce-mg .hce-rx-eff-info p,.hce-rx.hce-ss .hce-rx-eff-info p{color:inherit;opacity:.85}
.hce-rx-buy{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding-top:6px}
.hce-rx-buy select,.hce-rx-buy tw-dropdown select{font:inherit;padding:6px 10px;border-radius:8px;border:1px solid #dfe2ee;background:#fff;color:#1a1b2e}
.hce-rx-buy tw-link{background:#ff4fa3}
.hce-rx-added{color:#1fb3a5;font-weight:700}
.hce-rx-muted{color:#5d6078}
.hce-rx-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}
.hce-rx-actions tw-link{background:transparent;color:#1a1b2e;border:1px solid #dfe2ee}
.hce-rx-actions tw-link:first-child{background:#1a1b2e;color:#fff;border-color:#1a1b2e}
.hce-rx-table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #dfe2ee;border-radius:12px;overflow:hidden}
.hce-rx-table td{padding:10px 14px;border-bottom:1px solid #eef0f6;text-align:left}
.hce-rx-table td:nth-child(2){font-family:ui-monospace,Consolas,monospace;text-align:right;white-space:nowrap}
.hce-rx-table td:nth-child(3){text-align:right;width:1%}
.hce-rx-table tr.sum td{color:#5d6078}
.hce-rx-table tr.total td{font-weight:800;font-size:15px;border-bottom:0}
.hce-rx-table tw-link{padding:4px 10px;font-size:12px;background:transparent;color:#5d6078;border:1px solid #dfe2ee}
.hce-rx-order{display:grid;grid-template-columns:auto 1fr auto;gap:6px 16px;background:#fff;border:1px solid #dfe2ee;border-radius:12px;padding:12px 14px;margin-bottom:10px}
.hce-rx-order .id{font-family:ui-monospace,Consolas,monospace;font-weight:700}
.hce-rx-order .when{color:#5d6078;font-size:12.5px}
.hce-rx-order .status{font-size:11px;letter-spacing:.1em;text-transform:uppercase;font-weight:700;padding:3px 9px;border-radius:999px;background:#fff1c9;color:#8a5a00;justify-self:end}
.hce-rx-order .status.delivered{background:#d8f5ef;color:#0e6b60}
.hce-rx-order .lines{grid-column:1/3;white-space:pre-line;font-size:13px}
.hce-rx-order .total{font-family:ui-monospace,Consolas,monospace;font-weight:700;justify-self:end;align-self:end}
`;
    function injectStyle() {
      if (document.getElementById("hce-rx-style")) { return; }
      const s = document.createElement("style"); s.id = "hce-rx-style"; s.textContent = CSS; document.head.appendChild(s);
    }

    /* ---------------- three.js, vendored ---------------- */
    let threeLoad = null, threeFailed = false;
    function assetUrl(rel) { try { return new URL(rel, document.baseURI).href; } catch (e) { return rel; } }
    function loadThree() {
      if (window.THREE && window.THREE.WebGLRenderer) { return Promise.resolve(window.THREE); }
      if (threeLoad) { return threeLoad; }
      threeLoad = fetch(assetUrl(VENDOR), { credentials: "same-origin" }).then(function (r) {
        if (!r.ok) { throw new Error("three.js fetch failed: " + r.status); }
        return r.text();
      }).then(function (text) {
        const s = document.createElement("script"); s.id = "hce-three"; s.textContent = text; document.head.appendChild(s);
        if (!(window.THREE && window.THREE.WebGLRenderer)) { throw new Error("three.js did not define window.THREE"); }
        return window.THREE;
      }).catch(function (e) { threeFailed = true; try { console.warn("HCE pharmacy: 3D unavailable, printed carton instead", e); } catch (e2) {} throw e; });
      return threeLoad;
    }

    /* ---------------- the trading card draw ---------------- */
    function drawCard() {
      /* base's odds: common, 1 in 3 uncommon, 1 in 25 rare; standard (png) cards only, foils are videos */
      try {
        const db = window.GE && window.GE.trading_card_database;
        if (!db) { return null; }
        const all = [];
        (Array.isArray(db) ? db : Array.from(db)).forEach(function (c) {
          const get = typeof c.get === "function" ? function (k) { return c.get(k); } : function (k) { return c[k]; };
          if (get("type") !== "normal") { return; }
          all.push({ id: get("id"), base: get("id_base"), name: get("name"), set: get("set"), rarity: get("rarity"), value: get("value") });
        });
        if (!all.length) { return null; }
        const roll = Math.random();
        const want = roll < 1 / 25 ? "rare" : roll < 1 / 3 ? "uncommon" : "common";
        const pool = all.filter(function (c) { return c.rarity === want; });
        const from = pool.length ? pool : all;
        return from[Math.floor(Math.random() * from.length)];
      } catch (e) { return null; }
    }

    /* ---------------- the carton ---------------- */
    const stages = new Map();   /* stage element -> teardown */
    function mountStage(el) {
      if (stages.has(el)) { return; }
      const p = {
        name: el.dataset.name || "Pill", vendor: el.dataset.vendor || "X-Change", lasts: el.dataset.lasts || "",
        preg: Number(el.dataset.preg), a: el.dataset.a || "#ff5fae", b: el.dataset.b || "#ffffff", box: el.dataset.box || "#ff4fa3",
        card: el.dataset.card === "1",
      };
      el.innerHTML = "";
      const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = p.name + " · 1 capsule" + (p.card ? " + trading card" : "");
      el.appendChild(tag);
      stages.set(el, function () {});
      loadThree().then(function (THREE) { if (document.contains(el)) { build3d(THREE, el, p, tag); } }).catch(function () { buildFlat(el, p); });
    }
    function buildFlat(el, p) {
      const flat = document.createElement("div"); flat.className = "hce-rx-flat";
      flat.innerHTML = '<div class="carton" style="--box:' + p.box + ';--a:' + p.a + ';--b:' + p.b + '"><b></b><i></i><small></small></div>';
      flat.querySelector("b").textContent = p.name;
      flat.querySelector("small").textContent = (p.vendor === "X-Change" ? "X-CHANGE™" : p.vendor.toUpperCase()) + " · 1 CAPSULE · " + p.lasts.toUpperCase();
      el.appendChild(flat);
    }
    function build3d(THREE, el, p, tag) {
      const canvas = document.createElement("canvas"); el.appendChild(canvas);
      const hint = document.createElement("span"); hint.className = "hint"; hint.textContent = "Drag to turn · click to open the box"; el.appendChild(hint);
      const btn = document.createElement("button"); btn.className = "open"; btn.type = "button"; btn.textContent = "Open the box"; el.appendChild(btn);

      const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
      camera.position.set(0, 1.25, 5.1); camera.lookAt(0, 0.05, 0);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x8890b0, 0.85));
      const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(2.5, 4, 3); key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 4; scene.add(key);
      const rim = new THREE.DirectionalLight(0xff4fa3, 0.8); rim.position.set(-3, 2, -2); scene.add(rim);
      const fill = new THREE.DirectionalLight(0xbfd7ff, 0.5); fill.position.set(-2, 1, 3); scene.add(fill);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48), new THREE.ShadowMaterial({ opacity: 0.2 }));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -0.46; floor.receiveShadow = true; scene.add(floor);

      const rig = new THREE.Group(); scene.add(rig);
      const W = 1.5, H = 0.9, D = 0.42;
      const mk = function (w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
      const frontCanvas = mk(1024, 614), backCanvas = mk(1024, 614), topCanvas = mk(1024, 288), endCanvas = mk(288, 614);
      const ctex = function (c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
      const frontTex = ctex(frontCanvas), backTex = ctex(backCanvas), topTex = ctex(topCanvas), endTex = ctex(endCanvas);
      const board = function (map) { return new THREE.MeshStandardMaterial({ map: map, roughness: 0.82, metalness: 0 }); };
      const plainBoard = new THREE.MeshStandardMaterial({ color: 0xf4f4f7, roughness: 0.85 });
      const openEnd = new THREE.MeshStandardMaterial({ visible: false });
      const box = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), [openEnd, board(endTex), board(topTex), plainBoard, board(frontTex), board(backTex)]);
      box.castShadow = true; box.receiveShadow = true; rig.add(box);
      rig.add(new THREE.Mesh(new THREE.BoxGeometry(W - 0.03, H - 0.03, D - 0.03), new THREE.MeshStandardMaterial({ color: 0xd9d6cc, roughness: 0.95, side: THREE.BackSide })));
      const hinge = new THREE.Group(); hinge.position.set(W / 2, 0, -D / 2); rig.add(hinge);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.02, H - 0.02, D - 0.02), board(endTex));
      flap.position.set(0, 0, D / 2); flap.castShadow = true; hinge.add(flap);
      const tuck = new THREE.Mesh(new THREE.BoxGeometry(0.02, H - 0.12, 0.22), plainBoard);
      tuck.position.set(0, 0, D - 0.11); hinge.add(tuck);

      const vend = p.vendor === "X-Change" ? "X-CHANGE™" : p.vendor.toUpperCase();
      function braille(g, x, y, text) {
        g.fillStyle = "rgba(26,27,46,.35)";
        for (let c = 0; c < text.length; c++) {
          const code = text.charCodeAt(c);
          for (let d = 0; d < 6; d++) { if ((code >> d) & 1) { g.beginPath(); g.arc(x + c * 34 + (d % 2) * 14, y + Math.floor(d / 2) * 14, 4.5, 0, Math.PI * 2); g.fill(); } }
        }
      }
      (function paintCarton() {
        let g = frontCanvas.getContext("2d");
        g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1024, 614);
        g.fillStyle = p.box; g.fillRect(0, 0, 1024, 118); g.fillRect(0, 118, 22, 496);
        g.fillStyle = "#ffffff"; g.font = "600 40px system-ui, sans-serif"; g.textAlign = "left"; g.fillText(vend, 48, 74);
        g.textAlign = "right"; g.font = "500 26px ui-monospace, Consolas, monospace"; g.fillText("1 CAPSULE", 976, 72);
        g.textAlign = "left"; g.fillStyle = "#1a1b2e"; g.font = "800 " + (p.name.length > 9 ? 84 : 104) + "px system-ui, sans-serif";
        g.fillText(p.name, 50, 250);
        g.fillStyle = p.box; g.font = "600 34px system-ui, sans-serif"; g.fillText((p.lasts || "").replace(/^\w/, function (c) { return c.toUpperCase(); }) + " transformation capsule", 52, 312);
        g.fillStyle = "#5d6078"; g.font = "500 24px system-ui, sans-serif";
        g.fillText("Take one capsule with water. Read the leaflet before use.", 52, 372);
        g.fillText(isNaN(p.preg) || p.preg < 0 ? "Pregnancy risk: not established" : "Pregnancy risk while dosed: " + p.preg + "%", 52, 408);
        braille(g, 52, 470, p.name.slice(0, 14));
        g.fillStyle = "#1a1b2e"; g.font = "500 22px ui-monospace, Consolas, monospace";
        g.fillText("PL " + (10000 + p.name.length * 731) + "/000" + (p.name.length % 9), 52, 578);
        g.textAlign = "right"; g.fillText(p.card ? "FREE TRADING CARD INSIDE" : "NO TRADING CARD", 976, 578);
        g.save(); g.translate(880, 290); g.rotate(-0.5);
        g.fillStyle = p.a; g.beginPath(); g.roundRect(-90, -30, 90, 60, 30); g.fill();
        g.fillStyle = p.b; g.strokeStyle = "rgba(0,0,0,.15)"; g.beginPath(); g.roundRect(0, -30, 90, 60, 30); g.fill(); g.stroke(); g.restore();
        frontTex.needsUpdate = true;
        g = backCanvas.getContext("2d");
        g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1024, 614); g.fillStyle = p.box; g.fillRect(0, 0, 1024, 40);
        g.fillStyle = "#1a1b2e"; g.font = "700 30px system-ui, sans-serif"; g.textAlign = "left"; g.fillText(vend + "  " + p.name.toUpperCase(), 48, 92);
        g.font = "400 22px system-ui, sans-serif"; g.fillStyle = "#3a3b52";
        ["Read the leaflet on the site before you take this.", "Keep out of the sight and reach of children.", "Store below 25°C. Do not use after the date on the end flap.", "Summer City pharmacies only. Not for resale."].forEach(function (l, i) { g.fillText(l, 48, 150 + i * 36); });
        g.font = "500 20px ui-monospace, Consolas, monospace"; g.fillStyle = "#5d6078"; g.fillText("pharmacy.sc  ·  X-Press delivery", 48, 572);
        backTex.needsUpdate = true;
        g = topCanvas.getContext("2d"); g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1024, 288); g.fillStyle = p.box; g.fillRect(0, 0, 1024, 30);
        g.fillStyle = "#1a1b2e"; g.font = "800 96px system-ui, sans-serif"; g.textAlign = "left"; g.fillText(p.name, 48, 190);
        g.font = "500 30px ui-monospace, Consolas, monospace"; g.textAlign = "right"; g.fillText(vend + "  ·  1 CAPSULE", 976, 180); topTex.needsUpdate = true;
        g = endCanvas.getContext("2d"); g.fillStyle = "#ffffff"; g.fillRect(0, 0, 288, 614); g.fillStyle = p.box; g.fillRect(0, 0, 288, 30);
        g.save(); g.translate(144, 320); g.rotate(-Math.PI / 2); g.fillStyle = "#1a1b2e"; g.font = "800 88px system-ui, sans-serif"; g.textAlign = "center"; g.fillText(p.name, 0, 30); g.restore();
        endTex.needsUpdate = true;
      })();

      /* the blister */
      const blister = new THREE.Group(); rig.add(blister);
      const bCard = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.015), new THREE.MeshStandardMaterial({ color: 0xd8dae2, metalness: 0.85, roughness: 0.35 }));
      bCard.castShadow = true; blister.add(bCard);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.13, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, thickness: 0.06, roughness: 0.08, ior: 1.45, clearcoat: 1, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
      dome.scale.set(1.6, 0.9, 1); dome.rotation.x = -Math.PI / 2; dome.position.z = 0.008; blister.add(dome);
      const pill = new THREE.Group(); blister.add(pill);
      const R = 0.075, L = 0.26;
      const matA = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(p.a), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.2 });
      const matB = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(p.b), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.2 });
      function half(mat, sign) {
        const g = new THREE.Group();
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L / 2, 32, 1, true), mat);
        cyl.rotation.z = Math.PI / 2; cyl.position.x = sign * L / 4;
        const cap = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat);
        cap.rotation.z = sign > 0 ? -Math.PI / 2 : Math.PI / 2; cap.position.x = sign * L / 2;
        g.add(cyl, cap); return g;
      }
      pill.add(half(matA, -1), half(matB, 1)); pill.position.z = 0.008 + R * 0.7;
      const BL_IN = new THREE.Vector3(0.1, -0.05, 0), BL_EDGE = new THREE.Vector3(W / 2 + 0.36, -0.05, 0), BL_OUT = new THREE.Vector3(0.95, -0.05, 0.9);

      /* the trading card: one box, six materials */
      const loader = new THREE.TextureLoader();
      const cardGroup = new THREE.Group(); rig.add(cardGroup);
      const cardFront = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
      const backTexC = loader.load(assetUrl("img/tc/reverse.png")); backTexC.colorSpace = THREE.SRGBColorSpace;
      const cardBack = new THREE.MeshStandardMaterial({ map: backTexC, roughness: 0.5 });
      const cardEdge = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.8 });
      const cw = 0.58, chh = cw * 1024 / 732;
      const cardMesh = new THREE.Mesh(new THREE.BoxGeometry(cw, chh, 0.012), [cardEdge, cardEdge, cardEdge, cardEdge, cardFront, cardBack]);
      cardMesh.castShadow = true; cardGroup.add(cardMesh);
      const CD_IN = new THREE.Vector3(-0.1, 0, -0.08), CD_EDGE = new THREE.Vector3(W / 2 + 0.45, 0, -0.08), CD_OUT = new THREE.Vector3(-0.42, 0.22, 0.95);
      let drawn = null;
      function pickCard() {
        drawn = drawCard();
        if (drawn && drawn.base) {
          const t = loader.load(assetUrl("img/tc/" + drawn.base + ".png")); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
          cardFront.map = t; cardFront.needsUpdate = true;
          tag.textContent = p.name + " · card: " + drawn.name + " (" + drawn.rarity + ", $" + drawn.value + ")";
        } else {
          tag.textContent = p.name + " · trading card inside";
        }
      }

      let open = false, t0 = performance.now(), openAt = 0, drag = null, spinV = 0, idleY = 0, raf = 0;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const ease = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
      const clamp01 = function (x) { return Math.max(0, Math.min(1, x)); };
      function toggle() {
        open = !open; openAt = performance.now();
        if (open && p.card) { pickCard(); } else { tag.textContent = p.name + " · 1 capsule" + (p.card ? " + trading card" : ""); }
        btn.textContent = open ? "Close the box" : "Open the box";
      }
      btn.addEventListener("click", toggle);
      canvas.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, moved: false }; try { canvas.setPointerCapture(e.pointerId); } catch (e2) {} });
      canvas.addEventListener("pointermove", function (e) { if (!drag) { return; } const dx = e.clientX - drag.x; if (Math.abs(dx) > 2) { drag.moved = true; } spinV = dx * 0.01; rig.rotation.y += dx * 0.01; drag.x = e.clientX; });
      canvas.addEventListener("pointerup", function () { if (drag && !drag.moved) { toggle(); } drag = null; });
      canvas.addEventListener("pointercancel", function () { drag = null; });
      function resize() {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) { return; }
        if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) {
          renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
        }
      }
      function frame(now) {
        if (!document.contains(el)) { teardown(); return; }
        resize();
        const t = (now - t0) / 1000;
        const raw = Math.min(1, (now - openAt) / 2200);
        const a = open ? raw : 1 - raw;
        const flapK = ease(clamp01(a / 0.3));
        const b1 = ease(clamp01((a - 0.25) / 0.2)), b2 = ease(clamp01((a - 0.42) / 0.22));
        const c1 = ease(clamp01((a - 0.5) / 0.22)), c2 = ease(clamp01((a - 0.7) / 0.3));
        if (drag) { idleY = rig.rotation.y; }
        else if (Math.abs(spinV) > 0.0005) { rig.rotation.y += spinV; spinV *= 0.94; idleY = rig.rotation.y; }
        else if (!reduced && !open && raw >= 1) { idleY = -0.35 + Math.sin(t * 0.5) * 0.25; rig.rotation.y = idleY; }
        else if (open || raw < 1) { rig.rotation.y = idleY + (-0.55 - idleY) * flapK; }
        hinge.rotation.y = flapK * 1.9;
        if (b1 < 1) { blister.position.lerpVectors(BL_IN, BL_EDGE, b1); } else { blister.position.lerpVectors(BL_EDGE, BL_OUT, b2); }
        blister.rotation.set(0, -b2 * 0.35, b2 * 0.1);
        if (open && !reduced) { blister.position.y += Math.sin(t * 2.4) * 0.02 * b2; }
        cardGroup.visible = p.card;
        if (c1 < 1) { cardGroup.position.lerpVectors(CD_IN, CD_EDGE, c1); } else { cardGroup.position.lerpVectors(CD_EDGE, CD_OUT, c2); }
        cardGroup.rotation.set(c2 * -0.06, Math.PI + c2 * Math.PI * 1.06, c2 * 0.05);
        if (open && !reduced) { cardGroup.position.y += Math.sin(t * 2.0 + 1) * 0.02 * c2; }
        const s = 1 + c2 * 0.35; cardGroup.scale.set(s, s, s);
        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      }
      function teardown() {
        try { cancelAnimationFrame(raf); renderer.dispose(); } catch (e) {}
        stages.delete(el);
      }
      stages.set(el, teardown);
      raf = requestAnimationFrame(frame);
    }

    /* ---------------- wiring ---------------- */
    function scan() {
      injectStyle();
      document.querySelectorAll(".hce-rx-stage").forEach(function (el) { if (!el.hasAttribute("data-hce-wired")) { el.setAttribute("data-hce-wired", "1"); mountStage(el); } });
    }
    /* a side effect on the product page opens to its leaflet note */
    if (!window.__hceRxEffToggle) {
      window.__hceRxEffToggle = function (ev) {
        const head = ev.target.closest && ev.target.closest(".hce-rx-eff-head");
        if (!head) { return; }
        ev.preventDefault(); ev.stopPropagation();
        const li = head.closest(".hce-rx-eff");
        if (li) { li.classList.toggle("open"); }
      };
      document.addEventListener("click", window.__hceRxEffToggle, true);
    }
    function install() {
      const H = window.XLowe || window.Harlowe;
      if (!H) { return false; }
      /* a re-evaluated copy (hot-loading in the harness) replaces the previous listeners rather than adding to them */
      const prev = window.__hceRxScan;
      if (prev) { document.removeEventListener("xlowe:render", prev); if (typeof H.offRender === "function") { try { H.offRender(prev); } catch (e) {} } }
      window.__hceRxScan = scan;
      if (typeof H.onRender === "function") { H.onRender(scan); }
      document.addEventListener("xlowe:render", scan);
      scan();
      return true;
    }
    if (!install()) { let tries = 0; const timer = setInterval(function () { if (install() || ++tries > 120) { clearInterval(timer); } }, 250); }
    window.HCE_RX = Object.freeze({ scan: scan, drawCard: drawCard, loadThree: loadThree });
  } catch (e) {
    try { console.error("HCE pharmacy failed to load", e); } catch (e2) {}
  }
})();
