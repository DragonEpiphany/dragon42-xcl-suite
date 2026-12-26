(function () {
  const root = window;
  const api = () => root.XLowe || root.Harlowe;
  const get = (key, fallback) => {
    try {
      const value = api().variable(key);
      return value === undefined || value === null ? fallback : value;
    } catch {
      return fallback;
    }
  };

  const BOTH = [
    "NEW: alex startoya is at the pier doing sketches of joe for the animal shelter. go buy one, i got the one of him at the bar with his beer ✏️🕊️",
    "pour one out tonight for joe. greatest battles player ever and he'd still hand you his best card if you asked nice 🃏🕊️",
  ];
  const DEATH = [
    "rip joe sarano 🕊️ the man literally built half the wharf and still came to my little brothers science fair. who does that",
    "just saw the news about joe sarano and im actually shaking. at his HOUSE?? in his own yard??? what is wrong with this city",
    "joe sarano tutored me in algebra for 2 years for free and never once made me feel stupid. i passed bc of him. rest easy 💔",
    "they keep saying “no suspects”. how is there no suspects. somebody knows something 😡",
    "my nana says he fixed her porch steps last year and wouldnt take a dime. she hasnt stopped crying all morning",
    "i didnt even know who joe sarano was till today and now my whole feed is people he helped. like hundreds of them. damn",
    "whole wharf is flying flags at half mast rn. its so quiet down here its eerie",
    "funeral is tmrw morning at the cemetery by the cove. open to everyone. i'm going. you should too",
  ];
  const FUNERAL = [
    "saw like three different people with joe's face at the funeral and i had to sit down for a sec 😳 clone stuff is so weird",
    "NEW: his cats were at the funeral in little carriers and the orange one was GLARING at everybody. im not ok 😭🐈",
    "my nana says he fixed her porch steps last year and wouldnt take a dime. she hasnt stopped crying all morning",
    "they keep saying “no suspects”. how is there no suspects. somebody knows something 😡",
  ];

  function mulberry(seed) {
    let t = seed >>> 0;
    return () => {
      t = (t + 0x6d2b79f5) >>> 0;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function offset(day) {
    if (get("$joe_sarano_dead", "false") !== "true") return -1;
    const death = Number(get("$joe_death_day", 0)) || 0;
    if (death <= 0) return -1;
    return day - death;
  }

  function posts(day) {
    const since = offset(day);
    if (since !== 0 && since !== 1) return [];
    const captions = (since === 0 ? DEATH : FUNERAL).concat(BOTH);
    const roll = mulberry(day * 2654435761 + 305);
    const used = new Set();
    const out = [];
    for (let i = 0; i < 5 && used.size < captions.length; i++) {
      let index = Math.floor(roll() * captions.length);
      while (used.has(index)) index = (index + 1) % captions.length;
      used.add(index);
      const views = Math.round(8000 + roll() * 140000);
      let avatar = "";
      let name = "";
      try {
        const pools = ["mall", "gym", "beach", "club"];
        const npc = root.XCLNPCs
          ? root.XCLNPCs.generate("female", {
              pool: pools[Math.floor(roll() * pools.length) % pools.length],
            })
          : null;
        if (npc instanceof Map) {
          avatar = String(npc.get("portrait") || "");
          name = String(npc.get("name") || "");
        }
      } catch {
        avatar = "";
        name = "";
      }
      const handle = name
        ? name.toLowerCase().replace(/[^a-z0-9]+/g, "") +
          Math.floor(roll() * 900 + 10)
        : "someone" + Math.floor(roll() * 900 + 10);
      out.push({
        id: "joesarano-" + day + "-" + index,
        handle,
        name,
        avatar,
        caption: captions[index],
        views,
        likes: Math.round(views * (0.15 + roll() * 0.25)),
        tag: "#RIPJoe",
      });
    }
    return out;
  }

  const provider = {
    id: "joesarano",
    tag: "#RIPJoe",
    priority: 90,
    posts,
    cacheKey: () => String(get("$joe_death_day", 0)),
  };
  root.GE = root.GE || {};
  root.GE.Looksy = root.GE.Looksy || {};
  if (root.GE.Looksy.Trending) root.GE.Looksy.Trending.register(provider);
  else (root.GE.Looksy.pendingTrending ||= []).push(provider);
})();
