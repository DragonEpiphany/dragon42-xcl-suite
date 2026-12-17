(function () {
  'use strict';

  // Every registration below is wrapped. The mod loader concatenates each mod's
  // JavaScript into one script, so an uncaught throw here would abort every
  // file after this one, alphabetically, across other mods too.
  function attempt(what, fn) {
    try {
      fn();
    } catch (e) {
      console.warn('[PEGGED] ' + what + ' failed:', e);
    }
  }

  // ---------- NPC schema (0.25+) ----------
  // PEGGED writes three fields the base schema does not own. backfill() already
  // preserves unknown fields, so this is not load-bearing; registering them
  // means repair and validation know their types instead of skipping them, and
  // they appear in the generated field registry as belonging to this mod.
  attempt('NPC field registration', function () {
    if (!window.XCLNPCs || !window.XCLNPCs.schema) return;
    var maleLike = ['male', 'coworker'];
    var fields = [
      { name: 'pegging interest', type: 'string', default: 'none' },
      { name: 'buttimg', type: 'any', default: '' },
      { name: 'presentimg', type: 'any', default: '' }
    ];
    fields.forEach(function (field) {
      if (window.XCLNPCs.schema.getField(field.name)) return;
      window.XCLNPCs.schema.registerField({
        name: field.name,
        type: field.type,
        default: field.default,
        variants: maleLike,
        owner: 'pegged',
        persisted: true,
        required: false,
        backfill: 'when-present'
      });
    });
  });

  // ---------- meters ----------
  // readiness is registered only if nothing else already owns it (PURPLED does).
  attempt('readiness stat', function () {
    var hasReadinessStat = false;
    try {
      hasReadinessStat = !!window.GE.tertiaryStats.getStatIdByName('readiness');
    } catch (e) {
      console.info('[PEGGED] readiness stat check failed. This likely means PURPLED is not being used.');
    }
    if (hasReadinessStat) return;
    window.GE.tertiaryStats.registerNewStat(
      {
        name: 'readiness',
        id: 'readiness_level', // The variable name used internally
        maxLevelStat: 'none', // Does a main stat (fitness/charm) limit this? Set "none" for standalone.
        maxMaxLevel: 10, // The absolute maximum value
        minMaxLevel: 10, // The minimum maximum value (if affected by stats)
        minValue: 0, // The floor value (usually 0)
        initialValue: 'min', // options: "max", "min", "mid", "persisted"
        icon: '🍑',
        displayMode: 'meter',
        description: 'How ready you are.'
      },
      {
        value: ['lubrication'], // Syncs to $lubrication
        'effective maximum': ['max_lubrication'] // Syncs to $max_lubrication
      }
    );
  });

  attempt('sissy_pleasure stat', function () {
    window.GE.tertiaryStats.registerNewStat(
      {
        name: 'sissy_pleasure',
        id: 'sissy_pleasure_level',
        maxLevelStat: 'none',
        maxMaxLevel: 10,
        minMaxLevel: 10,
        minValue: 0,
        initialValue: 'min',
        icon: '💫',
        displayMode: 'meter',
        description: ''
      },
      {
        value: ['pleasure'], // Syncs to $pleasure
        'effective maximum': ['max_pleasure'] // Syncs to $max_pleasure
      }
    );
  });

  attempt('npc_readiness stat', function () {
    window.GE.tertiaryStats.registerNewStat(
      {
        name: 'npc_readiness',
        id: 'npc_readiness_level',
        maxLevelStat: 'none',
        maxMaxLevel: 10,
        minMaxLevel: 10,
        minValue: 0,
        initialValue: 'min',
        icon: '🍑',
        displayMode: 'meter',
        description: 'How ready he is.'
      },
      {
        value: [['npc', 'horniness']] // Syncs to $npc's "horniness"
      }
    );
  });

  attempt('npc_sissy_pleasure stat', function () {
    window.GE.tertiaryStats.registerNewStat(
      {
        name: 'npc_sissy_pleasure',
        id: 'npc_sissy_pleasure_level',
        maxLevelStat: 'none',
        maxMaxLevel: 10,
        minMaxLevel: 10,
        minValue: 0,
        initialValue: 'min',
        icon: '💫',
        displayMode: 'meter',
        description: ''
      },
      {
        value: [['npc', 'pleasure']] // Syncs to $npc's "pleasure"
      }
    );
  });

  attempt('meter styles', function () {
    if (document.getElementById('mod-readiness-styles')) return;
    const style = document.createElement('style');
    style.id = 'mod-readiness-styles';
    style.innerHTML = `
    #readiness-bar {
      --meter-base: rgba(220, 168, 244, 0.6);
      --meter-fill: rgba(220, 168, 244, 1);
    }
  `;
    document.head.appendChild(style);
  });

  // ---------- macros ----------

  function sideEffects() {
    var character = Harlowe.variable('$character');
    if (!(character instanceof Map)) return [];
    var effects = character.get('side effects');
    return Array.isArray(effects) ? effects : [];
  }

  attempt('macro registration', function () {
    // (is_pegging:) -> is a pegging scene running right now, in either engine?
    //
    // Through 2.0.3 this read $pegging as a datamap with a "status" key. Nothing
    // ever wrote that shape - $pegging is a per-round scratch boolean in the
    // bar-girl pleasure maths - so the macro warned to the console and returned
    // false forever. It now reads the two flags that actually drive the scenes:
    // $continue_pegging (she is pegging you) and $pegging_transactional (you are
    // pegging him). Both are "true"/"false" strings.
    Harlowe.macro('is_pegging', function () {
      return (
        Harlowe.variable('$continue_pegging') === 'true' ||
        Harlowe.variable('$pegging_transactional') === 'true'
      );
    });

    // Which direction, for mods that need to tell them apart.
    Harlowe.macro('is_being_pegged', function () {
      return Harlowe.variable('$continue_pegging') === 'true';
    });

    Harlowe.macro('is_pegging_him', function () {
      return Harlowe.variable('$pegging_transactional') === 'true';
    });

    // (is_peggable_girl:) -> may THIS bar girl run a pegging scene?
    //
    // Three tiers, and the distinction matters:
    //   "pegging" trait  - she ships her own PEGGED media set
    //   "femdom"  trait  - she is up for it but has no pegging media of her own,
    //                      so the scene runs on PEGGED's generic pool
    //   All Bar Girls    - the player has opted every girl in, also generic
    //
    // This is the ELIGIBILITY question only. Every media call site keeps testing
    // for "pegging" specifically, so a femdom girl automatically falls through to
    // the generic branch without any media plumbing.
    Harlowe.macro('is_peggable_girl', function () {
      var npc = Harlowe.variable('$npc');
      if (!(npc instanceof Map)) return false;
      var traits = npc.get('traits');
      var list = Array.isArray(traits) ? traits : [];
      if (list.includes('pegging') || list.includes('femdom')) return true;
      return Harlowe.variable('$pegged_bargirls') === 'PEGGED Bar Girls: All Bar Girls';
    });

    // Does she have her own media set, as opposed to riding the generic pool?
    Harlowe.macro('has_pegging_media', function () {
      var npc = Harlowe.variable('$npc');
      if (!(npc instanceof Map)) return false;
      var traits = npc.get('traits');
      return Array.isArray(traits) && traits.includes('pegging');
    });

    // Side effect checks. The id is "sissy slut", matching what
    // "pegging trigger sex100" writes and what $side_effect_names registers;
    // this looked for "pegged sissy slut" until 2.1.0 and so never fired.
    Harlowe.macro('is_sissy_slut', function () {
      return sideEffects().includes('sissy slut');
    });

    Harlowe.macro('is_pegging_addict', function () {
      var effects = sideEffects();
      return effects.includes('pegging addiction') || effects.includes('pegging addiction temp');
    });

    Harlowe.macro('is_pegging_sizeking', function () {
      var effects = sideEffects();
      return effects.includes('pegging sizeking') || effects.includes('pegging sizeking temp');
    });
  });
})();
