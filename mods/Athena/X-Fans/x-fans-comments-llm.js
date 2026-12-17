/* ============================================================================
   X-Fans — Video Comments, optional LLM layer (Phase 2)

   Reuses the LLM the player already configured for Looksy (window.GE.Looksy.*):
   availability gate, endpoint/model/key, and token/timeout caps. Reads the
   $xfans_llm_context datamap set by the "x-fans llm kickoff" passage, calls an
   OpenAI-compatible /chat/completions endpoint (LM Studio / Ollama / koboldcpp /
   oobabooga / OpenRouter), and on success MERGES the model's comments with the
   meaningful default ones — named-NPC and hater comments are preserved so the
   gameplay signals never disappear; the model elevates the rest.

   Runs async (fire-and-forget). Any absence, timeout, refusal, or parse failure
   leaves the already-stored default comments untouched. Never throws into the game.
   ============================================================================ */

/* Base quick-menu button safety shim. X-Lowe sometimes fails to inject the base game's
   Harlowe temp var _isBtnVisible into that button's inline <script> (surfaces on the
   X-Fans upload screen), throwing a harmless-but-noisy "_isBtnVisible is not defined"
   ReferenceError. Provide a global fallback so the bare reference resolves to false
   instead of throwing. Correct renders still bridge the real value into the eval scope,
   which shadows this global — so this only affects the broken renders. */
(function () {
  "use strict";
  try {
    if (typeof window !== "undefined" && typeof window._isBtnVisible === "undefined") {
      window._isBtnVisible = false;
    }
  } catch (e) {}
})();

/* Inject X-Fans styling once at load (comment cards + the branded computer button).
   Done from JS, not a Harlowe <style> passage, because CSS { } braces collide with
   Harlowe's collapse markup. */
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  if (document.getElementById("xfans-comments-style")) return;
  var css =
    ".xf-comments{display:grid;gap:0.4em;margin-top:0.5em;}" +
    ".xf-comment{display:grid;grid-template-columns:auto 1fr;gap:0.6em;align-items:baseline;border-left:3px solid var(--theme-table-border-color);background:rgba(255,255,255,0.05);padding:0.35em 0.7em;border-radius:var(--border-radius-xcl-sm);font-size:0.95rem;line-height:1.35;}" +
    // The row is a two-column grid whose children must be the handle and the text spans. Where the row
    // body arrives through a (display:) - every comment that is a tip, a hater or a family member -
    // Harlowe wraps it in a single <tw-expression>, which becomes the ONLY grid child and collapses the
    // handle and the text onto one run-together line. display:contents makes that wrapper transparent to
    // the grid, so those rows lay out identically to the inline fast-path ones.
    ".xf-comment > tw-expression[name='display']{display:contents;}" +
    ".xf-comment-handle{font-weight:700;white-space:nowrap;color:var(--theme-highlight-color);}" +
    ".xf-comment-text{word-break:break-word;}" +
    ".xf-comment.xf-npc{border-left-color:var(--theme-highlight-color);}" +
    ".xf-comment.xf-hater{border-left-color:var(--debuff-color);opacity:0.85;}" +
    // a tip is money arriving in public, so it should read as good news rather than another line of text
    ".xf-comment.xf-tip{border-left-color:var(--buff-color);}" +
    ".xf-comment.xf-tip .xf-comment-text{color:var(--buff-color);font-weight:700;}" +
    ".xf-comment.xf-request{border-left-color:var(--buff-color);}" +
    ".xf-comment-extra{grid-column:1 / -1;font-size:0.82rem;opacity:0.9;margin-top:0.15em;}" +
    /* The extra line (unmask/confront/accept) is wrapped by Harlowe's (if:) in a <tw-hook>, so the
       grid-column above lands on the inner span, not the actual grid item. Span the hook itself, or
       its wide button stretches column 1 and shoves the comment text far right. */
    ".xf-comment > tw-hook{grid-column:1 / -1;}" +
    /* X-Fans computer button — hot-pink/crimson variant of the game's .xcl-prog-btn */
    ".xcl-prog-btn--xfans tw-link,button.xcl-prog-btn--xfans{background:linear-gradient(180deg,#ff2d6b 0%,#8e0b33 100%);border-color:#ffd0e0;border-style:ridge;color:#fff;text-shadow:1px 1px 0 #2a0010,0 0 8px rgba(255,45,107,0.6);box-shadow:0 3px 0 rgba(40,0,15,0.45),0 5px 14px rgba(200,20,70,0.45),inset 0 1px 0 rgba(255,200,220,0.55),inset 0 0 0 1px rgba(255,100,150,0.4);}" +
    ".xcl-prog-btn--xfans tw-link::before,button.xcl-prog-btn--xfans::before{background:linear-gradient(180deg,rgba(255,90,140,0.35) 0%,rgba(120,0,40,0) 100%);}" +
    ".xcl-prog-btn--xfans tw-link:hover,button.xcl-prog-btn--xfans:hover{filter:brightness(1.12) saturate(1.15);}" +
    /* X-Fans DMs */
    ".xf-dm-row{border-left:3px solid var(--theme-highlight-color);background:rgba(255,255,255,0.05);padding:0.45em 0.8em;border-radius:var(--border-radius-xcl-sm);margin:0.4em 0;transition:background 0.15s ease;}" +
    ".xf-dm-row:hover{background:rgba(255,255,255,0.1);}" +
    ".xf-dm-prev{opacity:0.72;}" +
    ".xf-dm-persona{display:block;opacity:0.7;font-style:italic;margin:0.15em 0 0.9em;}" +
    ".xf-dm-thread{display:flex;flex-direction:column;gap:0.5em;max-width:44em;margin:0.4em 0 1em;max-height:52vh;overflow-y:auto;scroll-behavior:smooth;}" +
    ".xf-dm-del{float:right;opacity:0.5;text-decoration:none;font-size:0.9em;}" +
    ".xf-dm-del:hover{opacity:1;}" +
    ".xf-dm{max-width:76%;padding:0.55em 0.85em;border-radius:18px;line-height:1.4;word-break:break-word;box-shadow:0 1px 2px rgba(0,0,0,0.2);animation:xfdmin 0.18s ease-out;}" +
    ".xf-dm-them{align-self:flex-start;background:rgba(255,255,255,0.14);border-bottom-left-radius:5px;}" +
    ".xf-dm-you{align-self:flex-end;background:linear-gradient(155deg,#ff3d78 0%,#b21048 100%);color:#fff;border-bottom-right-radius:5px;}" +
    "@keyframes xfdmin{from{opacity:0;transform:translateY(5px);}to{opacity:1;transform:none;}}" +
    ".xf-dm-typing{display:block;opacity:0.7;font-style:italic;margin:0.2em 0;}" +
    ".xf-dm-req{display:block;color:var(--buff-color);margin:0.2em 0 0.4em;}" +
    ".xf-dm-input{max-width:44em;margin:0.2em 0 0;}" +
    ".xf-dm-input textarea,.xf-dm-input input{width:100%;border-radius:12px;}" +
    /* Loading hold for async LLM comments */
    ".xf-loading{display:inline-flex;align-items:center;gap:0.55em;opacity:0.85;font-style:italic;}" +
    ".xf-loading::before{content:'';width:1em;height:1em;border:2px solid var(--theme-highlight-color);border-top-color:transparent;border-radius:50%;display:inline-block;animation:xfspin 0.8s linear infinite;}" +
    "@keyframes xfspin{to{transform:rotate(360deg);}}" +
    /* Animated "typing…" dots for DM replies */
    ".xf-typing-dots::after{content:'';display:inline-block;width:1.2em;text-align:left;animation:xfdots 1.4s steps(1,end) infinite;}" +
    "@keyframes xfdots{0%{content:'';}25%{content:'.';}50%{content:'..';}75%{content:'...';}100%{content:'...';}}";
  try {
    var st = document.createElement("style");
    st.id = "xfans-comments-style";
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
})();

