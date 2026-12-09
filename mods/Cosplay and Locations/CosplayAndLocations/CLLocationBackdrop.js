(function () {
  "use strict";
  const ROOT = typeof window !== "undefined" ? window : globalThis;

  function read(name) {
    try {
      const api = ROOT.XLowe || ROOT.Harlowe;
      return api && typeof api.variable === "function" ? api.variable(name) : undefined;
    } catch (e) {
      return undefined;
    }
  }

  function field(map, key) {
    if (map instanceof Map) return map.get(key);
    if (map && typeof map === "object") return map[key];
    return undefined;
  }

  function picturePath(value) {
    let s = String(value || "").trim();
    if (!s) return "";
    if (s.indexOf("<") !== -1) {
      const m = /src\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(s);
      s = m ? m[1] || m[2] || "" : "";
    }
    s = s.replace(/^\.?\/?(img\/)?/i, "");
    return /\.(jpe?g|png|webp)$/i.test(s) ? s : "";
  }

  let queued = false;
  let mine = "";
  function sync() {
    queued = false;
    const backdrop = ROOT.GE && ROOT.GE.portraitBackdrop;
    if (!backdrop || typeof backdrop.set !== "function") return;
    const place = read("$current_location");
    if (!place) return;
    const pic = picturePath(field(read("$location_params"), "main location image"));
    if (!pic) return;
    const now = backdrop.current();
    if (now === pic) return;
    if (now && now !== mine) return;
    mine = pic;
    backdrop.set(pic);
  }

  function onRender() {
    if (queued) return;
    queued = true;
    queueMicrotask(sync);
  }

  if (typeof document === "undefined") return;
  if (ROOT.XLowe && typeof ROOT.XLowe.onRender === "function") ROOT.XLowe.onRender(onRender);
  else document.addEventListener("xlowe:render", onRender);
})();
