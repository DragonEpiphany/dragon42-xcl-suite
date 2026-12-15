/* Men's Wear Alt 1.0.0 (Men's Wear 0.1.22 with the alt pictures) - the men's racks at Bonwit Teller.
   Built on the game's own shop framework (GE.ShopShell, the same one the women's shop and the handbag floor use), with the
   women's shop's own classes, so it looks and behaves the same: cards, a detail view, stat bars, Buy, and a Closet tab.
   The catalog comes from the twee ($mw_db, set by "mens wear db"); ownership is $mw_owned, put-away items $mw_off. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  W.GE = W.GE || {};
  var GE = W.GE;
  var P = "ge-bonwit";
  var state = { tab: "shop", dept: "all" };

  function H() { return W.XLowe || W.Harlowe; }
  function v(name, d) { try { var x = H().variable(name); return x === undefined || x === null ? d : x; } catch (e) { return d; } }
  function setv(name, val) { try { H().variable(name, val); } catch (e) {} }
  function get(m, k, d) { if (m instanceof Map) return m.has(k) ? m.get(k) : d; if (m && typeof m === "object" && k in m) return m[k]; return d; }
  function arr(x) { return Array.isArray(x) ? x.slice() : []; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;"); }
  function title(s) { return String(s || "").split(" ").map(function (w) { return w === "and" ? w : w.charAt(0).toUpperCase() + w.slice(1); }).join(" "); }
  function money() { return Math.max(0, Math.floor(Number(get(v("$character", null), "money", 0)) || 0)); }
  function cash(n) { return "$" + Math.round(Number(n) || 0).toLocaleString("en-US"); }

  function db() { return v("$mw_db", null); }
  function order() { return arr(v("$mw_order", ["casual", "workout", "beach", "work_suit"])); }
  function item(k) { return get(db(), k, null); }
  function exists(k) { return !!item(k); }
  function owned() { return arr(v("$mw_owned", [])); }
  function off() { return arr(v("$mw_off", [])); }
  function isOwned(k) { return owned().indexOf(k) !== -1; }
  function isOff(k) { return off().indexOf(k) !== -1; }
  function male() { return v("$mw_male", false) === true; }
  function girlyItem(k) { return get(item(k), "girly", false) === true; }
  function locked(k) { return girlyItem(k) && v("$mw_girly", false) !== true; }
  function lockNote() { return String(v("$mw_girly_no", "") || "You put it back."); }
  function img(k) {
    var id = String(v("$mw_pid", "") || "");
    var core = arr(v("$mw_core", []));
    if (core.indexOf(id) === -1) id = core[0] || "ella";
    if (k === "work_oldsuit" && arr(v("$mw_oldimg", [])).indexOf(id) === -1) k = "work_suit";
    if (arr(v("$mw_noimg", [])).indexOf(id + "/" + k) !== -1) k = "casual"; /* 0.1.13: a look with no picture for him yet ($mw_noimg) */
    return "img/characters/menswear/" + id + "/" + k + ".jpg";
  }
  var WEARS = { casual: "Casual", stylin: "Evening", lounge: "Lounge", gym: "Activewear", beach: "Beach", office: "Officewear" };

  function badge(t, c) { return "<span class='" + P + "-badge " + esc(c || "") + "'>" + esc(t) + "</span>"; }
  function worn(k) { return arr(v("$mw_worn", [])).indexOf(k) !== -1; }
  var MEND = 15;
  /* 0.1.6: the tailor mends a worn item ($15). */
  /* 0.1.7: achievements. */
  function ach(id) { try { (window.XLowe || window.Harlowe).execute('(unless:(has_achievement:"' + id + '"))[(achievement:"' + id + '")]'); } catch (e) { console.warn("[Men's Wear] achievement", id, e); } }
  function mend(k) {
    if (!worn(k)) return { ok: false, msg: "That one's fine." };
    if (money() < MEND) return { ok: false, msg: "Not enough money." };
    payMoney(-MEND);
    setv("$mw_worn", arr(v("$mw_worn", [])).filter(function (x) { return x !== k; }));
    ach("mw-mend");
    return { ok: true, msg: "Mended for " + cash(MEND) + "." };
  }
  function payMoney(d) { try { if (typeof GE.changeMoney === "function") GE.changeMoney(d, { playSound: true, animate: true }); else { var ch = v("$character", null); if (ch instanceof Map) { ch.set("money", money() + d); setv("$character", ch); } } } catch (e) {} }
  function badges(k) {
    var it = item(k), b = [];
    var bonus = get(it, "bonus", "");
    if (bonus) b.push(badge(bonus, "bonus"));
    if (isOwned(k)) b.push(badge(isOff(k) ? "Owned (put away)" : "Owned", "owned"));
    if (isOwned(k) && worn(k)) b.push(badge("Worn: −2 sex appeal", ""));
    return b.join("");
  }
  function price(k) { var pr = Number(get(item(k), "price", 0)) || 0; return "<div class='" + P + "-price'><span>" + esc(pr > 0 ? cash(pr) : "Included") + "</span></div>"; }
  function stat(label, val) {
    var pct = Math.max(0, Math.min(100, (Number(val) || 0) * 10));
    return "<div class='" + P + "-statrow'><div class='" + P + "-statlabel'>" + esc(label) + "</div><div class='" + P + "-statbar'><div class='" + P + "-statfill' style='width:" + pct + "%'></div></div><div class='" + P + "-statval'>" + esc(val) + "/10</div></div>";
  }

  function canBuy(k) {
    if (!male()) return { ok: false, reason: v("$mw_why", "man") === "cut" ? "Nothing on this floor is cut for you." : "Men's sizes. Come back as a man." };
    if (isOwned(k)) return { ok: false, reason: k === "casual" ? "Your everyday clothes." : get(item(k), "of", "") ? "Comes with the " + String(get(item(get(item(k), "of", "")), "label", "outfit")).toLowerCase() + "." : get(item(k), "gift", false) ? "A gift." : "Already in your closet." };
    if (locked(k)) return { ok: false, reason: lockNote() };
    if (money() < Number(get(item(k), "price", 0))) return { ok: false, reason: "Not enough money." };
    return { ok: true };
  }
  function action(k) {
    if (state.tab === "closet") {
      if (worn(k)) return "<tw-link tabindex='0' data-action='mend' data-id='" + esc(k) + "'>Mend (" + cash(MEND) + ")</tw-link> " + (isOff(k) ? "<tw-link tabindex='0' data-action='wear' data-id='" + esc(k) + "'>Wear it</tw-link>" : "<tw-link tabindex='0' data-action='putaway' data-id='" + esc(k) + "'>Put it away</tw-link>");
      return isOff(k) ? "<tw-link tabindex='0' data-action='wear' data-id='" + esc(k) + "'>Wear it</tw-link>"
                      : "<tw-link tabindex='0' data-action='putaway' data-id='" + esc(k) + "'>Put it away</tw-link>";
    }
    var c = canBuy(k);
    return c.ok ? "<tw-link tabindex='0' data-action='buy' data-id='" + esc(k) + "'>Buy</tw-link>" : "<span class='" + P + "-card-note'>" + esc(c.reason) + "</span>";
  }
  function card(k) {
    var it = item(k);
    return GE.ShopShell.card({
      prefix: P, className: P + "-card" + (state.tab === "shop" && !canBuy(k).ok && !isOwned(k) ? " is-disabled" : ""), id: k,
      name: title(get(it, "name", k)), imageClass: P + "-imgwrap", image: img(k), kicker: get(it, "label", k),
      desc: get(it, "desc", ""), badges: badges(k), foot: price(k) + "<div class='" + P + "-actions'>" + action(k) + "</div>"
    });
  }
  function detail(k) {
    var it = item(k);
    var wears = arr(get(it, "wears", [])).map(function (w) { return WEARS[w] || title(w); }).join(", ");
    return "<div class='" + P + "-popup-img'><img src='" + esc(img(k)) + "' alt=''></div>" +
      "<div class='" + P + "-popup-copy'>" +
      "<div class='" + P + "-popup-kicker'>" + esc(get(it, "label", k)) + "</div>" +
      "<div class='" + P + "-popup-title'>" + esc(title(get(it, "name", k))) + "</div>" +
      "<div class='" + P + "-popup-desc'>" + esc(get(it, "desc", "")) + "</div>" +
      "<div class='" + P + "-popup-flavor'>" + esc(get(it, "flavor", "")) + "</div>" +
      "<div class='" + P + "-popup-price'>" + price(k) + "</div>" +
      "<div class='" + P + "-popup-stats'>" + stat("Sex appeal", get(it, "appeal", 0)) + stat("Comfort", get(it, "comfort", 0)) + stat("Durability", get(it, "durability", 0)) + stat("Fit", get(it, "fit", 0)) + "</div>" +
      "<div class='" + P + "-badges " + P + "-popup-badges'>" + badges(k) + "</div>" +
      (wears ? "<div class='" + P + "-popup-row'><strong>Wears:</strong> " + esc(wears) + "</div>" : "") +
      "<div class='" + P + "-popup-row'><strong>Outfit:</strong> " + esc(title(get(it, "top", ""))) + "; " + esc(title(get(it, "bottom", ""))) + "; " + esc(title(get(it, "shoes", ""))) + "</div>" +
      "<div class='" + P + "-popup-actions'>" + action(k) + "</div>" +
      "</div>";
  }
  function chip(act, label, val, on) { return "<tw-link tabindex='0' class='" + P + "-chip " + (on ? "active" : "") + "' data-action='" + esc(act) + "' data-value='" + esc(val) + "'>" + esc(label) + "</tw-link>"; }
  /* (partner, 2026-12-06) departments, like the women's floor. */
  var DEPTS = ["Casual", "Activewear", "Beach", "Office", "Formal", "The Pink Rack"];
  function dept(k) { return String(get(item(k), "dept", "Casual") || "Casual"); }
  function render(ui) {
    var keys = order().filter(exists).filter(function (k) { return !get(item(k), "gift", false) || isOwned(k); });
    if (state.tab === "closet") keys = keys.filter(isOwned);
    var present = DEPTS.filter(function (d) { return keys.some(function (k) { return dept(k) === d; }); });
    if (state.dept !== "all" && present.indexOf(state.dept) === -1) state.dept = "all";
    if (state.dept !== "all") keys = keys.filter(function (k) { return dept(k) === state.dept; });
    var body = ui.wrapper.querySelector("." + P + "-body");
    var h = "<div class='" + P + "-tabs'>" + chip("tab", "Shop", "shop", state.tab === "shop") + chip("tab", "Closet", "closet", state.tab === "closet") + "</div>";
    h += "<div class='" + P + "-tabs' style='margin-top:6px;flex-wrap:wrap'>" + chip("dept", "All", "all", state.dept === "all") + present.map(function (d) { return chip("dept", d, d, state.dept === d); }).join("") + "</div>";
    h += "<section class='" + P + "-panel'><div class='" + P + "-panel-note'>";
    if (!male()) h += "<strong>Men's floor:</strong> " + (v("$mw_why", "man") === "cut" ? "browse all you like, but nothing here is cut for you." : "browse all you like, but the tailor only fits men.");
    else if (state.tab === "shop") h += "<strong>Men's floor:</strong> " + (state.dept === "The Pink Rack" ? "the little pink rack in the back. Nobody's looking. Probably." : state.dept === "all" ? "pick a department, or browse everything. What you own gets worn on its own when the day calls for it (the first one you own in each department, unless you plan otherwise)." : esc(state.dept) + ". Worn on its own when the day calls for it.");
    else h += "<strong>Your closet:</strong> put something away and you'll go back to your old clothes for that part of the day. The tailor mends anything worn for " + cash(MEND) + ".";
    h += "</div>";
    if (!keys.length) {
      h += "<div class='" + P + "-empty'><div class='" + P + "-empty-title'>" + (state.tab === "closet" ? "Nothing here yet." : "The racks are empty.") + "</div><div class='" + P + "-empty-copy'>" + (state.tab === "closet" ? "Buy something on the Shop tab." : "Check back later.") + "</div></div>";
    } else {
      h += "<div class='" + P + "-grid'>" + keys.map(card).join("") + "</div>";
    }
    h += "</section>";
    body.innerHTML = h;
  }
  function buy(k) {
    var c = canBuy(k);
    if (!c.ok) return { ok: false, msg: c.reason };
    var p = Number(get(item(k), "price", 0));
    payMoney(-p);
    var add = [k], w = get(item(k), "with", ""); if (w && exists(w) && !isOwned(w)) add.push(w);
    setv("$mw_owned", owned().concat(add));
    return { ok: true, msg: "Wrapped " + title(get(item(k), "name", k)) + " for " + cash(p) + "." };
  }
  function wear(k) { setv("$mw_off", off().filter(function (x) { return x !== k; })); return { ok: true, msg: "Back in rotation." }; }
  function putaway(k) { var o = off(); if (o.indexOf(k) === -1) o.push(k); setv("$mw_off", o); return { ok: true, msg: "Put away." }; }

  /* 0.1.0 (tester feedback): the men's pictures are square, not the women's tall 9:16. Cards stack the square picture on top with
     the text below; the detail popup's picture is square too. Only inside the men's shop and overlays (class mw-sq). */
  function squareCss() {
    if (document.getElementById("mw-sq-css")) return;
    var st = document.createElement("style"); st.id = "mw-sq-css";
    st.textContent =
      ".mw-sq ." + P + "-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,13.5rem),1fr))}" +
      ".mw-sq ." + P + "-card{grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr;min-height:0}" +
      ".mw-sq ." + P + "-imgwrap,.mw-sq ." + P + "-imgwrap:not(." + P + "-bag-imgwrap){aspect-ratio:1/1;inline-size:100%;min-height:0;align-self:start}" +
      ".mw-sq ." + P + "-imgwrap img{object-fit:cover;object-position:center top}" +
      ".mw-sq ." + P + "-card-copy{display:flex;flex-direction:column;min-width:0}" +
      ".mw-sq ." + P + "-card-foot{margin-top:auto}" +
      ".mw-sq ." + P + "-popup-img{aspect-ratio:1/1;max-height:52vh}" +
      ".mw-sq ." + P + "-popup-img img{object-fit:cover}";
    document.head.appendChild(st);
  }
  function mount(sel) {
    squareCss();
    try { var mel = typeof sel === "string" ? document.querySelector(sel) : sel; if (mel) mel.classList.add("mw-sq"); } catch (e) {}
    if (!GE.ShopShell || !GE.ShopDetailView) { var el = typeof sel === "string" ? document.querySelector(sel) : sel; if (el) el.innerHTML = "<p>The men's floor is closed (this game version has no shop framework).</p>"; return null; }
    return GE.ShopShell.mount(sel, {
      key: "_mensWearUI", className: P + "-ui", shellHtml: "<div class='" + P + "-shell'><div class='" + P + "-body'></div></div>",
      detail: { listSelector: "." + P + "-shell", detailClass: P + "-detail " + P + "-popup-frame", render: detail, getTitle: function (k) { return title(get(item(k), "name", k)); } },
      tracker: { deferActions: ["buy"], cancelActions: [], shouldPatch: function () { return true; } },
      cardSelector: "." + P + "-card", copySelector: "." + P + "-card-copy", pulseClass: P + "-pulse",
      replaceActions: [], exists: exists,
      render: function (ui) { render(ui); },
      patch: function (k) { if (!exists(k)) return null; if (state.tab === "closet" && !isOwned(k)) return ""; return card(k); },
      actions: { buy: buy, wear: wear, putaway: putaway, mend: mend },
      onAction: function (act, el, ui) { if (act === "tab") { state.tab = el.getAttribute("data-value") || "shop"; GE.ShopShell.play("tab"); ui.refresh(); } else if (act === "dept") { state.dept = el.getAttribute("data-value") || "all"; GE.ShopShell.play("tab"); ui.refresh(); } }
    });
  }

  /* ── 0.1.0: the men's outfit planner and wardrobe (an overlay, in the shop's style). ── */
  var SLOTS = [["1", "Morning"], ["2", "Daytime"], ["3", "Evening"]];
  var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  var OFFICE = ["Find a job", "Go to work", "Go to SWP HQ"];
  var OUT = ["Hit the bar", "Go clubbing"];
  function suit(k) { return get(item(k), "suit", false) === true; }
  function outOk(k) { return get(item(k), "out", false) === true; }
  function goingOut() { var k = String(v("$mw_out", "") || ""); return k && isOwned(k) && !isOff(k) ? k : ""; }
  function autoFor(act) { act = String(act || ""); if (OFFICE.indexOf(act) !== -1) { var su = order().filter(function (k) { return suit(k) && k !== "work_oldsuit" && isOwned(k) && !isOff(k); }); if (su.length) return su[0]; return isOwned("work_oldsuit") ? "work_oldsuit" : "work_suit"; } if (OUT.indexOf(act) !== -1) return goingOut() || "casual"; if (act === "Workout") { var gy = order().filter(function (k) { return get(item(k), "group", "") === "gym" && isOwned(k) && !isOff(k) && !locked(k); }); return gy[0] || "casual"; } if (act === "Go to the beach") return "beach"; return "casual"; }
  function plain(m) { var o = {}; if (m instanceof Map) m.forEach(function (x, k) { o[k] = x; }); else if (m && typeof m === "object") Object.keys(m).forEach(function (k) { o[k] = m[k]; }); return o; }
  function toMap(o) { var m = new Map(); Object.keys(o).forEach(function (k) { m.set(k, o[k]); }); return m; }
  function label(k) { if (k === "default") return "Old clothes"; if (k === "auto") return "Auto"; return get(item(k), "label", k); }
  function overlay(inner) {
    close();
    var o = document.createElement("div"); o.id = "mw-overlay";
    squareCss(); o.className = "mw-sq";
    o.style.cssText = "position:fixed;inset:0;z-index:9000;background:rgba(20,10,30,.6);display:flex;align-items:center;justify-content:center;padding:2vh 2vw";
    o.innerHTML = "<div class='" + P + "-ui' style='max-width:980px;width:100%;max-height:94vh;overflow:auto'><div class='" + P + "-shell'><div class='" + P + "-body'>" + inner + "</div></div></div>";
    o.addEventListener("click", function (e) { if (e.target === o) close(); });
    document.body.appendChild(o); return o;
  }
  function close() { var o = document.getElementById("mw-overlay"); if (o) o.remove(); }
  function redress() { try { (W.XLowe || W.Harlowe).displayPassage ? (W.XLowe || W.Harlowe).displayPassage("mens wear redress") : null; } catch (e) {} }
  function thumb(k, h) {
    if (k === "default" || k === "auto") return "<div style='height:" + h + "px;display:flex;align-items:center;justify-content:center;opacity:.6;font-size:28px'>" + (k === "auto" ? "✨" : "👕") + "</div>";
    return "<img src='" + esc(img(k)) + "' alt='' style='height:" + h + "px;width:" + h + "px;object-fit:cover;border-radius:8px'>";
  }
  function choiceChip(attr, k, on) {
    return "<tw-link tabindex='0' class='" + P + "-chip " + (on ? "active" : "") + "' " + attr + " style='display:inline-flex;flex-direction:column;align-items:center;gap:4px;padding:6px'>" + thumb(k, 74) + "<span>" + esc(label(k)) + "</span></tw-link>";
  }
  function planner() {
    var plan = plain(v("$mw_plan", null)); var week = plain(v("$mw_week", null)); var acts = arr(v("$mw_acts", [])); var out = String(v("$mw_out", "") || ""); if (out && !isOwned(out)) out = "";
    var opts = ["auto"].concat(order().filter(isOwned).filter(function (k) { return !locked(k); }));
    function draw() {
      var h = "<div class='" + P + "-panel-note'><strong>Plan your outfits.</strong> Auto dresses you for whatever you're doing; pick something to wear it anyway.</div>";
      SLOTS.forEach(function (sl, i) {
        var cur = plan[sl[0]] || "auto"; if (cur === "default") cur = "auto"; var act = acts[i] || "";
        var auto = autoFor(act); var autoOwned = isOwned(auto) && !isOff(auto);
        h += "<section class='" + P + "-panel' style='margin-top:10px'><div class='" + P + "-chiprow' style='align-items:center'><span style='min-width:110px'><strong>" + sl[1] + "</strong><br><small>" + esc(act || "—") + "</small></span>";
        h += opts.map(function (k) { return choiceChip("data-slot='" + sl[0] + "' data-pick='" + k + "'", k, cur === k); }).join("");
        h += "</div>" + (cur === "auto" ? "<div class='" + P + "-panel-note'><small>Auto: " + esc(autoOwned ? label(auto) : label("casual")) + "</small></div>" : "") + "</section>";
      });
      /* (partner, 2026-12-06) suits for a night out: what Auto puts on for the bar or clubbing. */
      var outs = order().filter(function (k) { return outOk(k) && isOwned(k); });
      if (outs.length) {
        h += "<section class='" + P + "-panel' style='margin-top:10px'><div class='" + P + "-panel-note'><strong>Going out.</strong> What Auto puts on when you hit the bar or go clubbing.</div><div class='" + P + "-chiprow' style='flex-wrap:wrap'>" + choiceChip("data-out='casual'", "casual", !out) + outs.map(function (k) { return choiceChip("data-out='" + k + "'", k, out === k); }).join("") + "</div></section>";
      }
      /* 0.1.6 (user's pick): a plan for each day of the week, e.g. pinstripe Mondays. Today's plan above beats it on the day you save it. */
      var wopts = ["auto"].concat(order().filter(isOwned).filter(function (k) { return !locked(k); }));
      h += "<section class='" + P + "-panel' style='margin-top:10px'><div class='" + P + "-panel-note'><strong>Every week.</strong> What to wear on each day of the week. A plan you save for today wins on that day; Auto fills in the rest.</div><table style='width:100%;border-collapse:collapse;font-size:13px'><tr><th></th>" + SLOTS.map(function (sl) { return "<th style='text-align:left;padding:2px 4px'>" + sl[1] + "</th>"; }).join("") + "</tr>";
      DAYS.forEach(function (d) {
        h += "<tr><td style='padding:2px 6px 2px 0'><strong>" + d.slice(0, 3) + "</strong></td>" + SLOTS.map(function (sl) { var cur = week[d + "|" + sl[0]] || "auto"; return "<td style='padding:2px 4px'><select data-wk='" + d + "|" + sl[0] + "' style='width:100%'>" + wopts.map(function (k) { return "<option value='" + esc(k) + "'" + (k === cur ? " selected" : "") + ">" + esc(label(k)) + "</option>"; }).join("") + "</select></td>"; }).join("") + "</tr>";
      });
      h += "</table></section>";
      h += "<div class='" + P + "-actions' style='margin-top:12px;display:flex;gap:10px;justify-content:center'><tw-link tabindex='0' data-mw='save'>Save plan</tw-link><tw-link tabindex='0' data-mw='close'>Cancel</tw-link></div>";
      return h;
    }
    var o = overlay(draw());
    o.addEventListener("change", function (e) { var t = e.target; if (t.dataset && t.dataset.wk) { if (t.value === "auto") delete week[t.dataset.wk]; else week[t.dataset.wk] = t.value; } });
    o.addEventListener("click", function (e) {
      var t = e.target.closest("[data-pick],[data-mw],[data-out]"); if (!t) return;
      if (t.dataset.out) { out = t.dataset.out === "casual" ? "" : t.dataset.out; try { GE.ShopShell.play("tab"); } catch (x) {} o.querySelector("." + P + "-body").innerHTML = draw(); return; }
      if (t.dataset.pick) { plan[t.dataset.slot] = t.dataset.pick; try { GE.ShopShell.play("tab"); } catch (x) {} o.querySelector("." + P + "-body").innerHTML = draw(); return; }
      if (t.dataset.mw === "save") { setv("$mw_plan", toMap(plan)); setv("$mw_plan_day", Number(v("$day", 0)) || 0); setv("$mw_week", toMap(week)); setv("$mw_out", out); close(); try { GE.ShopShell.play("ok"); } catch (x) {} redress(); return; }
      if (t.dataset.mw === "close") close();
    });
  }
  function wardrobe() {
    var opts = order().filter(isOwned).concat(["naked"]);
    var day = Number(v("$day", 0)) || 0, time = Number(v("$time", 0)) || 0;
    var here = String(v("$current_location", "") || ""); var home = arr(v("$mw_home", [])).indexOf(here) !== -1;
    function draw() {
      var h = "<div class='" + P + "-panel-note'><strong>Your wardrobe.</strong> Change into something now; it lasts until the next part of the day.</div><div class='" + P + "-grid'>";
      opts.forEach(function (k) {
        var it = item(k);
        if (k === "naked") {
          h += "<article class='" + P + "-card" + (home ? "" : " is-disabled") + "'><div class='" + P + "-imgwrap'><img src='" + esc(img("naked")) + "' alt='' style='width:100%;height:100%;object-fit:cover'></div><div class='" + P + "-card-copy'><div class='" + P + "-card-kicker'>Undressed</div><div class='" + P + "-card-title'>Nothing at all</div><div class='" + P + "-card-desc'>Only at home. You get dressed again before you go anywhere.</div><div class='" + P + "-card-foot'><div class='" + P + "-actions'>" + (home ? "<tw-link tabindex='0' data-wear='naked'>Strip</tw-link>" : "<span class='" + P + "-card-note'>Not outside the house.</span>") + "</div></div></div></article>";
          return;
        }
        if (locked(k)) {
          h += "<article class='" + P + "-card is-disabled'><div class='" + P + "-imgwrap'><img src='" + esc(img(k)) + "' alt='' style='width:100%;height:100%;object-fit:cover'></div><div class='" + P + "-card-copy'><div class='" + P + "-card-kicker'>" + esc(get(it, "label", k)) + "</div><div class='" + P + "-card-title'>" + esc(title(get(it, "name", k))) + "</div><div class='" + P + "-card-foot'><div class='" + P + "-actions'><span class='" + P + "-card-note'><em>" + esc(lockNote()) + "</em></span></div></div></div></article>";
          return;
        }
        h += "<article class='" + P + "-card'><div class='" + P + "-imgwrap'>" + (k === "default" ? thumb(k, 150) : "<img src='" + esc(img(k)) + "' alt='' style='width:100%;height:100%;object-fit:cover'>") + "</div><div class='" + P + "-card-copy'><div class='" + P + "-card-kicker'>" + esc(k === "default" ? "Basics" : get(it, "label", k)) + "</div><div class='" + P + "-card-title'>" + esc(k === "default" ? "Your old tee and sweats" : title(get(it, "name", k))) + "</div><div class='" + P + "-badges'>" + (k === "default" ? "" : badges(k)) + "</div><div class='" + P + "-card-foot'><div class='" + P + "-actions'><tw-link tabindex='0' data-wear='" + k + "'>Wear now</tw-link></div></div></div></article>";
      });
      h += "</div>" + makeupPanel() + accPanel() + "<div class='" + P + "-actions' style='margin-top:12px;display:flex;justify-content:center'><tw-link tabindex='0' data-mw='close'>Close</tw-link></div>";
      return h;
    }
    /* 0.1.0 (partner's request): makeup, with the game's own looks. Same rule as the sissy outfits; lasts until a shower or the day ends. */
    function makeupPanel() {
      var db = v("$mw_mu_db", null); var ord = arr(v("$mw_mu_order", [])); if (!db || !ord.length) return "";
      var mu = v("$mw_mu", null); var cur = get(mu, "day", -1) === day ? String(get(mu, "look", "")) : "";
      var id = String(v("$mw_pid", "") || ""); var g = String(v("$mw_g", "casual") || "casual"); var have = arr(get(v("$mw_muimg", null), id + "/" + g, []));
      var girly = v("$mw_girly", false) === true;
      var h = "<section class='" + P + "-panel' style='margin-top:12px'><div class='" + P + "-panel-note'><strong>Makeup.</strong> " + (girly ? "It lasts until you shower or the day ends." : "<em>" + esc(lockNote()) + "</em>") + "</div>";
      if (!girly) return h + "</section>";
      h += "<div class='" + P + "-chiprow' style='flex-wrap:wrap'>";
      ord.forEach(function (k) {
        var it = get(db, k, null); if (!it) return;
        var src = have.indexOf(k) !== -1 ? "img/characters/menswear/" + id + "/" + g + "_" + k + ".jpg" : img(g);
        h += "<tw-link tabindex='0' class='" + P + "-chip " + (cur === k ? "active" : "") + "' data-mu='" + esc(k) + "' title='" + esc(get(it, "desc", "")) + "' style='display:inline-flex;flex-direction:column;align-items:center;gap:4px;padding:6px;max-width:110px'><img src='" + esc(src) + "' alt='' style='height:74px;width:74px;object-fit:cover;border-radius:8px'><span>" + esc(get(it, "name", k)) + "</span></tw-link>";
      });
      if (cur) h += "<tw-link tabindex='0' class='" + P + "-chip' data-mu='off' style='align-self:center'>Wash it off</tw-link>";
      h += "</div>" + (cur && have.indexOf(cur) === -1 ? "<div class='" + P + "-panel-note'><small>No picture of this look with what you're wearing yet. You're still wearing it.</small></div>" : "") + "</section>";
      return h;
    }
    /* 0.1.6 accessories: reading glasses on/off, a spray of cologne, and the watch you have on (the game's own watches). */
    function accPanel() {
      var acc = arr(v("$mw_acc", [])); var n = Number(v("$mw_cologne_n", 0)) || 0; var col = v("$mw_col", null); var colOn = col && get(col, "day", -1) === day;
      var watch = String(v("$watch_equipped", "") || ""); var mens = ["gmt watch", "dive watch", "chronograph watch", "unisex watch"].indexOf(watch) !== -1;
      if (acc.indexOf("glasses") === -1 && !n && !colOn && !mens) return "";
      var h = "<section class='" + P + "-panel' style='margin-top:12px'><div class='" + P + "-panel-note'><strong>Accessories.</strong></div><div class='" + P + "-chiprow' style='flex-wrap:wrap;align-items:center;gap:8px'>";
      if (acc.indexOf("glasses") !== -1) { var on = v("$mw_glasses", false) === true; h += "<tw-link tabindex='0' class='" + P + "-chip " + (on ? "active" : "") + "' data-acc='glasses'>👓 Reading glasses: " + (on ? "on" : "off") + "</tw-link>"; }
      if (n > 0 || colOn) h += colOn ? "<span class='" + P + "-chip active'>🧴 Cologne on (" + n + " left)</span>" : "<tw-link tabindex='0' class='" + P + "-chip' data-acc='cologne'>🧴 Spray cologne (" + n + " left)</tw-link>";
      if (mens) h += "<span class='" + P + "-chip'>⌚ " + esc(title(watch)) + ": +1 🍀 at work</span>";
      return h + "</div><div class='" + P + "-panel-note'><small>Glasses: +1 🧠 at work and at the museum. Cologne: +1 attraction the next time someone warms to you on a date or a night out; it fades in the shower or overnight.</small></div></section>";
    }
    var o = overlay(draw());
    o.addEventListener("click", function (e) {
      var ac = e.target.closest("[data-acc]"); if (ac) { if (ac.dataset.acc === "glasses") setv("$mw_glasses", !(v("$mw_glasses", false) === true)); else if (ac.dataset.acc === "cologne") { var nn = Number(v("$mw_cologne_n", 0)) || 0; if (nn > 0) { setv("$mw_cologne_n", nn - 1); setv("$mw_col", toMap({ day: day })); if (nn - 1 === 0) ach("mw-cologne"); } } try { GE.ShopShell.play("ok"); } catch (x) {} redress(); var bb = o.querySelector("." + P + "-body"); if (bb) bb.innerHTML = draw(); return; }
      var mt = e.target.closest("[data-mu]"); if (mt) { var mk = mt.dataset.mu; setv("$mw_mu", mk === "off" ? 0 : toMap({ look: mk, day: day })); try { GE.ShopShell.play("ok"); } catch (x) {} redress(); var b = o.querySelector("." + P + "-body"); if (b) setTimeout(function () { b.innerHTML = draw(); }, 150); return; }
      var t = e.target.closest("[data-wear],[data-mw]"); if (!t) return;
      if (t.dataset.wear === "naked") { setv("$mw_nk", toMap({ slot: day * 10 + time, loc: here })); close(); try { GE.ShopShell.play("ok"); } catch (x) {} redress(); return; }
      if (t.dataset.wear) { setv("$mw_nk", 0); setv("$mw_now", toMap({ slot: day * 10 + time, g: t.dataset.wear })); close(); try { GE.ShopShell.play("ok"); } catch (x) {} redress(); return; }
      if (t.dataset.mw === "close") close();
    });
  }
  /* ── 0.1.6: the men's rack at the Salvation Armani, run on the women's rack's own numbers:
     buying: a few markdowns, new every three days, 38–62% of the tag (by kind, sturdier pieces cost a bit more);
     selling: officewear 45% of the tag, going out 42%, everyday 38%, activewear 33%, beachwear 30%, ±1% per durability point from 5, at most 50%;
     they won't buy your everyday clothes, keepsakes, gifts, worn pieces, or what you have on. Mending: $15, same as the tailor. ── */
  var BUYK = { casual: .5, office: .55, stylin: .52, gym: .48, beach: .5 };
  var SELLK = { casual: .38, office: .45, stylin: .42, gym: .33, beach: .3 };
  function kind(k) { var it = item(k); if (get(it, "dept", "") === "Formal") return "stylin"; var g = String(get(it, "group", "casual")); return g === "office" || g === "gym" || g === "beach" ? g : "casual"; }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; }
  function cycle() { return Math.floor((Number(v("$day", 1)) || 1) / 3); }
  function rackPrice(k) { var p = Number(get(item(k), "price", 0)) || 0; var d = Number(get(item(k), "durability", 5)) || 5; var f = BUYK[kind(k)] + (hash("buy|" + cycle() + "|" + k) - .5) * .12; if (d >= 8) f += .03; if (d <= 3) f -= .04; f = Math.max(.38, Math.min(.62, f)); return Math.round(p * f); }
  function sellRule(k) {
    if (!isOwned(k)) return { ok: false, reason: "Not yours." };
    if (k === "casual") return { ok: false, reason: "Your everyday clothes. You'd have nothing to wear." };
    if (k === "work_oldsuit") return { ok: false, reason: "Your stepdad's. That one feels too personal to sell." };
    if (get(item(k), "of", "")) return { ok: false, reason: "Goes with the " + String(get(item(get(item(k), "of", "")), "label", "outfit")).toLowerCase() + "." };
    if (worn(k)) return { ok: false, reason: "It looks worn. They'd buy it mended." };
    var g = String(v("$mw_g", "") || ""); var w = get(item(k), "with", "");
    if (g === k || (w && g === w)) return { ok: false, reason: "You're wearing it." };
    return { ok: true, reason: "" };
  }
  function sellQuote(k) { if (!sellRule(k).ok) return 0; var p = Number(get(item(k), "price", 0)) || 0; var d = Number(get(item(k), "durability", 5)) || 5; var f = Math.max(0, Math.min(.5, SELLK[kind(k)] + (d - 5) * .01)); return Math.round(p * f); }
  function rack() {
    var keys = order().filter(exists).filter(function (k) { var it = item(k); return !get(it, "gift", false) && (Number(get(it, "price", 0)) || 0) > 0 && !isOwned(k); });
    keys.sort(function (a, b) { return hash("rack|" + cycle() + "|" + a) - hash("rack|" + cycle() + "|" + b); });
    return keys.slice(0, 4);
  }
  function thrift() {
    var tab = "buy"; var msg = "";
    function cardT(k, foot, note, dis) {
      var it = item(k);
      return "<article class='" + P + "-card" + (dis ? " is-disabled" : "") + "'><div class='" + P + "-imgwrap'><img src='" + esc(img(k)) + "' alt='' style='width:100%;height:100%;object-fit:cover'></div><div class='" + P + "-card-copy'><div class='" + P + "-card-kicker'>" + esc(get(it, "label", k)) + "</div><div class='" + P + "-card-title'>" + esc(title(get(it, "name", k))) + "</div>" + (note ? "<div class='" + P + "-card-desc'>" + note + "</div>" : "") + "<div class='" + P + "-card-foot'><div class='" + P + "-actions'>" + foot + "</div></div></div></article>";
    }
    function draw() {
      var h = "<div class='" + P + "-tabs'>" + chip("ttab", "New-to-you rack", "buy", tab === "buy") + chip("ttab", "Sell", "sell", tab === "sell") + chip("ttab", "Mend", "mend", tab === "mend") + "</div>";
      h += msg ? "<div class='" + P + "-panel-note'><mark>" + esc(msg) + "</mark></div>" : "";
      var keys = [];
      if (tab === "buy") {
        keys = rack();
        h += "<div class='" + P + "-panel-note'><strong>The men's rack.</strong> A few markdowns. The rack changes every three days.</div>";
        h += keys.length ? "<div class='" + P + "-grid'>" + keys.map(function (k) { var pr = rackPrice(k), full = Number(get(item(k), "price", 0)) || 0, lock = locked(k), ok = !lock && money() >= pr; return cardT(k, lock ? "<span class='" + P + "-card-note'><em>" + esc(lockNote()) + "</em></span>" : ok ? "<tw-link tabindex='0' data-t='buy' data-id='" + esc(k) + "'>Buy " + cash(pr) + "</tw-link>" : "<span class='" + P + "-card-note'>" + cash(pr) + ". Not enough money.</span>", "<s>" + cash(full) + "</s> " + cash(pr) + " · " + Math.round((1 - pr / Math.max(1, full)) * 100) + "% off · inspected, not perfect", !ok); }).join("") + "</div>" : "<div class='" + P + "-panel-note'>Nothing your size today. You own everything they'd stock.</div>";
      } else if (tab === "sell") {
        keys = order().filter(isOwned).filter(exists);
        h += "<div class='" + P + "-panel-note'><strong>Your closet, appraised.</strong> Officewear sells best, going-out pieces close behind; everyday, activewear and beachwear get thrift-store math.</div>";
        h += "<div class='" + P + "-grid'>" + keys.map(function (k) { var r = sellRule(k), q = sellQuote(k); return cardT(k, r.ok ? "<tw-link tabindex='0' data-t='sell' data-id='" + esc(k) + "'>Sell for " + cash(q) + "</tw-link>" : "<span class='" + P + "-card-note'>" + esc(r.reason) + "</span>", r.ok ? "They pay " + Math.round(q / Math.max(1, Number(get(item(k), "price", 0)) || 1) * 100) + "% of " + cash(get(item(k), "price", 0)) : "", !r.ok); }).join("") + "</div>";
      } else {
        keys = order().filter(isOwned).filter(worn);
        h += "<div class='" + P + "-panel-note'><strong>Mending.</strong> " + cash(MEND) + " a piece, same as the tailor.</div>";
        h += keys.length ? "<div class='" + P + "-grid'>" + keys.map(function (k) { return cardT(k, money() >= MEND ? "<tw-link tabindex='0' data-t='mend' data-id='" + esc(k) + "'>Mend " + cash(MEND) + "</tw-link>" : "<span class='" + P + "-card-note'>Not enough money.</span>", "Looks worn: −2 sex appeal.", false); }).join("") + "</div>" : "<div class='" + P + "-panel-note'>Nothing of yours needs mending.</div>";
      }
      h += "<div class='" + P + "-actions' style='margin-top:12px;display:flex;justify-content:center'><tw-link tabindex='0' data-mw='close'>Done</tw-link></div>";
      return h;
    }
    var o = overlay(draw());
    o.addEventListener("click", function (e) {
      var c = e.target.closest("[data-action='ttab']"); if (c) { tab = c.getAttribute("data-value") || "buy"; msg = ""; try { GE.ShopShell.play("tab"); } catch (x) {} o.querySelector("." + P + "-body").innerHTML = draw(); return; }
      var t = e.target.closest("[data-t],[data-mw]"); if (!t) return;
      if (t.dataset.mw === "close") { close(); return; }
      var k = t.dataset.id, a = t.dataset.t;
      if (a === "buy") { var pr = rackPrice(k); if (money() < pr || isOwned(k) || locked(k)) return; payMoney(-pr); var add = [k], w = get(item(k), "with", ""); if (w && exists(w) && !isOwned(w)) add.push(w); setv("$mw_owned", owned().concat(add)); msg = "Bought " + title(get(item(k), "name", k)) + " for " + cash(pr) + "."; }
      if (a === "sell") { var q = sellQuote(k); if (!q) return; ach("mw-thrift"); var gone = [k], w2 = get(item(k), "with", ""); if (w2) gone.push(w2); payMoney(q); setv("$mw_owned", owned().filter(function (x) { return gone.indexOf(x) === -1; })); setv("$mw_off", off().filter(function (x) { return gone.indexOf(x) === -1; })); if (gone.indexOf(String(v("$mw_out", ""))) !== -1) setv("$mw_out", ""); msg = "Sold " + title(get(item(k), "name", k)) + " for " + cash(q) + "."; }
      if (a === "mend") { var r = mend(k); msg = r.msg; }
      try { GE.ShopShell.play("ok"); } catch (x) {}
      o.querySelector("." + P + "-body").innerHTML = draw();
    });
  }
  /* (partner, 2026-12-06) the game's own male portraits of the ten characters (the character creator, the portrait picker, anywhere
     else they show) are replaced by their Men's Wear casual pictures, so the faces match the rest of the mod. */
  var CORE = ["alina", "cassidy", "ella", "jade", "jia", "lana", "liya", "mia", "rae", "scarlit"];
  var RX = /(^|\/)characters\/male\/([a-z_]+)\.(jpg|jpeg|png|webp)(\?.*)?$/i;
  function swapImg(im) {
    try {
      var src = im.getAttribute("src") || ""; var m = src.match(RX); if (!m) return;
      var id = m[2].toLowerCase(); if (CORE.indexOf(id) === -1) return;
      var pre = src.slice(0, src.length - m[0].length + (m[1] ? 1 : 0));
      var nu = pre + "characters/menswear/" + id + "/casual.jpg";
      if (im.dataset.mwSwap === nu) return;
      im.dataset.mwSwap = nu; im.dataset.mwOrig = src;
      im.addEventListener("error", function () { if (im.dataset.mwOrig) { im.src = im.dataset.mwOrig; } }, { once: true });
      im.setAttribute("src", nu);
    } catch (e) {}
  }
  function swapAll(root) { try { (root.querySelectorAll ? root.querySelectorAll("img") : []).forEach(swapImg); if (root.tagName === "IMG") swapImg(root); } catch (e) {} }
  if (typeof MutationObserver !== "undefined" && typeof document !== "undefined") {
    var mo = new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === "attributes") swapImg(m.target); else m.addedNodes.forEach(function (n) { if (n.nodeType === 1) swapAll(n); }); }); });
    var start = function () { try { swapAll(document.body); mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] }); } catch (e) {} };
    if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  }
  GE.MensWear = { version: "0.1.22", alt: "1.0.0", mount: mount, buy: buy, planner: planner, wardrobe: wardrobe, thrift: thrift, mend: mend, sellQuote: sellQuote, rackPrice: rackPrice, rack: rack };
})();

