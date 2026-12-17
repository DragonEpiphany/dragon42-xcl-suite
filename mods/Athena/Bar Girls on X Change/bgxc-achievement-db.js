// Bar Girls on X Change - achievements
//
// Every condition name is suffixed -bgxc. All achievement conditions across every loaded mod share
// one list, so an unprefixed name would fire someone else's achievement alongside ours.
//
// Eight achievements, all on events the mod already writes. Nothing here is a counter that ticks up
// on its own; each one is a distinct thing that happened to you at the Broken Drum.
// Guarded: the loader concatenates every mod's JS into one script, so an uncaught throw here
// would abort every mod file after this one. Failing quietly costs us the pack and nobody else.
try {
  achievements(
    "Bar Girls on X Change",

    // --- Visible ---
    {
        name: "Party Favour",
        hint: "Have a bar girl leave you an X-Change pill after sex.",
        flavor:
            '(twirl:"She thought you\'d look good as a girl. She might be right.","A pink box on the nightstand and no explanation.","Free is free.","Nobody has ever given you a present quite like that.")',
        condition_name: "party-favour-bgxc",
        visible: "1",
        emoji: "🎁",
    },
    {
        name: "Doing It For Her",
        hint: "Take a pill a bar girl gave you.",
        flavor:
            '(twirl:"She did ask nicely.","You have been thinking about it since she left it there.","Now go and find her.","Somewhere in Summer City, a woman is very pleased with herself.")',
        condition_name: "doing-it-for-her-bgxc",
        visible: "1",
        emoji: "💗",
    },
    {
        name: "Covered",
        hint: "Pay for a bar girl\'s X-Change before a night at the Electric Pickle.",
        flavor:
            '(twirl:"A hundred dollars for the version of her you wanted. Reasonable, really.","She is going to be unbearable about it all night.","Consider it an investment.","The most expensive cover charge in town, and you are not even the one wearing it.")',
        condition_name: "covered-bgxc",
        visible: "1",
        emoji: "💵",
    },
    {
        name: "Not Thirsty",
        hint: "Catch a bar girl spiking your water and pour it out.",
        flavor:
            '(twirl:"You watched her decide not to comment.","One glass of water, unfinished.","She really thought that would work.","Being paranoid is not the same as being wrong.")',
        condition_name: "not-thirsty-bgxc",
        visible: "1",
        emoji: "🥛",
    },
    {
        name: "Birds Of A Feather",
        hint: "Tell a bar girl you are on X-Change, and find out she is too.",
        flavor:
            '(twirl:"Two people, four names, one bar.","You were both bracing for the same conversation.","Summer City, honestly.","All that agonising, and she had a pink box in her purse the whole time.")',
        condition_name: "birds-of-a-feather-bgxc",
        visible: "1",
        emoji: "🪶",
    },

    // --- Hidden ---
    {
        name: "What Kind Of Pill?",
        hint: "Get spiked by a bar girl after sex.",
        flavor:
            '(twirl:"She never did say which pill she was on.","You should have looked at the glass.","In fairness, she did seem very relaxed about pregnancy.","Well. That is one way to find out.")',
        condition_name: "what-kind-of-pill-bgxc",
        visible: "0",
        emoji: "💊",
    },
    {
        name: "Regulars",
        hint: "Get spiked after sex by four different bar girls.",
        flavor:
            '(twirl:"At some point this stops being bad luck.","Four women, four glasses of water, four mornings.","You keep going back to that bar.","There is a pattern here and you are standing in the middle of it.")',
        condition_name: "regulars-bgxc",
        visible: "0",
        emoji: "🍻",
    },
    {
        name: "Hundred Dollars Short",
        hint: "Turn down a bar girl\'s pill money and go to the club alone.",
        flavor:
            '(twirl:"She did not sound like she meant some other night.","You saved a hundred dollars and lost the evening.","The Pickle is less fun on your own.","Principled. Lonely, but principled.")',
        condition_name: "hundred-dollars-short-bgxc",
        visible: "0",
        emoji: "📞",
    }
  );
} catch (e) {
  console.error("Bar Girls on X Change: achievement pack failed to register", e);
}
