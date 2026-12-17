/* Summer City Farms — achievement pack.
   Registered into $achievement_database via the base achievements() global (see
   src/scripts/40-data/achievements/00-registry.js). Each is granted from Twee with
   (achievement:"<condition_name>"), which is idempotent (grants once), so the triggers can
   fire on every relevant screen without double-awarding. */
achievements("Summer City Farms",
  {
    name: "Farm Fresh",
    hint: "Take the shuttle out to Summer City Farms for the first time.",
    flavor: '(twirl:"The city just stops, and there you are.","Forty minutes of hedgerow and a different life.","June waved you off the bus like she already knew you.")',
    condition_name: "farm-fresh-scf",
    visible: "1",
    emoji: "🚐"
  },
  {
    name: "First Drop",
    hint: "Work your first shift in the milking parlour.",
    flavor: '(twirl:"Wrung out, lighter, and faintly pleased with yourself.","The rig clicks off and somebody says good one.","Honest work, and it pays the same day.")',
    condition_name: "first-drop-scf",
    visible: "1",
    emoji: "🥛"
  },
  {
    name: "First Mount",
    hint: "Work your first shift in the breeding pen.",
    flavor: '(twirl:"Bram nods like you have always been here.","Nobody rushed you. Nobody ever does.","Good honest work, and a good honest ache after.")',
    condition_name: "first-mount-scf",
    visible: "1",
    emoji: "🐂"
  },
  {
    name: "Mommy Milkers",
    hint: "Have June make your lactation permanent.",
    flavor: '(twirl:"You wake up full every morning now, because that is simply what your body does.","Welcome to the herd properly.","No more shuttle pills. This is you now, and it suits you.")',
    condition_name: "mommy-milkers-scf",
    visible: "1",
    emoji: "🍼"
  },
  {
    name: "Prize Bull",
    hint: "Become a permanent prize bull.",
    flavor: '(twirl:"You stay ready on your own now.","Welcome to the top table, Xavier says, delighted.","Something settles in you that has nothing to do with the treatment.")',
    condition_name: "prize-bull-scf",
    visible: "1",
    emoji: "🏆"
  },
  {
    name: "One of the Herd",
    hint: "Meet every resident of the farm.",
    flavor: '(twirl:"Nell, Daisy, Fern, Sadie, Priya, Mara, Bram and Xavier. Your people, now.","Everyone here is a bit of a stray, if you go back far enough.","Nobody here has got anywhere they would rather be.")',
    condition_name: "one-of-the-herd-scf",
    visible: "1",
    emoji: "🐄"
  },
  {
    name: "Seasoned Hand",
    hint: "Put in 25 shifts at the farm, milking or breeding.",
    flavor: '(twirl:"You ache the first week and then you never do again.","Half the visitors do one shift and are never seen again. Not you.","Useful is better than valued. Useful sleeps at night.")',
    condition_name: "seasoned-hand-scf",
    visible: "1",
    emoji: "💪"
  },
  {
    name: "Best of Both",
    hint: "Work both the parlour and the pen in a single playthrough.",
    flavor: '(twirl:"Milked and mounted. A well-rounded education.","There is no wrong way to belong here.","Whatever the day, whatever the body, the work is good and the people are kind.")',
    condition_name: "best-of-both-scf",
    visible: "0",
    emoji: "☯️"
  }
);