/* Achievements (moved here from the passage "mens wear achievements"). A player reported achievements vanishing after a few in-game days until a
   reload. The list is now registered from this file on every page load, and a light check every few seconds puts it back if the
   game's achievement list ever loses it. Registering twice just overwrites the same entries. */
(function () {
  function reg() {
    if (typeof window.achievements !== "function") return false;
    try {
      window.achievements("Men's Wear",
        { name: "Suit Up", hint: "Buy your first suit.", visible: "1", emoji: "👔", condition_name: "mw-suit",
          flavor: '(twirl:"It\'s legen... wait for it...","Sharp.","Now you just need somewhere to wear it.")' },
        { name: "Walk-In Closet", hint: "Own every piece of men's clothing.", visible: "0", emoji: "🧥", condition_name: "mw-closet",
          flavor: '(twirl:"You\'re going to need a bigger closet.","One of everything.","The men\'s rack is empty. You did that.")' },
        { name: "Hit the Showers", hint: "Wear your gym clothes until they're sweaty.", visible: "0", emoji: "💦", condition_name: "mw-sweaty",
          flavor: '(twirl:"Smells like effort.","Laundry day was yesterday.","People can tell.")' },
        { name: "Accessorized", hint: "Own all three: a men's watch, glasses and cologne.", visible: "0", emoji: "🕶️", condition_name: "mw-acc",
          flavor: '(twirl:"The details make the man.","Tick, tock, smart, smells nice.","Fully loaded.")' },
        { name: "Planner", hint: "Plan out a full week of outfits.", visible: "0", emoji: "📅", condition_name: "mw-planner",
          flavor: '(twirl:"Monday through Sunday, sorted.","Your closet has a schedule.","Never late, always pressed.")' },
        { name: "Thrifty", hint: "Sell something to the thrift shop.", visible: "0", emoji: "🛍️", condition_name: "mw-thrift",
          flavor: '(twirl:"One man\'s trash.","Pocket money.","It was a good shirt. It\'s someone else\'s now.")' },
        { name: "Black Tie", hint: "Wear the tuxedo on a night out.", visible: "0", emoji: "🎩", condition_name: "mw-blacktie",
          flavor: '(twirl:"Who\'s getting married?","Shaken, not stirred.","Overdressed. Perfectly.")' },
        { name: "Good as New", hint: "Get something mended at the thrift shop.", visible: "0", emoji: "🧵", condition_name: "mw-mend",
          flavor: '(twirl:"A stitch in time.","Like it never happened.","The tailor didn\'t ask.")' },
        { name: "Smells Like Money", hint: "Use your last spray of cologne.", visible: "0", emoji: "💐", condition_name: "mw-cologne",
          flavor: '(twirl:"Every last drop.","Cedar and bergamot and regret.","Time for a new bottle.")' },
        { name: "Sharp Dresser", hint: "Get noticed at work in a suit (needs Alexia Revenge Nights).", visible: "0", emoji: "🤵", condition_name: "mw-sharp",
          flavor: '(twirl:"The office noticed.","Dress for the job you want.","Somebody asked who your tailor is.")' }
      );
    } catch (e) { try { console.error("[Men's Wear] achievements:", e); } catch (e2) {} }
    return true;
  }
  window.__mwAchReg = reg;
  function has() { try { var db = window.GE && window.GE.achievement_database; return !!(db && db.has("Men's Wear|Suit Up")); } catch (e) { return true; } }
  function check() { if (!has()) reg(); }
  check();
  if (!window.__mwAchReg_watch) window.__mwAchReg_watch = setInterval(check, 4000);
})();
