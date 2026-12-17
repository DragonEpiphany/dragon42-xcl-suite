;/* X-Change Goth - achievement pack.
   Triggers live inline in the mod's own passages (xgoth-core, xgoth-face,
   xgoth-craving, xgoth-nyx, xgoth-prefs) - every trigger point is
   mod-owned, so no base hooks are needed. Conditions are namespaced
   xgoth_ against the shared cross-mod condition list. */
achievements("X-Change Goth Pack",
    {
        "name": "Down the Batcave",
        "hint": "Take your first X-Change Goth pill.",
        "flavor": '(twirl:"The makeup is not included. It is installed.","Two weeks in velvet darkness, starting now.","The night takes walk-ins.")',
        "condition_name": "xgoth_first_pill",
        "visible": "1",
        "emoji": "🦇"
    },
    {
        "name": "Full Trad Goth",
        "hint": "Reach the highest Trad Goth presentation tier while transformed.",
        "flavor": "Crown to heel, the night approves of her creature.",
        "condition_name": "xgoth_full_tier",
        "visible": "1",
        "emoji": "🖤"
    },
    {
        "name": "Goth Enough",
        "hint": "Earn Nyx\'s verdict at Mutatio.",
        "flavor": "By pill or by patience, it has never mattered how you arrived.",
        "condition_name": "xgoth_nyx_arc",
        "visible": "1",
        "emoji": "🌙"
    },
    {
        "name": "The Night Holds",
        "hint": "Resist a craving at its darkest.",
        "flavor": "The hunger stood at the end of the hall in a long coat, and you did not blink.",
        "condition_name": "xgoth_resist_max",
        "visible": "1",
        "emoji": "🕯️"
    },
    {
        "name": "Wardrobe of Night",
        "hint": "Buy ten black pieces while transformed.",
        "flavor": "A congregation of ten, and every hanger an altar.",
        "condition_name": "xgoth_ten_black",
        "visible": "1",
        "emoji": "👜"
    }
)
