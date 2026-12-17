// Guarded for the same reason as the Casey companion: an uncaught throw in a
// mod's JavaScript is surfaced by the loader as an error dialog on the title
// screen, and every mod file after it may not run. alina is a base character so
// this should always succeed, but the cost of being sure is three lines.
(function () {
  'use strict';
  try {
    outfits('alina', 'fetish', {
      name: 'domme',
      flavor: 'Exuding an aura of dominance and control.',
      description: 'revealing black lingerie set',
      price: 250,
      type: 'fetish',
      sluttiness: 10,
      comfort: 3,
      durability: 5,
      style: 'slutty',
      tags: ['straps', 'garter', 'stockings', 'jingles', 'long changing', 'basically naked', 'pegged'],
      colors: ['black'],
      emphasizes: ['nipples', 'boobs'],
      reveals: ['boobs', 'nipples', 'butt', 'tummy'],
      top: 'bra',
      bottom: 'panties',
      'panties under': false,
      'bra under': false,
      'breast support': 1,
      shoes: 'heeled boots',
      locations: ['fetish']
    });
  } catch (e) {
    console.info('[PEGGED] Skipping the alina domme outfit: ' + e.message);
  }
})();
