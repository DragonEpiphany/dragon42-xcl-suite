/* Paradise Mall Expanded - achievement pack for the shoplifting layer.
 *
 * Pack name, achievement names and every condition_name are prefixed "pmx" because all
 * conditions across every loaded mod share ONE list: a colliding condition_name would fire
 * two mods' achievements together.
 *
 * Conditions are fired from the crime passages themselves (pmx-crime.twee /
 * pmx-crime-depth.twee) rather than from a separate triggers file, because every moment
 * worth rewarding here is already a passage this mod owns.
 */
achievements("Paradise Mall Expanded",
  {
    "name": "Five-Finger Discount",
    "hint": "Take something from a mall shop without paying for it.",
    "flavor": '(twirl:"It was practically asking to be pocketed.","Everyone starts somewhere.","The first one is the hardest. Allegedly.")',
    "condition_name": "pmx_first_theft",
    "emoji": "🖐",
    "visible": "1"
  },
  {
    "name": "Clean Getaway",
    "hint": "Walk out of Paradise Mall with three or more stolen items in one trip.",
    "flavor": '(twirl:"Straight past him, and out into the sunshine.","Nobody looked up. Nobody ever does.","The trick is to walk like you have a receipt.")',
    "condition_name": "pmx_clean_getaway",
    "emoji": "🛍",
    "visible": "1"
  },
  {
    "name": "Shrinkage",
    "hint": "Get away with more than $10,000 of merchandise in a single trip.",
    "flavor": "Somewhere, a regional manager is looking at a spreadsheet and frowning.",
    "condition_name": "pmx_big_haul",
    "emoji": "💎",
    "visible": "1"
  },
  {
    "name": "Come With Me, Please",
    "hint": "Get stopped by mall security on your way out.",
    "flavor": '(twirl:"The hand on the arm. The long walk. The frosted glass.","It smells like burnt coffee and old carpet in here.","Everyone he catches thinks they are the first.")',
    "condition_name": "pmx_caught",
    "emoji": "🚨",
    "visible": "1"
  },
  {
    "name": "Paid In Full",
    "hint": "Clear an outstanding fine with mall security.",
    "flavor": "He peels the slip off his monitor and bins it without any ceremony at all.",
    "condition_name": "pmx_paid_up",
    "emoji": "💸",
    "visible": "1"
  },
  {
    "name": "Barred",
    "hint": "Get yourself banned from Paradise Mall.",
    "flavor": "The whole mall, for days. The pharmacy is in there. You did not think this through.",
    "condition_name": "pmx_banned",
    "emoji": "🚷",
    "visible": "1"
  },
  {
    "name": "In Behind The Pushchair",
    "hint": "Walk back into the mall while you are still banned from it.",
    "flavor": "Close enough to look like family, staring at absolutely nothing.",
    "condition_name": "pmx_sneaked_in",
    "emoji": "🕶",
    "visible": "1"
  },
  {
    "name": "Quick Hands",
    "hint": "Reach Sleight of Hand level 10.",
    "flavor": "You do not really look at the shelf any more. You just walk past it, and afterwards there is one less thing on it.",
    "condition_name": "pmx_master_thief",
    "emoji": "🤞",
    "visible": "1"
  },
  {
    "name": "Settled Out Of Court",
    "hint": "Come to an arrangement with the guard instead of paying his fine.",
    "flavor": "The bolt on that door was very small and very final.",
    "condition_name": "pmx_settled",
    "emoji": "🔒",
    "visible": "0"
  },
  {
    "name": "Mall Policy",
    "hint": "Take a pill from the security guard rather than pay what you owe.",
    "flavor": "A desk drawer full of small pink boxes, and a man who has been waiting for you to say you are broke.",
    "condition_name": "pmx_dosed",
    "emoji": "💊",
    "visible": "0"
  },
  {
    "name": "Working Your Way Down The Drawer",
    "hint": "Reach the bottom of the guard\'s little collection of pills.",
    "flavor": "He has been saving that one, and he wanted you to know it.",
    "condition_name": "pmx_ladder_bottom",
    "emoji": "🍼",
    "visible": "0"
  }
);
