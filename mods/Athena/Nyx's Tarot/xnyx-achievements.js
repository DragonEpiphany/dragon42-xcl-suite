;/* Nyx's Tarot - achievement pack.
   Triggers live in the mod's own passages (xnyx open booster, xnyx check sets,
   xnyx check deck, xnyx record draw, xnyx record holo); every trigger point is
   mod-owned. Conditions are namespaced xnyx_ against the shared cross-mod
   condition list. */
achievements("Nyx\'s Tarot Pack",
    {
        "name": "First Pull",
        "hint": "Open your first booster at Nyx\'s counter.",
        "flavor": '(twirl:"The foil throws light up her wrist as she tears it.","Three cards, five cards, seven. Nyx does not say which you will want.","Everybody remembers their first pack. Nyx remembers everybody\'s.")',
        "condition_name": "xnyx_first_pull",
        "visible": "1",
        "emoji": "🎴"
    },
    {
        "name": "Something Shiny",
        "hint": "Come by your first holographic tarot card.",
        "flavor": "It throws a rainbow when it moves. It changes nothing. You want more of them.",
        "condition_name": "xnyx_first_holo",
        "visible": "1",
        "emoji": "✨"
    },
    {
        "name": "Your Own Deck",
        "hint": "Fill all twenty-two slots of your own deck.",
        "flavor": '(twirl:"One card of each, in whatever mix you chose. It can be drawn from now.","Twenty-two slots, twenty-two choices. Nyx would call it a portrait.","The deck is yours. So is whatever it says.")',
        "condition_name": "xnyx_own_deck",
        "visible": "1",
        "emoji": "🔮"
    },
    {
        "name": "The Full Set",
        "hint": "Hold every card of one deck.",
        "flavor": "One row of the tray, cleared. Nyx moves the empty velvet aside without comment.",
        "condition_name": "xnyx_full_set",
        "visible": "1",
        "emoji": "🃏"
    },
    {
        "name": "The World, Upright",
        "hint": "Draw The World, upright, for a day with all three.",
        "flavor": "The dance at the end of everything. Take all three.",
        "condition_name": "xnyx_world_upright",
        "visible": "1",
        "emoji": "🌍"
    },
    {
        "name": "Struck Twice",
        "hint": "Draw The Tower twice.",
        "flavor": '(twirl:"Whatever you were proudest of has caught fire again.","Lightning does, in fact, strike twice. Nyx could have told you.")',
        "condition_name": "xnyx_struck_twice",
        "visible": "1",
        "emoji": "🌩️"
    },
    {
        "name": "Every Card Shines",
        "hint": "Fill your own deck with nothing but holographic cards.",
        "flavor": "Nyx looks at the deck for a long moment and says nothing at all, which from her is applause.",
        "condition_name": "xnyx_every_card_shines",
        "visible": "0",
        "emoji": "🌈"
    },
    {
        "name": "Nyx\'s Whole Tray",
        "hint": "Hold every card of every deck Nyx has on sale.",
        "flavor": "The nightstand is not big enough. You know that. You bought them anyway.",
        "condition_name": "xnyx_whole_tray",
        "visible": "0",
        "emoji": "🗃️"
    }
);
