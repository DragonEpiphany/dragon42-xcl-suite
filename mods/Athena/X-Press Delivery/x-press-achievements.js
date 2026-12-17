// X-Press Delivery achievement pack (added in 1.3.0).
// Conditions are fired from x-press.twee at the mod's own result/progression passages;
// grep xpress_ there to find every trigger site. Namespaced xpress_* against collisions.
achievements(
  "X-Press Delivery",
  {
    name: "Special Delivery",
    hint: "Deliver a little more than the package.",
    flavor:
      '(twirl:"Five-star service, no extra postage.","The customer satisfaction survey writes itself.","Strictly speaking, that was not in the training video.")',
    condition_name: "xpress_first_special",
    visible: "1",
    emoji: "📦",
  },
  {
    name: "Satisfaction Guaranteed",
    hint: "Leave a customer fully satisfied with your service.",
    flavor:
      '(twirl:"He tipped like a man who got his money\'s worth.","Somewhere, a five-star review is being typed one-handed.")',
    condition_name: "xpress_first_satisfied",
    visible: "1",
    emoji: "⭐",
  },
  {
    name: "Preferred Courier",
    hint: "Make such an impression that a customer starts watching for your van.",
    flavor:
      '(twirl:"He ordered three more things that night.","You have a regular now. The van has a fan.")',
    condition_name: "xpress_preferred_courier",
    visible: "1",
    emoji: "💌",
  },
  {
    name: "The Whole Neighborhood",
    hint: "Fill your regulars list. Everyone knows the X-Press girl.",
    flavor:
      '(twirl:"The route plans itself these days.","Five houses where the kettle goes on when the van turns the corner.")',
    condition_name: "xpress_whole_neighborhood",
    visible: "1",
    emoji: "🏘️",
  },
  {
    name: "Moving Up",
    hint: "Earn your first X-Press promotion.",
    flavor:
      '(twirl:"The vest fits better already.","Courier. It has a ring to it.")',
    condition_name: "xpress_moving_up",
    visible: "1",
    emoji: "🚚",
  },
  {
    name: "X-Press Elite",
    hint: "Reach the top of the X-Press ladder.",
    flavor:
      '(twirl:"They mention your name to new hires in hushed tones.","The best van, the fullest routes, the legend.")',
    condition_name: "xpress_elite",
    visible: "1",
    emoji: "🏆",
  },
  {
    name: "All Roads",
    hint: "Work a shift on every route Summer City has to offer.",
    flavor:
      '(twirl:"Suburbs, standard, Docks. You know every doorbell in this town.","The dispatcher just hands you the board now.")',
    condition_name: "xpress_all_roads",
    visible: "1",
    emoji: "🗺️",
  },
  {
    name: "Century Club",
    hint: "Deliver one hundred packages for X-Press.",
    flavor:
      '(twirl:"One hundred doorsteps and counting.","Your scanner hand has developed its own muscle memory.")',
    condition_name: "xpress_century_club",
    visible: "1",
    emoji: "💯",
  },
  {
    name: "Recognized",
    hint: "Be famous enough that a customer knows exactly who just knocked.",
    flavor:
      '(twirl:"He subscribed for the videos. He tipped for the house call.","Fame delivers.")',
    condition_name: "xpress_recognized",
    visible: "1",
    emoji: "🤩",
  },
  {
    name: "Porch Pirate",
    hint: "Some packages never arrive. This one was addressed to you, really.",
    flavor:
      '(twirl:"The pharmacy has insurance. Probably.","Finders keepers is not company policy, but here we are.")',
    condition_name: "xpress_porch_pirate",
    visible: "0",
    emoji: "🏴‍☠️",
  },
  {
    name: "Signed and Filed",
    hint: "Have a complaint land on your supervisor\'s desk with your name on it.",
    flavor:
      '(twirl:"He filed it under P for pattern of behavior.","The claim form has a checkbox for pharmacy stuff. That says something about this town.")',
    condition_name: "xpress_signed_filed",
    visible: "0",
    emoji: "⚠️",
  },
  {
    name: "House Special",
    hint: "Earn a tip that is small, pink, and very much off the books.",
    flavor:
      '(twirl:"Bruce tips in the only currency he respects.","On the house. His house.")',
    condition_name: "xpress_house_special",
    visible: "0",
    emoji: "💊",
  }
);
