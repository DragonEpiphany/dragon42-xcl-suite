;/* Last Call - achievement pack.
 *
 * Pack name, achievement names and every condition_name are namespaced, because
 * conditions from every loaded mod share one list and a collision makes two
 * unrelated achievements unlock together.
 */
achievements(
  "Last Call",
  {
    name: "Behind The Stick",
    hint: "Work a shift at the Broken Drum.",
    flavor: "The apron has outlived at least two other people.",
    condition_name: "xclo_first_shift",
    emoji: "🍸",
    visible: "1",
  },
  {
    name: "That Is The Drink",
    hint: "Build a cocktail with every ingredient in the right order.",
    flavor:
      '(twirl:"It layers exactly the way the man in the waistcoat said it would.","Four hours of an online course, paying off in nine seconds.")',
    condition_name: "xclo_first_perfect",
    emoji: "🥂",
    visible: "1",
  },
  {
    name: "The Whole Club Menu",
    hint: "Get all ten of the Electric Pickle’s cocktails exactly right at least once.",
    flavor:
      "Somewhere across town, a robot is having a very quiet week.",
    condition_name: "xclo_full_menu",
    emoji: "📖",
    visible: "1",
  },
  {
    name: "Head Bartender",
    hint: "Take Mixology all the way to ten.",
    flavor:
      "People come in and ask who does the cocktails. Not what cocktails. Who.",
    condition_name: "xclo_mixology_ten",
    emoji: "🏆",
    visible: "1",
  },
  {
    name: "No Returns",
    hint: "Get through a shift of five drinks or more without ruining one.",
    flavor: "Sal counts the till once, which is the good version.",
    condition_name: "xclo_clean_night",
    emoji: "✨",
    visible: "1",
  },
  {
    name: "It All Goes In The Jar",
    hint: "Take a hundred dollars in tips across a single shift.",
    flavor: "Mostly ones. Weighs more than you would think.",
    condition_name: "xclo_big_night",
    emoji: "💰",
    visible: "1",
  },
  {
    name: "Not Just The Staff",
    hint: "Get a regular’s number while you are the one behind the bar.",
    flavor:
      "She wrote it on the back of a card that came with somebody else’s drink.",
    condition_name: "xclo_got_number",
    emoji: "📱",
    visible: "1",
  },
  {
    name: "Finish The Shift",
    hint: "Get spiked behind the bar and serve the rest of the night anyway.",
    flavor:
      '(twirl:"Sal never turned round.","The apron still fits. That was the joke, apparently.")',
    condition_name: "xclo_spiked_and_finished",
    emoji: "🍹",
    visible: "0",
  },
  {
    name: "Closing Time",
    hint: "Leave the Broken Drum with a regular after your own shift.",
    flavor: "You locked up. She waited.",
    condition_name: "xclo_took_home",
    emoji: "🌙",
    visible: "0",
  },
);
