;/*
  X-Change Life Pets achievement pack.

  One achievement per mechanic the mod actually ships, so nothing here is padding and
  nothing the mod does goes unacknowledged. The four that are hidden are hidden because
  knowing about them in advance would spoil the moment, not because they are obscure.

  Everything is namespaced "xclp_": condition names live in ONE shared list across every
  loaded mod, and a collision makes two unrelated achievements fire together.

  The leading semicolon is deliberate. The loader concatenates every mod's JS into one
  script, and a file that opens with "(" after one that closed without a semicolon takes
  the previous statement's value as a call target. That has silently killed fourteen JS
  files across seven mods before.

  Apostrophes are escaped as \' because name, hint and flavor are rendered through a macro.
*/
achievements("X-Change Life Pets",
    {
        "name": "Signed For",
        "hint": "Adopt your first animal.",
        "flavor": "(twirl:\"There is more paperwork than you expected, and then there is a dog in your house.\",\"You can change the name now and not on the chip afterwards, she said, twice.\")",
        "condition_name": "xclp_first_adoption",
        "emoji": "🐾",
        "visible": "1"
    },
    {
        "name": "Full House",
        "hint": "Keep a dog, a cat, a reptile and a tank at the same time.",
        "flavor": "(twirl:\"Four sets of feeding times and one of you.\",\"Nobody set out to run a zoo. It happens one signature at a time.\")",
        "condition_name": "xclp_full_house",
        "emoji": "🏠",
        "visible": "1"
    },
    {
        "name": "Devoted",
        "hint": "Take one animal all the way to a hundred.",
        "flavor": "(twirl:\"There is no version of today she would think less of you for.\",\"It took weeks of bowls and walks and sitting on the floor, and it is the best thing in the save.\")",
        "condition_name": "xclp_devoted",
        "emoji": "❤️",
        "visible": "1"
    },
    {
        "name": "Fed and Watered",
        "hint": "Feed everything twice a day for a fortnight without missing once.",
        "flavor": "(twirl:\"Fourteen mornings and fourteen nights, and not one empty bowl.\",\"Nobody will ever know you did this. They know.\")",
        "condition_name": "xclp_fortnight",
        "emoji": "🥣",
        "visible": "1"
    },
    {
        "name": "Round the Park",
        "hint": "Walk an animal a hundred times.",
        "flavor": "(twirl:\"A hundred laps of Greenbank and you still do not know anybody\\'s name, only their dogs\\'.\",\"The fitness was a side effect. You went because she wanted to go.\")",
        "condition_name": "xclp_hundred_walks",
        "emoji": "🚶",
        "visible": "1"
    },
    {
        "name": "On a Lead",
        "hint": "Get a cat to accept a harness and walk her.",
        "flavor": "(twirl:\"Eleven minutes of bargaining for four hundred yards of extremely slow walking.\",\"Two separate people stopped to say they did not know you could do that.\")",
        "condition_name": "xclp_cat_walk",
        "emoji": "🐈",
        "visible": "1"
    },
    {
        "name": "Fully Stocked",
        "hint": "Fill a tropical tank to capacity.",
        "flavor": "(twirl:\"Eight fish and a corner of the living room that has changed colour.\",\"You use far less food than looks right, which is the entire skill.\")",
        "condition_name": "xclp_full_tank",
        "emoji": "🐟",
        "visible": "1"
    },
    {
        "name": "Something to Hold On To",
        "hint": "Let an animal take the edge off a bad night.",
        "flavor": "(twirl:\"Nothing gets solved. It gets smaller, which is not the same thing and is enough for tonight.\",\"It was a lot to ask of an animal, and she was up to it.\")",
        "condition_name": "xclp_comfort",
        "emoji": "🛌",
        "visible": "1"
    },
    {
        "name": "Finders Keepers",
        "hint": "Have an animal bring home something sealed, dry and completely unexplained.",
        "flavor": "(twirl:\"It lands with a small hard sound rather than a wet one, which is new.\",\"You are not going to find out where that came from.\")",
        "condition_name": "xclp_gift_pill",
        "emoji": "💊",
        "visible": "0"
    },
    {
        "name": "Good Girl",
        "hint": "Get walked in on by an animal instead of your family.",
        "flavor": "(twirl:\"There is a silence in which nobody moves, and then he starts laughing.\",\"Is it going to just sit there? It is going to just sit there.\")",
        "condition_name": "xclp_interrupt",
        "emoji": "🚪",
        "visible": "0"
    },
    {
        "name": "You Signed the Form",
        "hint": "Take one back to the shelter yourself.",
        "flavor": "(twirl:\"The worst part is that there is no struggle at all, because you are the one holding the lead.\",\"You walk out through the car park rather than the mall.\")",
        "condition_name": "xclp_surrender",
        "emoji": "📄",
        "visible": "0"
    },
    {
        "name": "A Van Came",
        "hint": "Leave an animal long enough that somebody else takes it away.",
        "flavor": "(twirl:\"They left a notice on the table and a fortnight before you can sign for anything again.\",\"There was a card through the door first. There is always a card through the door first.\")",
        "condition_name": "xclp_seized",
        "emoji": "🚐",
        "visible": "0"
    }
);
