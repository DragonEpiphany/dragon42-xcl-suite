/*
  Scentsibility achievement pack.

  One achievement per mechanic the mod actually ships, so nothing here is padding and
  nothing the mod does goes unacknowledged.

  Everything is namespaced "scentsibility_": condition names live in ONE shared list
  across every loaded mod, and a collision makes two unrelated achievements fire together.

  Apostrophes are escaped as \' because name/hint/flavor are rendered through a macro.
*/
achievements("Scentsibility",
    {
        "name": "First Impression",
        "hint": "Put something on for the first time.",
        "flavor": "(twirl:\"Two to the wrists, and out the door.\",\"It turns out you own a bottle and a pulse point.\")",
        "condition_name": "scentsibility_first_spray",
        "emoji": "\uD83E\uDDF4",
        "visible": "1"
    },
    {
        "name": "Bathed In It",
        "hint": "Keep spraying well past the point where you can still smell it.",
        "flavor": "(twirl:\"You lost count somewhere around the fourth. The room did not.\",\"There is such a thing as too much, and you are standing in it.\")",
        "condition_name": "scentsibility_overapplied",
        "emoji": "\uD83D\uDCA8",
        "visible": "1"
    },
    {
        "name": "Down To The Glass",
        "hint": "Use the very last spray in a bottle.",
        "flavor": "(twirl:\"It spits, gives you nothing on the second press, and that is that.\",\"Empty. You will have to decide whether it was worth going back for.\")",
        "condition_name": "scentsibility_empty",
        "emoji": "\uD83E\uDD5B",
        "visible": "1"
    },
    {
        "name": "Whatever Was In It",
        "hint": "Put on something from the Salvation Armani and find out what it is the hard way.",
        "flavor": "(twirl:\"Nobody in the shop was willing to commit, and now you know why.\",\"Somebody loved this enough to nearly finish it. You are still deciding.\")",
        "condition_name": "scentsibility_mystery",
        "emoji": "\uD83C\uDF7E",
        "visible": "1"
    },
    {
        "name": "Your Signature",
        "hint": "Wear the same scent around one person often enough that they come to expect it.",
        "flavor": "(twirl:\"They do not comment on it any more. That is the point.\",\"You smell like you, and that turns out to be worth more than smelling expensive.\")",
        "condition_name": "scentsibility_signature",
        "emoji": "\u2728",
        "visible": "1"
    },
    {
        "name": "You Changed It",
        "hint": "Establish a signature with somebody, then turn up wearing something else.",
        "flavor": "(twirl:\"They noticed before you had finished saying hello.\",\"A room they know, with the furniture moved.\")",
        "condition_name": "scentsibility_switched",
        "emoji": "\uD83D\uDD04",
        "visible": "1"
    },
    {
        "name": "Four Counters",
        "hint": "Own something from Bonwit Teller, the pharmacy, the Salvation Armani and Mutatio at the same time.",
        "flavor": "(twirl:\"A shelf that spans four price brackets and one questionable decision.\",\"You have a bottle for every mood, including the ones you have not had yet.\")",
        "condition_name": "scentsibility_collector",
        "emoji": "\uD83D\uDECD",
        "visible": "1"
    },
    {
        "name": "Not Your Skin",
        "hint": "Be caught still wearing a scent from a body that is no longer the one you are standing in.",
        "flavor": "(twirl:\"You cannot top it up. You can only wash it off.\",\"It went on before you changed. It is still going, and it is not going to start making sense.\")",
        "condition_name": "scentsibility_cross",
        "emoji": "\uD83D\uDD00",
        "visible": "0"
    },
    {
        "name": "Wrong Room",
        "hint": "Wear something the office was never going to forgive.",
        "flavor": "(twirl:\"A vanilla bomb at eleven in the morning, in a building with a dress code.\",\"Nobody said anything. Everybody noticed.\")",
        "condition_name": "scentsibility_wrongroom",
        "emoji": "\uD83D\uDCBC",
        "visible": "0"
    },
    {
        "name": "Behind The Counter",
        "hint": "Wear the bottle Mutatio does not put on the shelf.",
        "flavor": "(twirl:\"It is not perfume. She was quite clear about that.\",\"You are going to be noticed today, and you do not get to choose by whom.\")",
        "condition_name": "scentsibility_pheromone",
        "emoji": "\uD83E\uDDEA",
        "visible": "0"
    }
)