(function () {
  "use strict";
  window.GE = window.GE || {};
  if (window.GE.xfansCommentsLLM && window.GE.xfansCommentsLLM.__v === "1.0.1") return;
  window.GE.xfansCommentsLLM = { __v: "1.0.1" };

  function L() { return window.GE && window.GE.Looksy; }
  function hv(n) { try { return Harlowe.variable(n); } catch (e) { return undefined; } }
  function mget(m, k, d) {
    return (m && typeof m.get === "function" && m.has(k)) ? m.get(k) : d;
  }
  function num(x, d) { var n = Number(x); return isFinite(n) ? n : d; }

  /* ------------------------------------------------------------------------
     Debug logging. Traces the whole LLM request lifecycle to the browser
     console — request start, endpoint/model, prompt, HTTP status, round-trip
     time, raw AI response, and every failure mode — so players can diagnose
     model/endpoint problems (requests rejected, responses invalid, timeouts).
     On by default; toggle at runtime with:  GE.xfansCommentsLLM.debug = false
     API keys and auth headers are NEVER logged. */
  var DEBUG_DEFAULT = true;
  var reqSeq = 0;
  function dbgOn() {
    try {
      var d = window.GE && window.GE.xfansCommentsLLM && window.GE.xfansCommentsLLM.debug;
      return (d === undefined || d === null) ? DEBUG_DEFAULT : !!d;
    } catch (e) { return DEBUG_DEFAULT; }
  }
  function stamp() {
    try { return (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now(); }
    catch (e) { return Date.now(); }
  }
  function _emit(fn, args) {
    if (!dbgOn()) return;
    try {
      var a = Array.prototype.slice.call(args);
      a.unshift("[X-Fans LLM]");
      (console && console[fn] ? console[fn] : console.log).apply(console, a);
    } catch (e) {}
  }
  function log()  { _emit("log", arguments); }
  function warn() { _emit("warn", arguments); }
  function errlog() { _emit("error", arguments); }
  /* Endpoint summary safe to log — deliberately omits the API key and headers. */
  function safeEndpoint(ep) {
    return {
      url: ep.url, model: ep.model, provider: ep.provider || "(self-hosted)",
      selfHosted: ep.selfHosted, hasKey: !!ep.key,
      maxTokens: ep.maxTokens, timeoutMs: ep.timeoutMs
    };
  }

  /* Reasoning-model taming. OpenRouter's free tier routes to models that emit their
     chain-of-thought straight into message.content (and truncate before the real
     answer). Ask OpenRouter to keep reasoning OUT of the reply, and let self-hosted
     users' configured extra_body (their server's own reasoning knob) apply — the same
     two levers Looksy's own chatter uses. Applied to the request body before send. */
  function applyChatExtras(body, ep) {
    try {
      if (ep && ep.provider === "openrouter") body.reasoning = { exclude: true };
      var Lk = L();
      if (Lk && typeof Lk.applyExtraBody === "function") Lk.applyExtraBody(body, "chatter", ep && ep.provider);
    } catch (e) {}
    return body;
  }

  /* Strip any reasoning the model leaks into the text anyway (models that ignore the
     request-side knob, or non-OpenRouter providers). Handles explicit <think>/<reasoning>
     blocks, including an unclosed one left by a truncated response. */
  function stripReasoning(t) {
    if (!t) return "";
    t = String(t);
    t = t.replace(/<(think|thinking|reason|reasoning)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
    t = t.replace(/<(think|thinking|reason|reasoning)\b[^>]*>[\s\S]*$/gi, "");
    return t.trim();
  }

  /* Last-line defence: a reply that is obviously the model's meta-commentary (not
     something a fan would text) is rejected so a fallback shows instead of the CoT. */
  function looksLikeReasoning(t) {
    if (!t) return false;
    if (t.length > 600) return true; // DMs/comments are short; a wall of text is a leak
    return /\b(the user (?:wants|is asking|said|needs)|we (?:can|should|must|need to)|must not (?:break|quote|repeat|mention)|as an ai\b|i (?:should|need to|will|must) (?:reply|respond|produce|write|comply)|let'?s (?:produce|write|craft)|stay in character|out of character|platform (?:policy|policies|rules)|the assistant|analysis:|final answer)\b/i.test(t)
      || /"reply"\s*:/.test(t) || /"user"\s*:\s*"/.test(t);
  }

  function available() {
    var Lk = L();
    return !!(Lk && typeof Lk.isAvailable === "function" && Lk.isAvailable());
  }

  /* Resolve the endpoint from Looksy's shared config. Handles both local
     self-hosted servers (base URL, no key) and hosted providers (base URL from
     the provider registry + Bearer key). Returns null if unusable. */
  function endpoint() {
    var Lk = L();
    if (!Lk || typeof Lk.getAiContentState !== "function") return null;
    // Use the "chatter" role (matches our max-tokens/timeout calls below and respects the
    // user's optional "separate model for comments" override; falls back to the primary config).
    var s = Lk.getAiContentState("chatter") || {};
    var providers = (typeof Lk.getProviders === "function" && Lk.getProviders()) || {};
    var pmeta = providers[s.provider] || {};
    // A genuine self-hosted/custom provider is one you point at your OWN server: it supplies a
    // base URL and needs no key (registry flags requiresBaseUrl && !requiresKey). A HOSTED
    // provider (e.g. OpenRouter — needs a key, has a canonical base URL in the registry) must
    // use its OWN base URL, NOT a stale stored base_url left over from a previous local setup —
    // otherwise a leftover "http://localhost:1234" hijacks the hosted request and it fails with
    // "Fetch cannot load http://localhost:1234 … could not connect". We derive selfHosted from
    // the provider too, so a stale local URL can't mis-flag OpenRouter as self-hosted.
    var isSelfHostedProvider = (pmeta.requiresBaseUrl === true && pmeta.requiresKey === false);
    var baseUrl = isSelfHostedProvider
      ? (s.baseUrl || pmeta.baseUrl || "")
      : (pmeta.baseUrl || s.baseUrl || "");
    // "Auto Free Model" leaves s.model empty → fall back to the provider's defaultModel; a
    // customModel provider lets the server pick, so an empty model is still valid there.
    var model = s.model || pmeta.defaultModel || "";
    if (!baseUrl || (!model && !pmeta.customModel)) return null;
    return {
      url: baseUrl.replace(/\/+$/, "") + "/chat/completions",
      model: model,
      key: s.key || "",
      provider: s.provider || "",
      selfHosted: isSelfHostedProvider,
      maxTokens: (typeof Lk.resolveMaxTokens === "function" && Lk.resolveMaxTokens("chatter", s.provider, 320)) || 320,
      timeoutMs: (typeof Lk.resolveTimeoutMs === "function" && Lk.resolveTimeoutMs("chatter", s.provider, 20000)) || 20000
    };
  }

  function findVideo(xf, id) {
    if (!xf || typeof xf.get !== "function") return null;
    var posted = xf.get("posted");
    if (!Array.isArray(posted)) return null;
    var sid = String(id);
    for (var i = 0; i < posted.length; i++) {
      var v = posted[i];
      if (v && typeof v.get === "function" && String(v.get("id")) === sid) return v;
    }
    return null;
  }

  function targetCount(ctx) {
    return Math.max(3, Math.min(8, Math.round(num(mget(ctx, "target", 8), 8))));
  }

  function buildMessages(ctx) {
    var type = String(mget(ctx, "type", "Female Solo"));
    var quality = num(mget(ctx, "quality", 3), 3);
    var target = targetCount(ctx);
    var fame = num(mget(ctx, "fame", 0), 0);
    var m = num(mget(ctx, "male", 0), 0), f = num(mget(ctx, "female", 0), 0),
        g = num(mget(ctx, "gooners", 0), 0), ft = num(mget(ctx, "fetishists", 0), 0);
    var tot = Math.max(1, m + f + g + ft);
    function pct(x) { return Math.round(x / tot * 100); }

    /* §3.4a: the creator is NOT always a woman. This prompt used to hardcode "she"/"her" everywhere, so a
       male creator's clips drew comments written about a woman. Pronouns now follow the real gender. */
    var male = String(mget(ctx, "creator_gender", "female")) === "male";
    var SHE = male ? "he" : "she", HER = male ? "his" : "her", CAP = male ? "He" : "She";
    var cname = String(mget(ctx, "creator_name", "") || "");
    var crace = String(mget(ctx, "creator_race", "") || "").trim();
    var tags = mget(ctx, "scene_tags", []);
    /* Tags are internal tokens, and a small model happily parrots them verbatim into player-visible
       comments ("even with the pill:Basic thingy" - observed live with dolphin-mistral 7B via Ollama).
       Humanise the machine-flavoured ones and drop pure plumbing before they reach the prompt: the
       creator-* tags duplicate the gender line the prompt already carries, and a pill:X token becomes
       the sentence a fan would actually say. */
    var tagWords = (Array.isArray(tags) ? tags : []).map(String).filter(function (t) {
      return !/^creator-(fe)?male$/.test(t);
    }).map(function (t) {
      var m = t.match(/^pill:(.+)$/);
      if (m) return "transformed by an X-Change " + m[1] + " pill";
      return t;
    });
    var tagStr = tagWords.length ? tagWords.slice(0, 14).join(", ") : "";

    var states = [];
    if (mget(ctx, "bimbo", false) === true) states.push(SHE + " is currently a brainless bimbo");
    if (mget(ctx, "pregnant", false) === true) states.push(SHE + " is visibly pregnant");
    if (mget(ctx, "exhib", false) === true) states.push(SHE + " is an exhibitionist who loves being watched");
    if (mget(ctx, "stuck", false) === true) states.push(HER + " transformation is stuck and now permanent");
    var partner = String(mget(ctx, "partner", "") || "");
    var prace = String(mget(ctx, "partner_race", "") || "").trim();
    var known = mget(ctx, "known", []);
    var knownStr = (Array.isArray(known) && known.length) ? known.map(String).join(", ") : "";

    var sys = "You write short, in-character fan comments for videos on an adult content platform called X-Fans. " +
      "Return ONLY a JSON array like [{\"user\":\"handle\",\"text\":\"comment\",\"hater\":false}] with exactly " + target + " comments (a smaller, less famous creator gets fewer comments). " +
      "Set \"hater\":true on a comment that is hostile, mocking or an unsubscribe threat, and false on the rest. " +
      "Vary the voices: some crude and horny, some sweet and supportive, some ALL-CAPS coomers, some short emoji-only. " +
      "Usernames are lowercase handles with no spaces. Keep each comment under 120 characters. " +
      "Never use em dashes; write with commas, periods, or ellipses instead. " +
      /* §3.4a: without this the model invented a name for the creator (it called one player "Dylan") and
         guessed at plurals ("watching you guys") on solo clips. */
      (cname
        ? ("The creator's handle is @" + cname + ". If a comment addresses them by name, use exactly that handle and never invent a different name. ")
        : "Never address the creator by name, because you do not know it. ") +
      "The creator is " + (male ? "a man" : "a woman") + "; never refer to them as the opposite. " +
      /* The tag list includes a race tag and used to say nothing about whose it was. On a collab the
         model attached it to the partner instead: an asian player filming with a white bar girl got
         comments about "the asian girl". Name the owner explicitly rather than removing the tag, so a
         solo creator's clips can still draw comments that notice how they look. */
      (crace
        ? ("The creator is " + crace + ". The tag list in the video notes describes the creator, so a race or ethnicity in it is the creator's. Anyone else in the video is described separately, by name. ")
        : "") +
      "Address the creator as one person unless the video notes say a partner was involved. " +
      "Do not add any text, markdown, or explanation outside the JSON array.";

    var lines = [];
    lines.push("Creator fame: " + fame + "/100.");
    lines.push("Video: " + type + " (" + quality + "/5 stars).");
    lines.push("Audience mix: men " + pct(m) + "%, women " + pct(f) + "%, coomers " + pct(g) + "%, fetishists " + pct(ft) + "%. Weight the voices toward the bigger groups.");
    /* §3.4a: give the model the actual contents of the clip so comments react to THIS video. */
    if (tagStr) lines.push("What is actually in this clip (tags): " + tagStr + ". Have two or three comments react to specific things in that list.");
    if (states.length) lines.push("About the creator right now: " + states.join("; ") + ". Reflect this in a comment or two.");
    /* The partner gets described one way or the other: left to itself the model fills the gap from the
       tag list, which is how it started calling a white bar girl asian. So either state her race, or say
       outright that it is unknown. Never leave the question open. */
    if (partner) {
      lines.push("Filmed with a partner named " + partner + "."
        + (prace
            ? (" " + partner + " is " + prace + ". The creator and " + partner + " are two different people, so keep their descriptions straight.")
            : (" You do not know what " + partner + " looks like, so never describe their race, ethnicity, colouring or body. Refer to them by name only.")));
    }
    else lines.push("This is a solo video: the creator is alone in it. Never write as if more than one person is on screen.");
    if (mget(ctx, "con", false) === true) lines.push(CAP + " just appeared at X-Con (the adult creator convention) in the last few days, so a viewer or two may mention meeting " + (male ? "him" : "her") + ", getting an autograph, or seeing " + HER + " booth/panel.");
    if (knownStr) lines.push("A couple of viewers secretly know " + (male ? "him" : "her") + " in real life and post under these handles: " + knownStr + ". You may include one being awkward/knowing.");
    lines.push("If the audience is being fed content its biggest group dislikes, include one or two unsubscribe/hater comments.");

    return [
      { role: "system", content: sys },
      { role: "user", content: lines.join("\n") }
    ];
  }

  // Does this text actually say anything? Small local models occasionally emit a filler comment that is
  // pure punctuation - one shipped to the screen as a bare ",,," under a real handle, which reads as a
  // broken comment rather than a terse one. Strip whitespace and ASCII punctuation and require SOMETHING
  // to remain. Deliberately NOT a letter test: an emoji-only comment is a perfectly normal thing for a
  // viewer to post, and emoji fall outside the stripped set, so those still get through.
  function hasSubstance(txt) {
    return String(txt).replace(/[\s.,!?;:'"\-_()\[\]{}<>\/\\|@#$%^&*+=~`…–—]/g, "") !== "";
  }

  // Map a parsed array of comment-ish objects to our {user,text} shape.
  function mapCommentArray(arr) {
    if (!Array.isArray(arr)) return null;
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var c = arr[i];
      if (!c || typeof c !== "object") continue;
      var user = c.user || c.username || c.handle || "anon";
      var txt = c.text || c.comment || c.body || "";
      if (typeof txt !== "string" || !txt.trim()) continue;
      // Collapse newlines and runs of spaces to a single space, exactly as the salvage path already did.
      // A model that splits a comment over two lines was rendering as a hanging indent in the comment
      // grid, and the two parse paths disagreeing on the shape of the same reply is its own small trap.
      txt = txt.replace(/\s+/g, " ").trim();
      if (!hasSubstance(txt)) continue;
      // "hater" is OPTIONAL on purpose. A model that omits it, sends it as the string "true", or a reply
      // that only survives the regex salvage below all land on false, which is exactly the old behaviour.
      // Nothing about the batch depends on it, so a small local model cannot break comments by fumbling it.
      var hater = c.hater === true || c.hater === "true" || c.hostile === true;
      out.push({
        user: String(user).trim().slice(0, 32) || "anon",
        text: txt.trim().slice(0, 200),
        hater: hater
      });
    }
    return out.length ? out : null;
  }

  // Best-effort repairs for the malformed JSON small/local models tend to emit:
  // curly/smart quotes -> straight quotes, ES6 code-point escapes decoded, trailing commas removed.
  function repairModelJson(s) {
    return String(s)
      .replace(/[“”„‟]/g, '"')   // “ ” „ ‟ -> "
      .replace(/[‘’‚‛]/g, "'")   // ‘ ’ ‚ ‛ -> '
      // \u{1F60A} is valid JAVASCRIPT but invalid JSON, which only allows \uXXXX - and a model that
      // writes emoji this way does it in EVERY reply, so strict parse always failed and the whole batch
      // fell through to the regex salvage. That cost two things at once: the salvage recovers only user
      // and text, so the "hater" flag was silently lost on every comment, and any escape it did not
      // touch reached the player as a literal "\u{1F680}" sitting in the comment text. Decode to the
      // real character before parsing.
      .replace(/\\u\{([0-9a-fA-F]{1,6})\}/g, function (whole, hex) {
        try {
          var cp = parseInt(hex, 16);
          return (cp >= 0 && cp <= 0x10FFFF) ? String.fromCodePoint(cp) : whole;
        } catch (e) { return whole; }
      })
      .replace(/,\s*([\]}])/g, "$1");                // trailing commas
  }

  // Last resort: pull user/text pairs out field-by-field with a tolerant regex, so a
  // single unescaped quote / literal newline in ONE comment can't sink the whole batch.
  function salvageComments(t) {
    var out = [];
    // The trailing group grabs whatever is left of the object after the text, so an optional "hater"
    // flag survives this path too. [^}]* cannot run past the object's own closing brace, so it never
    // picks up the NEXT comment's flag.
    //
    // THE TEXT'S CLOSING QUOTE CAN BE FOLLOWED BY MORE THAN , OR }. This lookahead used to accept only
    // those two, so when a model closed a record with a stray bracket - "...as a rock"], {"user":... -
    // the quote after "rock" failed the test, the lazy match carried on hunting, and the comment shipped
    // with `"], {"user":"softcore_susie` glued to the end of it. Seen in the wild. It cost the NEXT
    // comment as well, since the run-on swallowed the record it belonged to.
    // ] and end-of-input are legitimate terminators too, so they are accepted now.
    // The trailing group stops at { as well as }, so a record that never closes its brace cannot eat the
    // NEXT one while hunting for the hater flag. In the reported case that second comment was lost
    // entirely; both survive now.
    var re = /"(?:user|username|handle)"\s*:\s*"([^"]{1,64})"[\s\S]*?"(?:text|comment|body)"\s*:\s*"([\s\S]*?)"(?=\s*(?:[,}\]]|$))([^}{]*)/gi;
    var m, guard = 0;
    while ((m = re.exec(t)) && guard++ < 100) {
      var user = String(m[1] || "anon").trim();
      var txt = String(m[2] || "").replace(/\s+/g, " ").trim();
      // Belt and braces for the run-on above: a model can always invent a shape the lookahead does not
      // cover, and the visible damage is a comment with JSON hanging off it. If the captured text still
      // contains the beginning of another record, keep only the part before it. A truncated comment
      // reads as a comment; a comment with `{"user":"` in it reads as a broken game.
      var cut = txt.search(/"\s*[,}\]]|\{\s*"(?:user|username|handle)"|"(?:user|username|handle)"\s*:/i);
      if (cut > 0) txt = txt.slice(0, cut).trim();
      var hater = /"(?:hater|hostile)"\s*:\s*(?:true|"true")/i.test(m[3] || "");
      if (txt && hasSubstance(txt)) out.push({ user: user.slice(0, 32) || "anon", text: txt.slice(0, 200), hater: hater });
    }
    return out.length ? out : null;
  }

  // Robust parse: strict JSON, then a repaired retry, then a field-level salvage.
  // Small/uncensored local models (dolphin-mistral etc.) routinely emit JSON with an
  // unescaped quote, trailing comma, smart quotes, or a literal newline inside a comment;
  // a single such flaw used to throw in the one JSON.parse and reject the ENTIRE batch,
  // dropping the player back to the default comments (the "parsed 0 comment(s)" bug).
  function parseComments(text) {
    if (!text) return null;
    var t = stripReasoning(String(text)).trim();
    t = t.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    var a = t.indexOf("["), b = t.lastIndexOf("]");
    var slice = (a >= 0 && b > a) ? t.slice(a, b + 1) : t;
    parseComments._mode = "strict";
    try { var r1 = mapCommentArray(JSON.parse(slice)); if (r1) return r1; } catch (e) {}
    parseComments._mode = "repaired";
    try { var r2 = mapCommentArray(JSON.parse(repairModelJson(slice))); if (r2) return r2; } catch (e) {}
    parseComments._mode = "salvaged";
    var r3 = salvageComments(repairModelJson(t));
    if (!r3) parseComments._mode = "failed";
    return r3;
  }

  function toMap(user, text, hater) {
    var m = new Map();
    m.set("user", user); m.set("text", text);
    m.set("pool", "llm"); m.set("npc id", ""); m.set("hater", hater === true);
    // "plain" is the render fast path: handle + text, no per-row branching. A hater has to leave it, or it
    // renders identically to a friendly comment - the prompt asks for unsubscribe comments when the
    // audience is being fed the wrong content, and those were arriving with no visual weight at all.
    if (hater !== true) m.set("plain", true);
    return m;
  }

  function enrich() {
    try {
      var ctx = hv("$xfans_llm_context");
      if (!ctx || typeof ctx.get !== "function") return;
      var vid = String(mget(ctx, "id", ""));
      // Comments and DMs SHARE $x_fans, and the DM flow is Twee-owned: it can REPLACE the
      // $x_fans object while we await the model (seconds). So we must NOT hold a $x_fans
      // reference across the fetch, and must NOT do Harlowe.variable("$x_fans", xf) after —
      // a stale whole-object write-back would discard any DM/nudge changes made during the
      // fetch, which is what was freezing DMs. Instead: existence-check now, then ALWAYS
      // re-read $x_fans FRESH at write time and mutate the video in place (mutation is
      // by-reference — it persists without a whole-object write-back, per the modding guide).
      if (!findVideo(hv("$x_fans"), vid)) return; // no video to update — nothing to do

      function freshVideo() { try { return findVideo(hv("$x_fans"), vid); } catch (e) { return null; } }
      // Stops the loading spinner in every terminal case, on the CURRENT $x_fans.
      // Set the video's status AND fire a scalar completion signal. The nested llm_status is a
      // by-reference mutation; the scalar (a top-level Harlowe.variable write, same mechanism the DM
      // flow uses) is what the upload-result (live:) loop watches, because a scalar write crosses the
      // JS/Twee boundary reliably and instantly where a nested-map poll can lag behind.
      function mark(status) {
        try { var fv = freshVideo(); if (fv) fv.set("llm_status", status); } catch (e) {}
        try { Harlowe.variable("$xfans_comment_signal", vid); } catch (e) {}
      }

      var rid = "C#" + (++reqSeq);
      if (!available()) { warn(rid, "comments for video", vid, "— LLM not available (Looksy AI off/unconfigured); keeping default comments"); mark("failed"); return; }
      var ep = endpoint();
      if (!ep) { warn(rid, "comments for video", vid, "— no usable endpoint (missing baseUrl/model in Looksy config); keeping default comments"); mark("failed"); return; }

      var msgs = buildMessages(ctx);
      log(rid, "→ requesting comments for video", vid, "from", ep.url);
      log(rid, "endpoint:", safeEndpoint(ep));
      log(rid, "prompt:", msgs);
      var t0 = stamp();

      var controller = new AbortController();
      var to = setTimeout(function () { try { controller.abort(); } catch (e) {} }, ep.timeoutMs);
      var headers = { "Content-Type": "application/json" };
      if (ep.key) headers["Authorization"] = "Bearer " + ep.key;
      if (!ep.selfHosted) {
        headers["HTTP-Referer"] = (typeof location !== "undefined" && location.origin) || "https://xcl";
        headers["X-Title"] = "X-Change Life";
      }

      fetch(ep.url, {
        method: "POST",
        headers: headers,
        signal: controller.signal,
        body: JSON.stringify(applyChatExtras({
          model: ep.model,
          messages: msgs,
          max_tokens: ep.maxTokens,
          temperature: 0.95
        }, ep))
      })
        .then(function (r) {
          log(rid, "← HTTP " + (r && r.status) + " " + ((r && r.ok) ? "OK" : "NOT OK") + " in " + Math.round(stamp() - t0) + "ms");
          if (!r || !r.ok) {
            return (r && typeof r.text === "function")
              ? r.text().then(function (body) { warn(rid, "server rejected request (status " + r.status + "). Response body:", body); return null; }, function () { return null; })
              : null;
          }
          return r.json().then(function (j) { return j; }, function (pe) { warn(rid, "response was not valid JSON:", pe && pe.message); return null; });
        })
        .then(function (j) {
          clearTimeout(to);
          if (!j) { mark("failed"); return; }
          var content = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
          log(rid, "raw AI response (" + Math.round(stamp() - t0) + "ms):", content);
          var parsed = parseComments(content);
          if (!parsed || parsed.length < 3) { warn(rid, "parsed " + (parsed ? parsed.length : 0) + " comment(s) [" + (parseComments._mode || "?") + "] — need >=3; response invalid or too few, keeping defaults"); mark("failed"); return; } // empty/too few — keep defaults
          log(rid, "parsed " + parsed.length + " comment(s) [" + (parseComments._mode || "?") + "]:", parsed);

          // Re-read the video FRESH now — the DM flow may have replaced $x_fans while we
          // were awaiting the model. We read the coded comments from, and write into, the
          // LIVE object only, so concurrent DM/nudge changes are never clobbered.
          var fv = freshVideo();
          if (!fv) { log(rid, "video gone before write — skipping"); return; }
          var oldComments = fv.get("comments");
          if (!Array.isArray(oldComments)) oldComments = [];

          // Keep ALL the coded comments the builder already made (they respect the fame
          // cap), then ADD up to `target` LLM comments on top. target scales with fame, so
          // a low-fame video lands ~coded + ~target LLM (e.g. 3 + 3 = 6) and the count grows
          // with fame instead of the LLM always maxing it out. Coded comments take dedup
          // priority; total is safety-capped at target*2.
          var coded = [];
          for (var i = 0; i < oldComments.length; i++) {
            if (oldComments[i] && typeof oldComments[i].get === "function") coded.push(oldComments[i]);
          }
          var llm = parsed.map(function (p) { return toMap(p.user, p.text, p.hater); });
          var cap = Math.min(16, targetCount(ctx) * 2);
          // The creator cannot appear in their own comments. The prompt tells the model the creator's
          // handle so viewers can address them by it, and it occasionally writes a comment FROM that
          // handle instead - "@ana_after_dark: Came in hot!" sitting under their own video reads as a
          // bug. Seeding the seen-handles set with that handle reuses the dedup already here, and covers
          // both forms since the model is inconsistent about the leading @.
          var seenU = {}, seenT = {}, merged = [], pool = coded.concat(llm);
          var own = String(mget(ctx, "creator_name", "") || "").trim().toLowerCase().replace(/^@+/, "");
          if (own) { seenU[own] = true; seenU["@" + own] = true; }
          for (var j = 0; j < pool.length && merged.length < cap; j++) {
            var m = pool[j];
            if (!m || typeof m.get !== "function") continue;
            var mu = String(m.get("user") || "").trim().toLowerCase();
            var mt = String(m.get("text") || "").trim().toLowerCase();
            if (!mu || !mt || seenU[mu] || seenT[mt]) continue;
            seenU[mu] = true; seenT[mt] = true;
            merged.push(m);
          }
          if (merged.length < 3) { warn(rid, "merge produced <3 comments — keeping defaults"); mark("failed"); return; }

          log(rid, "✓ done in " + Math.round(stamp() - t0) + "ms — merged " + merged.length + " comment(s) (" + coded.length + " coded + " + llm.length + " LLM)");
          fv.set("comments", merged);   // by-reference on the LIVE $x_fans — persists in the save
          fv.set("llm_status", "done"); // NO Harlowe.variable("$x_fans",…): a whole-object write-back would clobber concurrent DM/nudge state
          try { Harlowe.variable("$xfans_comment_signal", vid); } catch (e) {} // scalar poke so the upload-result (live:) stops the instant we finish, instead of polling nested state
        })
        .catch(function (e) {
          try { clearTimeout(to); } catch (e2) {}
          var dt = Math.round(stamp() - t0);
          if (e && e.name === "AbortError") errlog(rid, "✗ TIMED OUT after " + dt + "ms (timeout " + ep.timeoutMs + "ms) — model too slow or unreachable; keeping defaults");
          else errlog(rid, "✗ network/fetch error after " + dt + "ms:", (e && (e.name + ": " + e.message)) || e, e);
          mark("failed");
        });
    } catch (e) { errlog("comments", "unexpected error in enrich:", e && e.message); /* never throw into the game */ }
  }

  window.GE.xfansCommentsLLM.enrich = enrich;
  window.GE.xfansCommentsLLM.available = available;

  /* X-Fans DMs are fully deterministic (Phase 3.1): the personality x tone table and the authored
     exchange library drive every reply and score, with no model in the loop. The old LLM DM layer was
     removed after measuring a local 7B: it mis-scored the player, echoed lines back, and returned empty
     replies, and a wrong score silently misprices player skill. The LLM now only enriches VIDEO COMMENTS,
     where a weak output is merely bland rather than mechanically wrong. */


  /* Fire enrichment on the next passage render after an upload, instead of from a passage
     <script>. X-Lowe compiles all of a screen's <script> elements into one shared story-
     script; adding ours forced the base quick-menu button's script to eval in a scope
     where its temp var (_isBtnVisible) was missing, throwing on every upload. Driving it
     from the render hook keeps the passage script-free. The kickoff passage sets the flag. */
  var lastEnrichedId = null;
  var lastReady = null;
  function onRenderCheck() {
    try {
      // Publish LLM availability so Twee can gate LLM-only extras (video comment enrichment).
      var rdy = available();
      if (rdy !== lastReady) {
        if (lastReady !== null) log("availability changed →", rdy ? "AVAILABLE" : "unavailable");
        lastReady = rdy;
        try { Harlowe.variable("$xfans_llm_ready", rdy); } catch (e) {}
      }
      // Enrich a freshly uploaded video's comments once.
      var ctx = hv("$xfans_llm_context");
      if (!ctx || typeof ctx.get !== "function") return;
      var id = String(ctx.get("id") || "");
      if (id && id !== lastEnrichedId) {
        lastEnrichedId = id;   // once per upload; no Harlowe writes during render
        enrich();
      }
    } catch (e) {}
  }
  if (!window.GE.xfansCommentsLLM.__renderBound) {
    window.GE.xfansCommentsLLM.__renderBound = true;
    try {
      if (window.XLowe && typeof window.XLowe.onRender === "function") {
        window.XLowe.onRender(onRenderCheck);
      } else if (typeof document !== "undefined") {
        document.addEventListener("xlowe:render", onRenderCheck);
      }
    } catch (e) {}
  }
})();
