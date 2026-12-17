;/* X-Change Goth - the patch table.
   Consumed by xgoth-patcher.js at load; validated against base sources by
   tools/verify-patches.js on every build (each find must occur EXACTLY once
   across project/twee).

   Authoring rules (learned the hard way, keep following them):
   - Every find is a SINGLE LINE unique in the base game, so CRLF/LF line
     endings can never break a match.
   - Replacements may contain newlines; insertion position comes from the
     anchor, indentation of inserted code is cosmetic.
   - A patch that stops matching after a base update degrades to neutral
     base text for that one moment and logs itself; it never breaks play.
   - Unset story variables read as the number 0 in X-Lowe, so inserted
     guards like ($xgoth_timer > 5) are safe on saves that predate the mod.
*/
(function () {
  "use strict";

  var PATCHES = [
    {
      id: "smoke-pharmacy-options",
      passage: "pharmacy options",
      find: '($passage_tags:"pharmacy_options")',
      replace: '(set:$xgoth_patch_proof to "compiled")($passage_tags:"pharmacy_options")'
    },

    /* ------------------------------------------------------- craving (time) */
    {
      id: "craving-chain-check",
      passage: "advance time",
      find: '(if:_advance_time_interrupt is "pill expires")[',
      replace: '(if:_advance_time_interrupt is "none")[(if:(is_goth:) and $time is 1 and $xgoth_timer > 5)[(unless:$daytime_activity is "Go to the mall")[(unless:$xgoth_craving_setting is "Goth Craving: Disabled")[(set:_advance_time_interrupt to "xgoth craving")]]]]\n    (if:_advance_time_interrupt is "pill expires")['
    },
    {
      id: "craving-dispatch",
      passage: "advance time",
      find: '](else-if:_advance_time_interrupt is "bimbo mall temptation")[',
      replace: '](else-if:_advance_time_interrupt is "xgoth craving")[(gt:"xgoth craving")](else-if:_advance_time_interrupt is "bimbo mall temptation")['
    },

    /* -------------------------------------------------------- wardrobe chip */
    {
      id: "wardrobe-black-chip",
      passage: "wardrobe filters section",
      find: '(if:(is_bim:))[(show_tooltip:[(link-repeat:"🎀")[(display:"wardrobe filter pink")]],[Pink outfits!!! EeEEeeeee!!!])]',
      replace: '(if:(is_bim:))[(show_tooltip:[(link-repeat:"🎀")[(display:"wardrobe filter pink")]],[Pink outfits!!! EeEEeeeee!!!])]\n(if:(is_goth:))[(show_tooltip:[(link-repeat:"🦇")[(display:"xgoth wardrobe filter black")]],[Black. Obviously.])]'
    },

    /* ------------------------------------------------------------ Nyx topics */
    {
      id: "nyx-topics",
      passage: "Potion Shop chat",
      find: '+ (a:"Why all this \'magic\' stuff?"))',
      replace: '+ (a:"Why all this \'magic\' stuff?") + (cond:(datatype:$xgoth_nyx_topics) is array,$xgoth_nyx_topics,(a:)))'
    },
    {
      id: "nyx-topic-dispatch",
      passage: "Potion Shop chat topic",
      find: '(if:$choice is not "Back.")[(set:$topics to $topics - (a:$choice))',
      replace: '(if:$choice is not "Back.")[(set:$topics to $topics - (a:$choice))(display:"xgoth nyx topic")'
    },

    /* ---------------------------------------------------------- spike motives */
    {
      id: "spike-beautify",
      passage: "dynamic spike select pill",
      find: '(if:_pill is "Show-Off")[(set:_spike_payload_weight to _spike_payload_weight + 6)]',
      replace: '(if:_pill is "Show-Off")[(set:_spike_payload_weight to _spike_payload_weight + 6)]\n            (if:_pill is "Goth")[(set:_spike_payload_weight to _spike_payload_weight + 6)]'
    },
    {
      id: "spike-humiliate",
      passage: "dynamic spike select pill",
      find: '(if:_pill is "Show-Off")[(set:_spike_payload_weight to _spike_payload_weight + 14)]',
      replace: '(if:_pill is "Show-Off")[(set:_spike_payload_weight to _spike_payload_weight + 14)]\n            (if:_pill is "Goth")[(set:_spike_payload_weight to _spike_payload_weight + 6)]'
    },
    {
      id: "spike-jealous",
      passage: "dynamic spike select pill",
      find: '(if:_pill is "Bimbo")[(set:_spike_payload_weight to _spike_payload_weight + 14)]',
      replace: '(if:_pill is "Bimbo")[(set:_spike_payload_weight to _spike_payload_weight + 14)]\n            (if:_pill is "Goth")[(set:_spike_payload_weight to _spike_payload_weight + 4)]'
    },
    {
      /* The goth pills replace the face, which only characters with trad
         goth combo art can carry: no art, no goth spike. $xgoth_eligible
         is recomputed daily and at Mutatio; unset reads 0 and fails
         closed. */
      id: "spike-eligibility",
      passage: "dynamic spike select pill",
      find: '(if:_spike_payload_weight > 0)[',
      replace: '(if:_pill is "Goth" and $xgoth_eligible is not true)[(set:_spike_payload_weight to 0)]\n      (if:_spike_payload_weight > 0)['
    },

    /* ============================================= PHASE 3: parity voice */
    /* Recipe: prepend a goth arm and demote the bimbo (if:) to (else-if:),
       so goth is checked first (the pastel-goth rule) and the bimbo arm
       is byte-identical to base. Goth prose lives in xgoth-parity.twee. */

    /* ---- catcall ---- */
    {
      id: "catcall-polite",
      passage: "catcall reaction",
      find: '(display:(cond:(is_bim:),"catcall polite bimbo","catcall polite"))',
      replace: '(display:(cond:(is_goth:),"xgoth catcall polite",(is_bim:),"catcall polite bimbo","catcall polite"))'
    },
    {
      id: "catcall-friendly",
      passage: "catcall friendly",
      find: '(replace:?text)[(if:(is_bim:))[(display:"catcall friendly bimbo")(nl:2)]',
      replace: '(replace:?text)[(if:(is_goth:))[(display:"xgoth catcall friendly")(nl:2)](else-if:(is_bim:))[(display:"catcall friendly bimbo")(nl:2)]'
    },
    {
      id: "catcall-slutty",
      passage: "catcall slutty",
      find: '(if:(is_bim:))[(display:"catcall slutty bimbo")(nl:2)](else:)[',
      replace: '(if:(is_goth:))[(display:"xgoth catcall slutty")(nl:2)](else-if:(is_bim:))[(display:"catcall slutty bimbo")(nl:2)](else:)['
    },

    /* ---- stat change messages ---- */
    {
      id: "gain-masculinity",
      passage: "gain masculinity",
      find: '(if:(is_bim:))[(display:"gain masculinity bimbo")](else:)[',
      replace: '(if:(is_goth:))[(display:"xgoth gain masculinity")](else-if:(is_bim:))[(display:"gain masculinity bimbo")](else:)['
    },

    /* ---- post coitus aftermath thoughts ---- */
    {
      id: "pca-eye-contact",
      passage: "npc post coitus aftermath resolve slutty agency",
      find: '(if:(is_bim:))[(set:_pca_thought_block to true)($bimbo:[(twirl:"*Bimbo wants pretty boy to look right at her',
      replace: '(if:(is_goth:))[(set:_pca_thought_block to true)(display:"xgoth pca eye contact")](else-if:(is_bim:))[(set:_pca_thought_block to true)($bimbo:[(twirl:"*Bimbo wants pretty boy to look right at her'
    },
    {
      id: "pca-polite-thanks",
      passage: "npc post coitus aftermath resolve gratitude",
      find: '(if:(is_bim:))[(set:_pca_thought_block to true)($bimbo:[(twirl:"*Thank you mister thank you mister',
      replace: '(if:(is_goth:))[(set:_pca_thought_block to true)(display:"xgoth pca polite thanks")](else-if:(is_bim:))[(set:_pca_thought_block to true)($bimbo:[(twirl:"*Thank you mister thank you mister'
    },
    {
      id: "pca-words-hard",
      passage: "npc post coitus aftermath resolve quiet",
      find: '(if:(is_bim:))[(set:_pca_thought_block to true)($bimbo:[(twirl:"*Words feel hard right now',
      replace: '(if:(is_goth:))[(set:_pca_thought_block to true)(display:"xgoth pca words hard")](else-if:(is_bim:))[(set:_pca_thought_block to true)($bimbo:[(twirl:"*Words feel hard right now'
    },
    {
      id: "pca-cum-in-eye",
      passage: "npc post coitus aftermath microbeat eye",
      find: '(if:(is_bim:))[(set:_pca_thought_block to true)($bimbo:[(twirl:"*Owie, mmm, bimbo eye is sad',
      replace: '(if:(is_goth:))[(set:_pca_thought_block to true)(display:"xgoth pca cum in eye")](else-if:(is_bim:))[(set:_pca_thought_block to true)($bimbo:[(twirl:"*Owie, mmm, bimbo eye is sad'
    },

    /* ---- transactional ---- */
    /* NO dirty-talk dispatcher patch. Base's two dirty-talk passages are not
       text arms, they are 6.5KB machines: each one (replace:?text)s the whole
       block, records the scene event, builds the $options topic list, grants
       satisfaction and calls "sex transactional next" to advance the scene.
       Pointing the dispatcher at a goth prose passage swapped all of that for
       one line: no text block, no satisfaction, no scene advance (found in
       play, 2026-08-28). Goths get base's full non-bimbo machine instead.
       Doing it properly means patching the goth voice INTO that machine at its
       ~15 per-topic arms, which is a v1.x job; the bank below is staged for it. */
    {
      id: "transactional-cock-compliment",
      passage: "sex transactional compliment cock text",
      find: '(if:(is_bim:))[($bimbo_dialogue:[(twirl:"Ohmygawd, look at your BIG, NICE cock!',
      replace: '(if:(is_goth:))[(display:"xgoth transactional cock compliment")](else-if:(is_bim:))[($bimbo_dialogue:[(twirl:"Ohmygawd, look at your BIG, NICE cock!'
    },
    {
      id: "transactional-orgasm",
      passage: "sex transactional orgasm text",
      find: '(if:(is_bim:))[($bimbo_dialogue:[(twirl:"Ohmygod, baby! AHHH!',
      replace: '(if:(is_goth:))[(display:"xgoth transactional orgasm")](else-if:(is_bim:))[($bimbo_dialogue:[(twirl:"Ohmygod, baby! AHHH!'
    },

    /* ---- transactional sex describe ---- */
    {
      id: "sex-boobs-jiggle",
      passage: "transactional sex describe thought",
      find: '(if:$description is "boobs jiggle")[(if:(is_bim:))[',
      replace: '(if:$description is "boobs jiggle")[(if:(is_goth:))[(display:"xgoth sex boobs jiggle")](else-if:(is_bim:))['
    },
    {
      id: "sex-small-cock",
      passage: "transactional sex describe thought",
      find: '(if:(cock:"rating","npc") < 4)[(if:(is_bim:))[',
      replace: '(if:(cock:"rating","npc") < 4)[(if:(is_goth:))[(display:"xgoth sex small cock")](else-if:(is_bim:))['
    },
    {
      id: "sex-bad-guy",
      passage: "transactional sex describe thought",
      find: '(if:$description is "bad guy")[(if:(is_bim:))[',
      replace: '(if:$description is "bad guy")[(if:(is_goth:))[(display:"xgoth sex bad guy")](else-if:(is_bim:))['
    },
    {
      id: "sex-ugly-guy",
      passage: "transactional sex describe thought",
      find: '(if:$description is "ugly guy")[(if:(is_bim:))[',
      replace: '(if:$description is "ugly guy")[(if:(is_goth:))[(display:"xgoth sex ugly guy")](else-if:(is_bim:))['
    },
    {
      id: "sex-old-guy",
      passage: "transactional sex describe thought",
      find: '(if:$description is "old guy")[(if:(is_bim:))[',
      replace: '(if:$description is "old guy")[(if:(is_goth:))[(display:"xgoth sex old guy")](else-if:(is_bim:))['
    },
    {
      id: "sex-teen",
      passage: "transactional sex describe thought",
      find: '(if:$description is "teen")[(set:$age to (npc:"age"))(if:(is_bim:))[',
      replace: '(if:$description is "teen")[(set:$age to (npc:"age"))(if:(is_goth:))[(display:"xgoth sex teen")](else-if:(is_bim:))['
    },
    {
      id: "sex-chad",
      passage: "transactional sex describe thought",
      find: '(if:$description is "chad")[(if:(is_bim:))[',
      replace: '(if:$description is "chad")[(if:(is_goth:))[(display:"xgoth sex chad")](else-if:(is_bim:))['
    },
    {
      id: "sex-creepy",
      passage: "transactional sex describe thought",
      find: '(if:$description is "creepy")[(if:(is_bim:))[',
      replace: '(if:$description is "creepy")[(if:(is_goth:))[(display:"xgoth sex creepy")](else-if:(is_bim:))['
    },
    {
      id: "sex-nerd",
      passage: "transactional sex describe thought",
      find: '(if:$description is "nerd")[(if:(is_bim:))[',
      replace: '(if:$description is "nerd")[(if:(is_goth:))[(display:"xgoth sex nerd")](else-if:(is_bim:))['
    },
    {
      id: "sex-fat-cock",
      passage: "transactional sex describe thought",
      find: '(if:$description is "fat cock")[(if:(is_bim:))[',
      replace: '(if:$description is "fat cock")[(if:(is_goth:))[(display:"xgoth sex fat cock")](else-if:(is_bim:))['
    },
    {
      id: "sex-long-cock",
      passage: "transactional sex describe thought",
      find: '(if:$description is "long cock")[(if:(is_bim:))[',
      replace: '(if:$description is "long cock")[(if:(is_goth:))[(display:"xgoth sex long cock")](else-if:(is_bim:))['
    },
    {
      id: "sex-big-balls",
      passage: "transactional sex describe thought",
      find: '(if:$description is "big balls")[(if:(is_bim:))[',
      replace: '(if:$description is "big balls")[(if:(is_goth:))[(display:"xgoth sex big balls")](else-if:(is_bim:))['
    },
    {
      id: "sex-pull-hair",
      passage: "transactional sex describe thought",
      find: '(if:$description is "pull hair")[(if:(is_bim:))[',
      replace: '(if:$description is "pull hair")[(if:(is_goth:))[(display:"xgoth sex pull hair")](else-if:(is_bim:))['
    },
    {
      id: "sex-mount",
      passage: "transactional sex describe thought",
      find: '(if:$description is "mount")[(if:(is_bim:))[',
      replace: '(if:$description is "mount")[(if:(is_goth:))[(display:"xgoth sex mount")](else-if:(is_bim:))['
    },
    {
      id: "sex-stabilize",
      passage: "transactional sex describe thought",
      find: '(if:$description is "stabilize")[(if:(is_bim:))[',
      replace: '(if:$description is "stabilize")[(if:(is_goth:))[(display:"xgoth sex stabilize")](else-if:(is_bim:))['
    },
    {
      id: "sex-tits-clap",
      passage: "transactional sex describe thought",
      find: '(if:$description is "tits clap")[(if:(is_bim:))[',
      replace: '(if:$description is "tits clap")[(if:(is_goth:))[(display:"xgoth sex tits clap")](else-if:(is_bim:))['
    },
    {
      id: "sex-grab-neck",
      passage: "transactional sex describe thought",
      find: '(if:$description is "grab neck")[(if:(is_bim:))[',
      replace: '(if:$description is "grab neck")[(if:(is_goth:))[(display:"xgoth sex grab neck")](else-if:(is_bim:))['
    },
    {
      id: "sex-grab-boobs",
      passage: "transactional sex describe thought",
      find: '(if:$description is "grab boobs")[(if:(is_bim:))[',
      replace: '(if:$description is "grab boobs")[(if:(is_goth:))[(display:"xgoth sex grab boobs")](else-if:(is_bim:))['
    },
    {
      id: "sex-close-to-cum",
      passage: "transactional sex describe thought",
      find: '(if:$description is "close to cum")[(if:(is_bim:))[',
      replace: '(if:$description is "close to cum")[(if:(is_goth:))[(display:"xgoth sex close to cum")](else-if:(is_bim:))['
    },
    {
      id: "sex-close-to-orgasm",
      passage: "transactional sex describe thought",
      find: '(if:$description is "close to orgasm")[(if:(is_bim:))[',
      replace: '(if:$description is "close to orgasm")[(if:(is_goth:))[(display:"xgoth sex close to orgasm")](else-if:(is_bim:))['
    },
    {
      id: "sex-post-orgasm",
      passage: "transactional sex describe thought",
      find: '(if:$description is "post orgasm")[(if:(is_bim:))[',
      replace: '(if:$description is "post orgasm")[(if:(is_goth:))[(display:"xgoth sex post orgasm")](else-if:(is_bim:))['
    },
    {
      id: "sex-moans",
      passage: "transactional sex describe you talk",
      find: '(if:(twist:1,2) is 1)[(if:(is_bim:))[($bimbo_dialogue:[(twirl:"Ahhhnn~',
      replace: '(if:(twist:1,2) is 1)[(if:(is_goth:))[(display:"xgoth sex moans")](else-if:(is_bim:))[($bimbo_dialogue:[(twirl:"Ahhhnn~'
    }
  ];

  if (typeof window !== "undefined") window.XGOTH_PATCHES = PATCHES;
  if (typeof module !== "undefined" && module.exports) module.exports = PATCHES;
})();
