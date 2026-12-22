RELATIONSHIPS & CONTRACTS  v0.75.250
A relationships mod for X-Change Life 0.27.2+

WHAT IT DOES
Everything about the people you're with, in one place:
  - Going steady: ask someone you like to make it official (at the bar,
    or after sex). Sleeping with anyone else is cheating, and they can
    catch you.
  - How you feel about someone: I like them, Just sex, or Using them.
    Asked at the start of sex, at the bar, or on their phone card.
  - Dating anyone you go steady with: trust, evenings and mornings
    together, dates (bar, mall, movies, the club), gifts and milestones,
    a promise ring, pregnancy and kids, word getting around, and
    break-ups and making up.
  - Moving in: their place or yours, rent, life at home, and Strain.
  - The Lover's Contract, for anyone you date: what each of you is into,
    signing in person, pet names, safewords, chastity either way, pill
    choices, and the terms in use. Children: yes goes back to no after
    each baby; the baby factory keeps it going.
  - Dating Alexia (with or without Alexia Revenge Nights): together, her
    contract, chastity both ways, her nights and your bed, faithfulness,
    Bruce, neglect, Alexia on Purple (and staying on it), her breeding
    you, your stepdad finding out, her RSVPs.

WITH THE OTHER MODS
- Phone System Expanded (recommended): partners text you, you answer
  from the phone, and the 📜 Contracts, 💞 Partner and 💕 Us apps show
  up. Without it, their texts show as notifications and the apps aren't
  there; what happens in person still works.
- Crimes & Karma: cheating, getting caught and breaking up go on your
  record. Without it, they wait and are picked up when you install it.
- Alexia Revenge Nights: Alexia's revenge stops while you're together,
  and her side of the story calls into this mod.
Load order: Phone System Expanded, Crimes & Karma, Relationships &
Contracts, Alexia Revenge Nights.

MOD OPTIONS
Relationships & Contracts: dating Alexia (and whether she notices
neglect, whether word gets around, a faster pregnancy), going steady,
how you feel about someone, dating, and whether partners notice when
you don't spend time together.

SAVES
Works with existing saves. This was part of Phone System Expanded up to
0.74.64; the passages and variables kept their names, so your partners,
contracts and home carry over. Update Phone System Expanded to 0.74.65 or
newer at the same time (an older one still has its own copy of all
this).

=====================================================================
FOR MODDERS
=====================================================================
Check it's installed with (passage_exists:"rc api"), and $rc_version.
Fill $rc_in (a datamap), display the passage, read $rc_out:
- "rc status" (id: "alexia" or a partner's id): kind ("none" or
  "dating"), name, since, trust (0-10), home (you live together),
  strain (0-10), contract (signed), feel ("like", "sex", "use" or ""),
  score (0-100) and band (its name).
- "rc partners": ids and names of everyone you're with (Alexia first).
- "rc end" (id): break up with a partner. Status "ok", "not dating",
  "lives together" (move out first) or "alexia" (her break-up is her
  own story, in Alexia Revenge Nights).
Hear about things with a passage tagged [rc_event]: $rc_ev ("type":
steady, breakup, moved in, moved out, signed, baby, feel; "id"; "day").
From JavaScript: GE.RC.status(id), GE.RC.partners(), GE.RC.end(id),
GE.RC.on("breakup", fn) / off, GE.RC.events().

The older parts keep their names from Phone System Expanded and can be
called as before: "pse dt ..." (dating), "pse st ..." (going steady),
"pse feel ..." (how you feel), "pse lc/lcp/lcl ..." (the contract),
"pse bf ..." (the baby factory), "pse alx ..." (dating Alexia), and the
variables $pse_steady, $pse_dt_*, $pse_lc_*, $pse_feel, $alxrev_gf*,
$alxrev_lc*, $alxrev_chas. This mod owns them now.

This mod texts the player only through Phone System Expanded's public
API ("pse text", "pse later", "pse is contact"), through its own guarded
wrappers ("rc text", "rc later", "rc is contact", "rc usable").

CHANGELOG
0.74.65
- First version: dating, going steady, how you feel about someone,
  moving in, rent, the Lover's Contract, the baby factory, and dating
  Alexia, split out of Phone System Expanded (where they were since
  0.72.70, from Crimes & Karma and Alexia Revenge Nights). Version
  numbers match Phone System Expanded and Crimes & Karma.
- New: the API above (status, partners, end) and its events.
- Works without Phone System Expanded: texts become notifications.

0.74.66
- New: the relationship score. Everyone you date has a score from 0
  to 100 (it starts at their trust x 10, and trust now follows it). It
  shows in the Partner app with its name:
    96-100 Unshakable, 81-95 Pretty solid, 61-80 Normal but good,
    41-60 Needs work, 21-40 Shaky ground, 0-20 A hope and a dream.
  At 80 or more it slowly climbs on its own while you see each other,
  and good things count for more. At 20 or less it slowly sinks, and
  bad things count for more. At 0 they leave you.
- Little things: breakfast and movie nights are little things now. Do
  enough of them and they decide you're an attentive lover, and the
  little things count for more. (More little things, kind and catty,
  are coming.)
- Sex: great sex with a partner (they were satisfied) raises it; bland
  sex lowers it, and the lower the score, the likelier a so-so night
  feels bland.
- Arguments: a big hit queues an argument by text, and the fight at
  home now has them bring things up. What they bring up depends on the
  score: nothing when things are solid, a past issue or two in the
  middle, and at the bottom everything, including your crimes and faux
  pas from Crimes & Karma, new and old (settled ones stay settled).
  At 60 or less, after an argument, half the time they ask if this is
  still right. 41-60: your answer goes. 21-40: "no" takes a Charm
  check. 0-20: a harder one.
- Traits: a bitch is harder to please (every band sits lower for her,
  gains count less, losses more); kind is the opposite. Bitchy partners
  bring up more; shy ones bring up less.
- For modders: "rc status" has score and band; [rc_event] has a "score"
  event (d, score, kind). "rc rs add" ($rc_rs_id, $rc_rs_d, $rc_rs_k,
  $rc_rs_why) changes the score.

0.74.67
- Living together for real. On moving day you pick: unpack into their
  room (they're happy) or take the spare room (they're not). After that
  it follows the score: at 40 or less, or in the cold war, they move you
  to the spare room; once things are better, they ask you back. Separate
  rooms cost a little every day, and there's no waking up together. You
  can also move out of the room, or ask back in, from their card.
- Little things. Most mornings at home, they might do something for
  you: breakfast (follow the smell to the kitchen), coffee made just
  right, a note on the nightstand when they left early, a packed lunch,
  your outfit laid out, a warm shower waiting, sticky notes on the
  mirror, flowers, and more. It shows as a highlighted button that leads
  you to it (the bathroom ones are in the bathroom). In the evening:
  a bath, candles, a back rub. How you take it matters.
- When things are bad, the little things turn catty: your labeled
  leftovers gone, one sip of milk left in the carton, every blanket,
  your alarm moved an hour early, the Wi-Fi password changed, and more.
  Get even, let it go, or call them on it.
- "Slip out of bed before they wake": breakfast in bed, coffee, a note
  on the nightstand on your way out, their outfit, their lunch, flowers,
  their chores. While it's tit for tat (or 40 or less), catty ones too.
  If they got up first, you notice their side of the bed is already
  empty, and you can't.
- While they sleep (sharing a room): a pill from your pills, your
  nanomachines, a Halo VR disc, or their trigger word. If their
  contract says yes, it's play. If not, they might wake up: a breaking
  of trust, and it goes on your Slate. Without Non-con, only what the
  contract allows.
- And the other way: an angry partner (40 or less, or the cold war),
  with Non-con on, can do it to you in your sleep, or use your trigger
  word. Never a pill your contract rules out.

0.74.68
- Signs of trust: about once every 10 days, a signed partner asks to
  try a contract row they wanted and you didn't check (or one you said
  no to). Trying it +6, going all the way +4 more, and admitting you
  liked it +4 more (it then goes on your side of the contract).
- Fidelity tests: if they have reason to doubt you, they get a friend
  (usually their best friend) to come on to you. Stay platonic +15,
  talk about your partner all night +22, walk out +12, flirt back -20.
  Going home with the friend is cheating (-30, and on your record).
  Your partner hears about it either way.
- Partners now have a few friends, each with a friendship score with
  your partner. The highest is their best friend.
- Heroic and dastardly acts on dates (a mugging, someone choking, a
  lost kid, a dropped tray, someone asking for change): heroic +20 and
  the accolade "Hero", dastardly -20 and the faux pas "Villain".
- Rumors: heroes and villains from anywhere, and known crimes on your
  Slate, can reach your partners (+12, -12, -6 or -3 for small ones).
- Fix: sleeping acts now check the contract's Pill taking row (not the
  old Dosing row) and who it's meant for.

0.74.69
- The Gateway: each partner's friends have an opinion of you, built
  from your Crimes & Karma record. Friends you're close to (friendship
  10+) weigh your accolades on their own; everyone else nets them
  against the bad stuff, which counts double. What they've seen of you
  on nights out counts too.
- Every week the friends talk to your partner: up to +6 or -6, and
  your partner may tell you what their best friend said.
- New night option every 5 days: go out with your partner and their
  friends. See where each friend stands, then spend the night on one
  of them (better with Charm 3+) or stick by your partner (+3).
- A friend who's more into you than they are loyal to your partner
  may text you behind your partner's back. Shut it down, tell your
  partner (+5), or go over. Going over is cheating: your partner finds
  out when the friend comes clean (-20, and your friendship with them
  -10) or through gossip (-30). If you're open (both checked Open),
  it's -5 and not a crime. Shutting it down but not telling can still
  get out (-5).

0.74.70
- Traits. Partners now get a few likes of their own, rolled once
  (likelier when one of their game traits fits): bi, bitchy, cosplay,
  dancer, gaming, movies, music, dance, oral, pegging, caging,
  photography, stripper, whore, workaholic, xfans, intelligent.
  Religious partners turn out to be either prude or kinky.
- Every few days a partner may text you about one: going out (bimbo),
  clubbing (music, dance), game or movie nights (nerdy partners pick
  nerd movies), a deep question (intelligent: Intellect 3+ to keep up),
  a costume (cosplay), pictures and maybe an XFans together
  (photography), running or starring in their XFans, a friend staying
  over (bi), a ballet job (dancer), a club job (stripper), working
  when money's tight (whore), asking for pegging, caging or oral (when
  the contract allows it), or asking you to cover rent while they keep
  house (feminine). Say yes and it's on your night options.
- Workaholic: sometimes stuck at work (-1), but the next good thing
  you do together counts double.
- Shy: half as likely to pick a fight by text, more willing on the
  contract. Bold: pushes harder on the contract. Rich: leans dominant
  while the score is under 50. Kinky religious: more willing on kinky
  rows. Pegging and caging fans are more willing on those rows, and
  their trust asks go there first. Feminine: more kind little things.

0.74.71
- Love gifts at the clothing store ("💝 Love gifts"): bubble bath,
  scented candles, rose petals, massage oil, roses, chocolates, wine,
  a love card, a teddy bear, silk sleepwear, perfume or cologne.
  (A gift store of its own is planned.)
- Some little things need them now: roses in a vase in the morning
  (roses), chocolates on their pillow (chocolates). In the evening,
  living together: a bubble bath by candlelight (bubble bath and
  candles, +4), rose petals on the bed (+3, +4 with candles), a
  massage (oil, +3), wine by candlelight (wine and candles, +3).
- Or just give one, at home in the evening or on a date: roses +3,
  chocolates +2, wine +2, card +1, teddy +2, sleepwear +3, perfume +4.
  The same kind twice in 3 days counts half. Gifts count as little
  things, so they build toward "attentive lover".

0.74.72
- Dating Alexia (as a guy, at your stepdad's or after she's moved in
  with you): walking in on her in the shower skips the pay-to-look
  game. The first time she drops the towel for you, lets you touch,
  and offers to take care of you, free. After that it's shorter.
- Relationship sex with the Sea Breeze night clips: when you shower,
  she might come in as you get in (shower, then finish there or carry
  her to bed for more), or be waiting on your bed when you get out.
  20% a shower, 45% when her lust is high. Bare or not, and finishing
  inside, follow your contract like the bed scenes.
- Lust (partners and Alexia, 0-100): drifts all day and climbs at
  night. Climaxing with you cools it, unless they're under an arousal
  effect (horny, bimbo or breeder pills, Alexia on Purple). High lust
  makes them more willing on the contract (to a point), and at 85+
  they may text you to come over even when things are bad. Afterwards
  their real feelings come back: at 40 or less, "this doesn't change
  anything".

0.74.73
- Lust for every contact: anyone whose number you got (at the bar,
  club or mall) or who's a fuckbuddy has a passive lust stat, like
  passive crimes. It moves every day, runs higher at night, starts
  higher for sluts, bimbos, chads and the like (lower for religious,
  shy or nerdy), and cools when they climax with you.
- Lustful choices: when you ask someone over (or to the bar, or to
  theirs), high lust adds to their willingness, so they can say yes
  when they otherwise wouldn't. At 85+ in the evening they may text
  you to come over. The morning after, their real feelings come back:
  if they wouldn't have said yes sober, "that's not like me".

0.74.74
- Rose & Ribbon: a new gift boutique at the mall (open until evening).
  Every love gift (roses, chocolates, bubble bath, scented candles,
  petals, massage oil, wine...) is sold here now; the clothing store
  no longer sells them.
- The perfume girl: if your record has something against women
  (cheating, a creep/perv/harassment faux pas or rumor, a Slate crime
  on a woman), a sales attendant may come over. Charm helps you walk
  away twice. If you don't, she "tests" a candy perfume on you.
- Candy Perfume compulsion (respects the C&K compulsions switch):
  give in and buy the lace set at Rose & Ribbon and it deepens
  (Pretty Little Secret); wear it at home and it becomes Candy Sissy,
  with masculinity loss along the way.

0.74.75 (ARN 0.27.75)
- New Lover's Contract row for Alexia: Body Swap. She takes a clone pill
  of you, you take one of her, and she shows you what that night was like
  from the other side. Needs Alexia Revenge Nights 0.27.75 (the scene)
  and the Alexia Anders mod (her body); you're a guy when it starts.
  Its fine print: "Pregnancy: she brings the hypo" (the only way the
  needle comes out), "Stay swapped for the week" (otherwise the pills
  last a day), "At the Sea Breeze", and "The chair and her questions".
  The harsher parts (the chair, Compliant in your pill) only happen when
  the matching rows (Harsh femdom or Cuckolding, Pill taking) are agreed
  too. Otherwise it's the loving version. At most every 5 days.

0.74.76
- Fix (player report): a mall date with Alexia always ended with her
  buying you dresses when "Feminization / dress-up" was agreed, even
  when the row was set "On her" with you on top. The row's direction
  now counts: on you, she dresses you; on her, you pick everything
  and she tries it on for you; both ways, whoever is on top picks
  (switch goes either way). Her nanomachines only push "bimbo" on you
  when dress-up is on you.

0.74.77 (ARN 0.27.77)
- Version bump to match Alexia Revenge Nights 0.27.77 (Body Swap now
  shows in the game's own scenes). No changes in this mod.

0.74.78 (ARN 0.27.78)
- Version bump to match the scene-layout fix in Alexia Revenge Nights
  and Crimes & Karma. No changes in this mod.

0.74.80 (ARN 0.27.80)
- Version bump to match Alexia Revenge Nights 0.27.80 (Coach Dana
  pushes back). No changes in this mod.

0.74.80 (ARN 0.27.80)
- Version bump to match Alexia Revenge Nights 0.27.80 (Nyx's back room
  picture). No changes in this mod.

0.74.81 (ARN 0.27.81)
- Version bump to match Alexia Revenge Nights 0.27.81 (Halo VR traps:
  ways into the hypno discs that you don't pick yourself). No changes in
  this mod.

0.74.82 (ARN 0.27.82)
- Fix (player report): a contract night with Alexia could show a pink
  error ('...of the string "breedf", not "k"') at the top of the screen.
  The check that makes her keener on the baby rows while you're trying
  read the wrong thing after its first comparison. It reads each row
  properly now.
- Clearer terms (player feedback): "Who it's done to" with "On me / On
  her" made no sense for the Seeing other people and Cuckolding rows.
  Seeing other people now just says it goes both ways (it always did).
  Cuckolding asks "Who sees someone else" with "She sees others, you
  watch", "Either of us", and "You see others, she watches" (the
  partner's name for other partners). The sign page shows "Both of us"
  for Seeing other people instead of a dropdown.

0.74.83 (ARN 0.27.83)
- Version bump to match Crimes & Karma 0.74.83 (tech sentences at the
  Trial) and Alexia Revenge Nights 0.27.83 (nanomachine fertility and
  overproduction). No changes in this mod.

0.74.84 (ARN 0.27.84)
- Version bump to match Alexia Revenge Nights 0.27.84 (nanomachine Brain
  programs on other people, and a strong 2-dose option). No changes in
  this mod.

0.74.85 (ARN 0.27.85)
- Version bump to match Alexia Revenge Nights 0.27.85 (grounding no
  longer blocks your stepdad's maid pill). No changes in this mod.

0.74.86 (ARN 0.27.86)
- Version bump to match Alexia Revenge Nights 0.27.86 (Alexia gets past
  your dodging). No changes in this mod.

0.74.87
- Old Flame: exes can forgive you. Everyone you break up with (or who
  breaks up with you) is remembered. After enough time (longer if it
  ended badly or you cheated on them, shorter if they ended it), or
  sooner if their lust is running high, an ex may text you for a
  meet-up. It's more likely while you're seeing someone. You can:
  - say come over now, or tonight (call them over from your night
    options),
  - ask "why now?" (if they only just got there, they get cold feet;
    otherwise: no questions, no strings, yes or no),
  - say you're not interested (they answer in their own voice),
  - say you're with someone (they respect it, or, if you cheated on
    them or have a cheating record, "oh NOW you're loyal?").
  If the night goes well and nothing goes wrong with them that day,
  they may forgive you outright (old faux pas against you forgiven,
  friendship and attraction back up), and next time comes sooner.
  A lust-driven meet-up still gets its "real feelings" the morning after.

0.74.88 (ARN 0.27.88)
- Version bump to match Alexia Revenge Nights 0.27.88 (Ollie traps
  players who got discs or nanomachines another way). No changes in this
  mod.

0.74.89 (ARN 0.27.89)
- Rent raised. Living on your own costs real money now, not stepdad
  money: your half of the rent is $250 a week (was $75) and your half of
  the deposit is $500 (was $150). Options: $RC_RENT, $RC_DEPOSIT.
- Partner jobs. Every partner has a job, picked from their traits and
  sex (barista, waitress, line cook, retail, daycare, grad student,
  trainer, ballet, night nurse, sales, photographer, lawyer/finance,
  nonprofit, cam model, stripper, escort, delivery, mechanic,
  construction, bartender/bouncer, IT, musician, club promoter, male
  stripper, gigolo). The stripper/escort/ballet trait events now set the
  job. Weekly pay runs from about $240 (grad student) to $2,700 (escort,
  gigolo). Ask them about it from their phone card: "Ask how work's
  going".
- A partner living at your place pays their half ($RC_RENT) on payday.
  If they're short they send what they can and ask: let it slide (+score),
  pay me back next week, or pay up (-score).
- Money left over after rent and their own living costs ($RC_LIVING,
  $200) can come home as a gift: takeout, flowers, wine or bath things
  for tonight (go in your gift stash), jewelry, or cash.
- Night jobs leave a "works tonight" note in the morning. 4% a week they
  get laid off; between jobs they find a new one about half the time each
  week. $RC_JOB_ON false turns jobs and partner rent off.

0.74.90 (ARN 0.27.90)
- Rent in trade. A bimbo girlfriend (the trait, or a Bimbo pill/disc
  effect), when you're a guy, offers a blowjob whenever rent comes up:
  at your place on her payday instead of paying (or on a short week), at
  her place instead of your half. Take it and the rent's covered; she
  collects that evening ("Collect the rent" in the evening options).
- Once she's offered, you can bring it up yourself from her phone card
  once a week ("Pay this week's rent in trade"). If she loves blowjobs
  (an oral like, an oral/cum trait, Cum-Cure, or the Halo VR Oral disc)
  you can ask every day, and each extra day takes a day's rent off.
- The Halo VR Oral disc used on a sleeping partner now leaves an "oral"
  effect for 4 days (before, just a generic "off" effect).
- $RC_RBJ_ON false turns this off.

0.74.91 (ARN 0.27.91)
- Breeder nesting. A live-in partner on the Breeder effect nests every
  morning (cleaning, baking, baby-name tabs) and is waiting for you at
  night: "🍼 <name>'s been waiting for you all day". With the Breeding
  row it's a happy try; without it they ask anyway and you choose. Uses
  the base game's own sex scene for real NPCs, generic clips otherwise.
  $RC_NEST_ON.

0.74.92 (ARN 0.27.92)
- Wake-up calls. A live-in partner who's Horny (Cum-Cure), a slut/bimbo/
  oral lover, or high on lust sometimes wakes you up under the covers
  (bedroom, morning). Letting them finish can make them late for work;
  two lates before payday docks their pay 20%. $RC_WAKE_ON.

0.74.93 (ARN 0.27.93)
- Work comes home. Live-in partners with club or sex-work jobs sometimes
  bring it home: pick a stripper up from the club and watch their last
  set (VIP dance), an escort's client at your place (you watch from the
  closet, only with the Cuckolding row; otherwise they ask to work from
  home), or a cam model's stream with you as the surprise guest. Tips
  go on their next payday. $RC_WCH_ON.

0.74.94 (ARN 0.27.94)
- Compliant partners keep house. While a live-in partner is Compliant they
  do all the chores every morning, and at night you can have them put on
  the maid outfit (base-game Ready-Maid clips). When it wears off, if you
  leaned on it 2+ nights without the Dosing row, they may work it out:
  big trust hit and it goes on your Slate. With the Dosing row they
  liked it. $RC_CMP_ON.

0.74.95 (ARN 0.27.95)
- Bimbo shopping. On payday a bimbo partner often blows half of what's
  left at the mall (fewer gifts), and puts on a fashion show that night.
  If you're a guy she sometimes buys you a lace set too (more often while
  the candy perfume compulsion is on). $RC_SHOP_ON.

0.74.96 (ARN 0.27.96)
- Lonely nights. When a live-in partner works nights or is a workaholic
  ("working late again"), a contact with some lust for you may text that
  evening: "heard you're home alone tonight 👀". Invite them over (that's
  cheating) or say you're with someone (+1 with your partner).
  $RC_LONE_ON.

0.74.97 (ARN 0.27.97)
- The toy drawer. A live-in partner who likes pegging or caging, or is
  the kinky kind, keeps a nightstand drawer you can open in the evening.
  Pick the strap-on, the cage or the rope: with that contract row it's
  a yes; without it they're embarrassed but may write it into the
  contract on the spot. Then the night (pegging/caging/bondage clips).
  $RC_DRAWER_ON.

0.74.98 (ARN 0.27.98)
- Sundays. A religious live-in partner asks you to church every Sunday
  morning (bedroom). Going is +2, brunch, and a C&K "churchgoer"
  accolade; skipping two Sundays running is -1. And on Sundays they
  won't sleep with you unless your score is 81+. $RC_SUNDAY_ON.

0.74.99 (ARN 0.27.99)
- House rules. Once you live together you can sit down (evening) and
  write the house rules: chores (split / you / them), overnight guests
  (ask first / never / fine), phones (private / open) and weekly date
  night. They're kept: do your chores from the bedroom in the morning
  (a Compliant partner's days count), lazy weeks add Strain and a C&K
  "lazy roommate" faux pas, guests against the rules can get noticed,
  and open phones mean they may read your texts.

0.74.100 (ARN 0.27.100)
- Joint account. Open one from a live-in partner's phone card (score
  61+). Their pay goes in on payday, rent at their place comes out
  automatically, and you can put in or take out $100 at a time. Take
  out a lot more than you put in and they notice; a bimbo or rich
  partner spends some of it most weeks. Closing it splits the balance.
  $RC_JA_ON.

0.74.101 (ARN 0.27.101)
- Anniversaries and milestones. Monthly anniversaries (a text, then two
  nights for a beach/lighthouse/villa night; forget it and it costs
  you; a year is worth more), saying "I love you" at 81+ (or them
  saying it first at 85+, and how you answer matters), and meeting
  their parents at 45+ days and 70+ (Charm decides; C&K accolade if
  they approve). $RC_MS_ON.

0.74.102 (ARN 0.27.102)
- A bigger place. Living together 30+ days, score 70+ and a partner who
  earns $700+ a week (or is rich): look at a condo over the bay (rent
  x1.6) or a penthouse/villa (x2.5) together. You pay the deposit
  difference (a rich partner covers it). The new place has a guest room
  where their friends stay over, which makes the friends like you more.

0.74.103 (ARN 0.27.103)
- Your partner's pregnancy. A girlfriend can now get pregnant by you
  (after sex, more likely with the Breeding row or the Breeder effect,
  rare by accident; needs the game's pregnancy setting). The news, the
  scan, the first kick, the nursery and the birth, as scenes when you
  live together (base-game pregnancy pictures and ultrasound clips) or
  as texts. The baby goes to the city nursery and the contract's
  Children goes back to no. $RC_PREG_ON, $RC_PREG_FAST.

0.74.104 (ARN 0.27.104)
- Jealousy texts. When a new rumor about you (C&K) gets around, a partner
  whose friends heard it may text you upset. Deny it (Charm/Intellect
  decides if they believe you), own it (smaller hit, no fight), or shrug
  it off. Ignore the text and it becomes a fight the next day.
  $RC_JEALOUS_ON.

0.74.105 (ARN 0.27.105)
- Alexia is on the relationship score now. Her 0-100 score leads and her
  trust follows it (same pace as before for her story), with the same
  daily drift and bands as other partners, and hero/villain rumors move
  her too. rc status reports her real score.

0.74.106 (ARN 0.27.106)
- Marriage: propose with a ring (score 90+, 90+ days together), wedding a week later at the beach (lighthouse vows, Lagoon Villas night). Works for partners and Alexia. Married: +10 score, joint account opens, score slowly climbs while 40-80. Divorce splits your cash.

0.74.107 (ARN 0.27.107)
- Household in your phone: Pelican Trust now lists your half of the rent (or what your partner owes you), their last paycheck and next payday, the joint account, rent credit and your deposit. SummerCal shows payday, the weekly chore check and your wedding day. New 🏠 Home app: the place, the bed, rent and money, the house rules and this week's chores.

0.74.108 (ARN 0.27.108)
- What people say about the two of you: new Crimes & Karma rumors "Kept Man"/"Kept Woman" (they paid your half of the rent 3 weeks running) and "Dating a Pro" (your partner does sex work and people know you're together). Both move their friends' opinion of you (Gateway). $RC_RUM_ON.

0.74.109 (ARN 0.27.109)
- Version bump to match Phone System Expanded (Alexia scam payback).

0.74.110 (ARN 0.27.110)
- Custom-U capsules from Phone System Expanded can go in your partner's water glass while they sleep (bimbo, compliant, breeder or horny, for as long as the capsule lasts). Relationship actions on a partner's card now sit together under 💞 Us.

0.74.111 (ARN 0.27.111)
- Version bump to match Phone System Expanded (call-over fix).

0.74.112 (ARN 0.27.112)
- Version bump to match Phone System Expanded (load-order fixes).

0.74.113 (ARN 0.27.113)
- ARN: Alexia's shoplifting call. When she's broke (no allowance given this week, or a joint account with her under $250), there's a daily chance (10%, half when she's happy, once a week at most, never on Purple) that she calls you from the Paradise Mall security office. Go, and it's the game's own shoplifting scene (pay, watch, offer yourself...). Leaving her to the guard still brings her Kleptomaniac pill the next evening. You can also hang up on her ("deal with it"): friendship -3, respect -1, and she comes with the pill anyway. If the pill had worn off, she can dose you again. After the pill, 60% she sends you to the mall the next morning to steal her a dress (Non-con off: you can say no). Options: Stealing section.

0.74.114 (ARN 0.27.114)
- PSE XTunes: new ⚙ Player settings in the music app (also in phone Settings, XTunes part): "Keep playing through silent scenes" (on: a scene that stops all sound leaves your song playing; off, the old way, it stops like ⏹) and "Only XTunes music packs". Custom Cumpilations are now the album of every song in them, whatever the songs' own album tags say, unless the pack was made with "Keep their real albums" (XTunes Pack Maker's new toggle; "keep albums: true" in album.txt, or "keepalbum" in [pse_music]). Older packs without that line now show the cumpilation as the album.

0.74.115 (ARN 0.27.115)
- PSE: trace any unknown number. Calls from an unknown number now leave a "📞 Incoming call" line in Messages (in an "Unknown number" thread), so calls and texts can both be traced. Breach has a new "📇 Trace a number" screen listing every unknown number on your phone (💬 texts, 📞 calls), with a 🔎 trace on each (once a day per number, 10 s job, any Breach level). The "🔎 Trace this number" reply in the thread still works too. The casino lender's calls trace back to the Broken Drum Casino's debt collector (renames the number; no new contact). Scenes can add "real" to a $pse_callreg entry to say who a caller really is.

0.74.116 (ARN 0.27.116)
- Version bump to match Phone System Expanded (load-order fix with CW Bar Tabs & Gloryholes).

0.74.117 (ARN 0.27.117)
- Version bump to match Crimes & Karma (new theft sentences: Payment Piggy and Debt Slave).

0.74.118 (ARN 0.27.118)
- Version bump to match Crimes & Karma (hypnotic clothing suggestions).

0.74.119 (ARN 0.27.119)
- Version bump to match Alexia Revenge Nights (Coach Dana fixes).

0.74.120 (ARN 0.27.120)
- Version bump to match Crimes & Karma (small-size faux pas fix).

0.74.121 (ARN 0.27.121)
- Version bump to match Alexia Revenge Nights (small-size names fix).

0.74.122 (ARN 0.27.122)
- Alternate Living Spaces fix (player report): with that mod installed, moving in with your partner sent you back to your stepdad's house at night with "you moved out??". ALS moves you home every morning and night and didn't know about your partner's place. Now, while you live at their place, ALS's "home" is their place; ALS hotels and apartments still work and no longer count as moving out.
- If another mod moves you out of their place, their Partner card offers "That wasn't me: move back in" for 7 days (home, key and the lost trust come back). Saves already hit by the ALS clash in the last 14 days get the same button.

0.74.123 (ARN 0.27.123)
- Version bump to match Crimes & Karma (accolade flavor text).

0.74.124 (ARN 0.27.124)
- Version bump to match Alexia Revenge Nights (mall collar loop fix).

0.74.125 (ARN 0.27.125)
- Version bump to match Phone System Expanded (Shiftwell counter-hack fix).

0.74.126
- While they sleep: a pill or capsule earns Chemistry XP, the Halo or their word earns Hypnotist XP (with Alexia Revenge Nights).

0.74.127
- Version bump to match Alexia Revenge Nights (blended tech).

0.74.128
- Lover's Contract: a row for each blended tech you own (Alexia Revenge Nights 0.27.128), for Alexia and for partners. Their nights are in Alexia Revenge Nights: consensual, no Slate, either direction by the terms.

0.74.129
- Version bump with the other three mods.

0.74.130
- Version bump with the other three mods.

0.74.131
- Version bump with the other three mods.

0.74.132
- Version bump with the other three mods.

0.74.133
- Version bump with the other three mods.

0.74.134
- Fix (player report: Back from a night-screen menu dropped you straight into Alexia's night): the game runs its slot checks again whenever you come back to the night screen, so her "spend the night" pull (and her come-to-my-room night) rolled again every time. Each now rolls once a night.

0.74.135
0.74.135: Version bump with ARN 0.27.135 (X-Press delivery fix).

0.74.136
0.74.136: Version bump with ARN 0.27.136.

0.74.137
0.74.137: Version bump with PSE 0.74.137.

0.74.138
0.74.138: Version bump with C&K 0.74.138.

0.74.139
0.74.139: Fix (player report, with Breedilibrium): on a night with Alexia while she's on Purple and you're a girl ("Take her to bed"), she now finishes inside you and it counts as a real creampie (through the game's own creampie, like her breeding nights), so Breedilibrium, pregnancy and the rest see it.

0.74.140
0.74.140: Fix (player report: Alexia asked to be in a relationship on day 10 with no affection): her asking was based on the average of attraction and friendship, so friendship alone could get there. Now she only brings it up herself (Karma Night talk, the truce, after sex in her room, the face-mask night) with attraction 5+, and only says yes when you ask with attraction 4+.

0.74.141
0.74.141: Version bump with ARN 0.27.141.

0.74.142
0.74.142: Version bump with ARN 0.27.142.

0.74.143
0.74.143: New contract row Size queen's bull (guys): on a contract night they book a bigger man through KeyKeeper's bull rentals, line you up beside him, and you watch. Size queens want it more. Counts toward Small Penis Humiliation in ARN.

0.74.144
0.74.144: An angry partner's sleep attack can use what you bragged about (Alexia Revenge Nights).

0.74.145
0.27.145 / 0.74.145: version bump with ARN.

0.74.146
0.74.146: version bump with ARN.

0.74.147
0.74.147: version bump with PSE.

0.74.148
0.74.148: Alexia (player feedback). 1) Her pill guessing game (Pill row, you picking hers) said to give her one from your inventory, with no way to. Now you pick it right there, and the bedtime "Give Alexia one of your pills" takes Purple and Blue too. Bimbo, Compliant, Breeder, Show-Off, Resistance or X-Tend start her pill arc; Purple uses the game's own; Blue is new: she's a guy, Alex, for 3 days (body from the Alexia Anders mod's male stats, face from the game's Purple art, shown in vanilla scenes too, with his own bed scene). Nyx sells Purple and Blue for her (or a pill mod's Purple/Blue in your inventory counts). 2) Pet names: who's in charge with Alexia now reads your dominance, hers and who's on top in your terms (it was only your dominance, so most players got her names), and the name lists follow both your genders (a dominant man gets sir/daddy/master, a dominant woman mistress/ma'am/goddess; good boy or good girl the other way). 3) Dates: you can ask Alexia out now (phone, "Ask Alexia on a date"): her mall date, movie night, drinks at the bar or a sunset on the beach. Before, only she could ask, at random.

0.74.149
0.74.149: Alexia as your cuckquean (player suggestion). With the Cuckolding row agreed so you're the one seeing other people and she watches, and her living with you, sex with someone else at your place now notices her: a line about Alexia in the house, and (like X-Fans asking to film) "Ask if Alexia can watch (Charm Check)", once per encounter. Yes: she comes in and watches, with her own clip. No: she listens through the wall. The next morning she texts you about it. Turn off with $RC_CQ_ON.

0.74.150
0.74.150: every way a contract row can be picked now plays. "Both" rows follow who's on top (you top = it happens to her, she tops = to you, switch = coin flip) for Alexia and partners, instead of always landing on you. Reversed nights added for VR and nanomachines (partners) and VR (Alexia), and dosing has an on-you version. New Clone Play night with Alexia: she takes a clone pill and becomes another girl you know for a day, with that girl's portrait and name shown everywhere Alexia's would be. On you it's an index-card roleplay. While Alexia is on Blue her portrait stays male for the whole 3 days.

0.74.151
0.74.151: Clone play (the old Role play row) now works the way it was meant to: Alexia takes a clone pill of the male you and you take one of her (Alexia Anders player mod). It runs the clone-pill night from Alexia Revenge Nights, so her pictures show your face for as long as the pill lasts. Female PC, no Alexia Anders mod, or a clone night in the last 5 days: she writes you characters on index cards instead.

0.74.152
0.74.152: Clone play for partners. New partner contract row "Clone play": your partner takes a clone pill and becomes the male you. With a guy, you stay a girl (or he hands you a Basic if you're a guy). With a girl, you take a clone pill of her: a real New-U body if one with her id is installed, otherwise a Basic plus her face on your portrait. Their portrait (and yours) shows the new face until the pills wear off the next day.

0.74.153
0.74.153: version bump with ARN.

0.74.154
0.74.154: Clone play finds your male face the way the game does when a pill wears off ($character's "real id" when your real gender is male), instead of guessing from saved outfits.

0.74.155
0.74.155: version bump with ARN.

0.74.156
0.74.156: Clone Wars support. With Clone Wars installed, a partner on a Clone play pill is really changed for the night, not just their picture: R&C checks out a copy of their NPC record through Clone Wars (your male face, male, your size), held in the room where it happens, and checks it back in when the pills wear off. Anything that happened while they were changed (relationship and new events) is kept. Without Clone Wars, the picture swap still works as before. Turn off with $RC_CW_ON. R&C now loads after Clone Wars.

0.74.157
0.74.157: Blue Alexia (Alex) in bed: as a girl you can now "Get into bed with him" and play it out in the game's own bedroom sex scene (cum meter, positions, climax and creampies count). As a guy, more of your inner thoughts. Quick version still there.

0.74.158
0.74.158: partner Clone play night gets pictures: the clone pill (Clone Wars' SWP pills if installed, else New-U), your partner, and your partner as the male you side by side; your own transform clip when you become her; more of your thoughts in both versions.

0.74.159
0.74.159: Alexia's index-card night (Clone play without the clone pills) is now a real scene: one of four characters she plays (with her own clip or picture), your card on screen, and choices to stay in character or break first.

0.74.160
0.74.160: Alexia as cuckquean: her reaction pictures while she watches, your inner thoughts, an annoyed Alexia when the answer is no. Watching raises her lust by 20 and her relationship score by 2; listening through the wall raises lust by 10. A very worked-up Alexia is likelier to come looking for you later.

0.74.161
0.74.161: bar and beach dates with Alexia: one choice mid-date, each with its own picture and small effect (bar: dance, order her usual, kiss her at the bar; beach: volleyball, sunset, skinny dipping), plus your inner thoughts. As a guy you can end the date with a room at the Sea Breeze, which plays out in the game's own sex scene with her (cum meter and sex options).

0.74.162
0.74.162: Lover's Contract rows for the two new blended techs, Deep Cache and Halo Playlist (Alexia Revenge Nights 0.27.162).

0.74.163
0.74.163: version bump with ARN.

0.74.164
0.74.164 (player feedback): every Lover's Contract row, box and "who's on top" pick now gets a reaction, both ways, in every pairing. Seeing other people: sleeping with someone else no longer counts as cheating on a partner you're open with (it used to); "Tell everything" means they ask you the next day by text (tell everything, keep it short, or in person tonight), or you tell them first (phone action, or "Tell <name> about <who>" at night, a scene); "Don't ask, don't tell" means nobody asks; breaking "Not at home" or "Nobody we both know" is a broken term, not cheating. Open partners now have their own nights out and tell you about them; Alexia's "I'll tell you everything" really happens the next morning. Harsh femdom with partners is a full scene both ways (name-calling, service and chores, worship, never in public, aftercare, with chores clips), and Alexia kneeling for you uses it too. Femdom mornings (living together, or Alexia at home): footrest, kneeling while they dress, coffee service, foot worship, either way round. Bondage with partners is a full scene both ways (ribbons, cuffs, rope, blindfold, choices), and being left alone tied (or leaving them tied) is its own scene for partners and Alexia, unless "Never left alone tied". Small penis teasing done BY you: rate, measure, compare, "cute"; "not in this body" when there's nothing to tease; teasing by text both ways. Every other box gets a line after the night (pegging sizes when you wear it, cage/belt by body, edging, pill tell/surprise, VR, nanomachines, dress-up home/out, cuckolding picks, breeding "not in these bodies", praise, spanking, exhibitionism, filming, sex work), plus a line for every on-top pick (switch, you steering from the bottom, and so on). Sweet nights note rows your body can't do right now. Switches: $RC_OT_ON, $RC_FDM_ON, $RC_FDM_CHANCE (18).

0.74.165
0.74.165 (player feedback, batch 2): more Lover's Contract rows are now full scenes, both ways, in every pairing. Exhibitionism: beach, park, rooftop or parking garage, with outdoor clips, and getting seen hits your reputation when it was done to you. Filming: clips are kept (faces or not, posted to X-Fans or not); posting with faces hurts your reputation, and either side can later ask to delete a video (phone action, or they text you). Partner cuckolding: tell, watch, the room, who picks, girls too. Partner spanking, praise and rough sex (Fitness check) are full scenes. VR and nanomachine rows pick what they do from your boxes. Alexia's exhibition night uses the new scene.

0.74.166
0.74.166 (player feedback, batch 3): the last Lover's Contract rows get full scenes. Pill taking with partners works both ways: they pick yours (tell me first, surprise me, and not on workdays now really skip a workday), or you pick theirs from six pills (from your stash if you have one), and a guy who takes one is a girl for the rest of the night. Breeding is now picked for partner nights: who carries goes by your bodies and the contract's who, with cycle tracking, accidents allowed, already pregnant, and not in these bodies; finishing inside counts in the game's pregnancy (and for a partner who can carry). Bondage scenes (partners, Alexia, left tied) show a bondage clip of whoever is tied when an installed character pack has one. Alexia's cuckolding, filming, VR and nanomachine nights are full scenes now, both ways. A nano mind pick done to you really doses you, once you own the injector.

0.74.167
0.74.167: when Alexia is on Blue (Alex), she now shows male Alexia's own portraits, matched to her mood (angry, pissed, confused, disgusted, happy, sad, sadistic, shocked, smile, surprised, and a baseline for everything else), instead of the Purple full-body picture. Also used for the Blue reveal, the date and Alex in the game's own bedroom scene.

0.74.168
0.74.168: marrying Alexia earns the new achievement "Sister-Wife".

0.74.169
0.74.169: 12 new achievements, all hidden until earned: Mrs. & Mrs. (marry a partner while you're both girls), 'Til Debt Do Us Part (get divorced), Baby Factory (three babies with your partners), Kept (a partner covers your rent four weeks running), Open Book (tell a partner every detail of a hookup in person), Left Hanging (get left tied up and wait it out), Footrest (five femdom mornings at a partner's feet), Delete That (get a partner to delete a video of you), Teacher's Pet (sign a Lover's Contract with every row checked), Blue Monday (take Blue Alex to bed), Gateway Approved (win over a partner's whole friend group), Every Box Ticked (see every contract row play out at least once).

0.74.170
0.74.170 (player feedback): a forbidden contract row is really forbidden now, starting with X-Fans. If your signed Lover's Contract with a partner (or Alexia) doesn't agree on Filming, they won't let you film them during sex (X-Fans' own 'Ask permission to film' says permission denied) and they won't post on X-Fans themselves. If Filming is agreed but Private only (or X-Fans not okay), you can film but not post: uploading a clip of them stops you first. There's a small chance the rule gets broken anyway: they give in to filming (more likely when you're the one in charge and things are good), or they post anyway (more likely when they're in charge or things are rocky), or you post anyway. The next morning comes the fallout: if they broke it, put them over your knee, make them take it down, or let it go; if you broke it, a punishment spanking when they're not the submissive one, or a hurt fight when they are. Each broken rule costs relationship score.

0.74.171
0.74.171: version bump with PSE.

0.74.172
0.74.172: version bump with C&K.

0.74.173
0.74.173: Summer City Rentals. A partner who moved in with you pays half of your rental's actual weekly rent on payday. Living at their place while you still hold a Summer City lease, your half of their rent is halved again (they text you about it). Alexia, as your girlfriend living with you in a rental, chips in half the rent once a week (joint account, or her allowance). $RC_SCR_ON. Who Blue who: a partner whose X-Change went permanent with the pregnancy gets Who Blue who's lines in the pregnancy call and stays a woman for good.

0.74.174
0.74.174: version bump with Alexia Revenge Nights 0.27.174 (no changes in this mod). Alexia's contract uses of you already waited until she was with you.

0.74.175
0.74.175 (player soft lock: "couldn't take the pill"): when you wrongly accuse girlfriend Alexia and she sends you out with her girls, the scene lived in Alexia Revenge Nights; without that mod loaded the game stopped with a (cs:) error. This mod now has its own copy of that night and uses it when ARN isn't there. Also guarded the other link into a third-party scene (spiked-drink save) the same way.

0.74.179
0.74.179: version bump with Phone System Expanded (no changes in this mod). Lover's Contract rows that are done to you now show on X-Change Companion's "Your Chart".

0.74.180
0.74.180: version bump with Phone System Expanded (no changes in this mod).

0.74.181
0.74.181: version bump with the other three mods (its Mod Options are switches only, so nothing to fold).

0.74.182
0.74.182: version bump with the other three mods (no changes in this mod).

0.74.183
0.74.183: version bump with the other three mods (no changes in this mod).

0.74.184
0.74.184: "📤 Export my settings" button in this mod's Mod Options box: saves only its Mod Options choices (and which ones you changed from the defaults) to XCL-Settings_RC_<version>_<your tag>.json, also copied to your clipboard, to send to the author.

0.74.185
0.74.185: version bump only (Alexia Revenge Nights fix for Roommates NPC cards).

0.74.186
0.74.186: Summer City Rentals: a night you stay over at a partner's place, and the morning after, pause the Rentals' home events (landlord, Chad, Manny...) so they don't pull you home. Taking the pill Chad picked for you counts toward C&K's Pill Play Thing title; ending his story as his girl counts toward Sub. If Alexia lives in that rental with you, she noticed, and texts. $RC_CHAD_ON.

0.74.187
0.74.187: when a relationship goes bad, the rules start breaking. Each morning the mod looks at every partner's (and Alexia's) relationship score and how far it fell over the last week; the lower it is, or the faster it's dropping, the likelier they break a rule of your signed Lover's Contract. Small ones first (tell everything, not at home, nobody we both know, never in public, no marks that show, delete on request, house rules like phones open, dinner and chores, a stood-up date, a phone kept face-down), then big ones once things are bad enough (cheating when you're not open, posting on X-Fans when the contract says no, a pill that isn't on the contract, leaving you tied when it says never, ignoring your safeword). You find out that morning: put them over your knee, talk it out, let it go, or, for big ones with partners, end it. Each breach costs relationship score.

0.74.188
Version bump with the other three (Pride in Crimes & Karma; partner sleep attacks can use it through Alexia Revenge Nights).

0.74.189
0.74.189: Small fixes (thanks FD). Trying on the lace set no longer ends in an error box: its "..." button now goes back to your morning bedroom instead of a passage that doesn't exist. A partner's place you live in keeps its bathroom, laundry and computer pictures again (one bracket too many had broken the list). A stray "]" no longer prints when Alexia picks a guy for a Breeding row. One bracket too many also removed from asking someone on a date, making it official, and asking a partner for permission to finish.

0.74.190
A partner who takes your pride in a sleep attack tests you on it over coffee the next morning.

0.74.191
"Ask him to get you pregnant" (and asking Alexia) no longer says "you're already pregnant" before you know it: until you test, the button just says he wants to wait a little / not tonight (thanks FD).

0.74.192
Version bump with Phone System Expanded 0.74.192 (no changes in this mod).

0.74.193
Version bump with Phone System Expanded 0.74.193 (no changes in this mod).

0.74.194
Version bump with Phone System Expanded 0.74.194 (no changes in this mod).

0.74.195
0.74.195: version bump with Alexia Revenge Nights 0.27.195.

0.74.196
0.74.196: version bump with Alexia Revenge Nights 0.27.196.

0.74.197
0.74.197: version bump with Alexia Revenge Nights 0.27.197.

0.74.198
0.74.198 (player idea): She misread the contract. New Mod Options switch (off by default): a partner, or girlfriend Alexia, who leads you can read a row you both signed "creatively" when it's done to you (30% of those scenes, only when they lead by 3+ dominance; both adjustable). As a guy: Femdom becomes sissification, a step further each time (her lace; the Pink Rack dress and makeup, added to your Men's Wear wardrobe; "good girl" and her strap; a girl's name she calls you from then on). Bondage becomes chastity (Alexia Revenge Nights' cage with her key, if you have it). Praise becomes "good girl". Filming, for anyone, becomes a video call with their friends (a Crimes & Karma rumor). Go along with it; argue (Willpower: win and she reads that row normally from then on; lose and she shows you the fine print she slipped in); or safeword (it stops at once, and she leaves it alone for 14 days).

0.74.199
0.74.199: version bump with Alexia Revenge Nights 0.27.199.

0.74.200
0.74.200: with Alexia Revenge Nights 0.27.200 and its Femdom Media pack, after a pegging night (or a femdom night when you both checked pegging too) with a partner or Alexia who's a woman, as a guy: "She isn't finished with you" plays the full "Her wall" or "On a leash" scene, safeword included, then aftercare and bed as usual. Femdom nights and femdom mornings with a partner use the new clips while you're caged.

0.74.201
0.74.201: femdom nights and mornings that show a Femdom Media clip now play it once with a "Replay with sound" button (Alexia Revenge Nights' player).

0.74.202
0.74.202: version bump with Alexia Revenge Nights 0.27.202.

0.74.203
0.74.203: shorter Mod Options. Misread scenes' chance setting moved to the new "Relationships & Contracts ⚙️ Advanced" entry of the Mod Options list; tick "⚙️ Advanced" under the switch to show it there (folded by default). Nothing renamed, no defaults changed.

0.74.204
0.74.204: version bump with Phone System Expanded 0.74.204.

0.74.205
0.74.205: on an evening after you worked any job on the game's job list, a partner may text to ask how it went (the one you live with first; club and police shifts get their own question). Answer warmly = a little thing; "Don't ask" counts against you. Switch: $RC_WJ_ON, chance $RC_WJ_CHANCE (40).

0.74.206
0.74.206: version bump with Crimes & Karma 0.74.206.

0.74.207
0.74.207: version bump with Crimes & Karma 0.74.207.

0.74.208
0.74.208: JoyRide (driver job). Sex with a JoyRide rider in her car scene now counts with your partners like any other hookup (it didn't before: only the game's own sex scenes did). Open partners hear about it by their terms; anyone else, it's cheating on your Slate and they may find out.

0.74.209
0.74.209: version bump with Crimes & Karma 0.74.209.

0.74.210
0.74.210: version bump with Crimes & Karma 0.74.210.

0.74.211
0.74.211: version bump with Alexia Revenge Nights 0.27.211.

0.74.212
0.74.212: version bump with Alexia Revenge Nights 0.27.212.

0.74.213
0.74.213: version bump with Phone System Expanded 0.74.213.

0.74.214
0.74.214 (player feedback): a girl partner on the pill and the Breeding row. When you both check Breeding on your Lover's Contract (score 40+), she texts you the next morning that she's stopped taking it, and she can get pregnant from then on. You can also ask her yourself: 💊 "Ask her to stop the pill" on the phone (needs Breeding or Children: yes on the contract, score 50+). She goes back on it if your score drops under 30, if Breeding and Children both come off the contract, or if you break up (not while she's pregnant). R&C's partner pregnancy now respects the pill too (before, it ignored it), unless she's on the Breeder effect. The Breeding row's description says so.

0.74.215
0.74.215 (player feedback): a girl partner who wants your baby (Breeding checked by both of you, or Children: yes, and she's not on the pill) now acts like it in bed. When you're close she begs you to finish inside instead of saying "pull out", she doesn't ask for a condom (Fertile Ditz; you can still put one on), and finishing inside no longer makes her angry (no -15 attraction/friendship/respect, no halved satisfaction, no "anxious" mood). She has a happy line about it after. The game's own pregnancy roll still sees her as she really is.

0.74.216
0.74.216: version bump with ARN.

0.74.217
0.74.217: version bump with ARN.

0.74.218
0.74.218: version bump with ARN.

0.74.219
0.74.219: version bump with ARN.

0.74.220
0.74.220 (player report): a partner who locks you in a cage really is your keyholder now. When their time is up and they let you off, the cage actually comes off (it used to stay locked, so cage check-ins kept coming). If the cage comes off some other way, or someone else takes the key, their lock stops counting too.

0.74.221
0.74.221: version bump with PSE.

0.74.222
0.74.222: version bump with Alexia Revenge Nights.

0.74.223
Lover's Contract (player feedback): when a partner or Alexia asks about a row you left unchecked, you now get three answers. Yes (it goes on the contract, or for a partner's "try something new" text, you try it that night as before). Not sure (they ask again in about a week). Firm no (they never ask about that row again: not by text, not when you re-sign, not in Alexia's weekly asks or her contract review; it shows as a hand in the You column). A firm no only lifts when you change that row yourself (ask to add it, or check it when you re-sign). Where: the partner contract app's "would love" note (was Okay/No), the partner "try something new" text (was Okay/Not yet), the bedroom moment after you said yes to it (new "No. Not ever."), and Alexia's "you didn't check it" talk (new Not sure and Hard no next to the old stat checks).

0.74.224
0.74.224: a partner's night now checks whether you're caged right then (the "Only while caged" boxes could go by an old answer).

0.74.225
0.74.225: version bump with ARN.

0.74.226
0.74.226: version bump with ARN.

0.74.227
0.74.227: version bump with ARN.

0.74.228
Player feedback. FIX: on a mall date with Alexia, the pharmacy pill now follows your Pill taking row. Who it's done to decides who takes it, who's on top decides who picks (switch or no top: on her = you pick, on you = she picks, both = coin). You pick from the counter yourself when it's your call, she buys her own when it's hers, and Surprise me / Tell me what it is first change what she says. Before, she always picked one for you. NEW: if the Alexia Anders player-character mod is installed (any version), Bonwit Teller on a mall date shows her real outfits from that mod. If you're in charge (you steered her there, your contract has you dressing her, or she isn't the dominant one) you pick up to three from six on the rack; if she's in charge she picks two and models them. A day or more later she wears one in an evening fashion show at your place: you choose which from what you actually bought, or she surprises you. Not while she's on Blue. Same for girlfriends from the dating app or the bar: if a player-character mod with her own character id is installed, your mall date shops her real clothes, and on your next date she shows up in one. Nothing changes when no such mod is installed. $RC_AW_ON false turns it off.

0.74.229
Player feedback: choose clothes for dates, nights and mornings, and dates in the game's planners. GETTING READY: before every date (dating-app/bar partners, and Alexia's bar and beach dates) there is now a getting-ready screen. You pick your own outfit from what you own, including what you planned in the game's outfit planner. Or, if your Dress-up row says she dresses you, she picks it and lays it out. Then she says what she thinks of it, depending on how revealing it is, what kind it is, and who's in charge. HER CLOTHES: she wears something you bought her at Bonwit on a mall date. When the Dress-up row has you dressing her (on her, you on top), you choose which one. Otherwise she chooses, and you see it. The Alexia Anders (or a matching) PC mod is optional now: with it you get her real outfits with pictures, and without it Bonwit sells a small set of named outfits as text. Either way it has to be bought first. MORNINGS: when you live together and the Dress-up row is agreed, some mornings she has you pick her outfit, or she picks yours. NIGHTS: a partner who lives with you does a fashion show in something you bought, like Alexia's. PLANNER: on a date day, "Our date tonight" now shows in the evening slot of the game's day planner. When you change clothes in these scenes, the game's outfit planner is told, so it doesn't swap you back.

0.74.230
version bump with ARN.

0.74.231
Same fix as ARN 0.27.231: R&C's evening scenes wait when your evening plan is Call a girl, Visit a girl, Invite guy over or Booty call (scheduled dates still happen).

0.74.232
Version bump with Alexia Revenge Nights 0.27.232.

0.74.233
- Fix (player report): Alexia watching as your cuckquean. She now comments on every step of the scene (it stopped after the first couple before), reacts each time your date comes, and gets an aftermath when it's over (pull her into bed, let her thank your date, or send her back to her room). She no longer asks you for details, or counts it as something to confess, about sex she watched. If she only listened through the wall, her morning text says so.

0.74.234
- Fix (player report): Alexia's portrait now fits the moment. She no longer shows her laughing, pointing face when she's turned on (telling her about someone you were with), on contract nights where she's in charge, in punishments, on the 2 a.m. pregnancy-cravings wake-up, when she comes back after a breakup, or when you send her out after watching.

0.74.235
- Version bump with the other three mods.

0.74.236
- Version bump with the other three mods.

0.74.237
- Lover's Contract terms: options that can't both be true are now either-or. Ticking one unticks the other: Pill (Tell me first / Surprise me), Spanking (Punishment only / For fun too, Hand only / Implements), Exhibitionism (Risky but unseen / Actually seen), Seeing other people (Tell everything / Don't ask, don't tell), Breeding (only one baby factory), Cuckolding (told after / watching / in the room), Filming (Private only / X-Fans okay), SPH (private / in front of friends), Dressing up (home only / out). Old saves with both ticked keep one, and scenes follow the same rule.
- Terms labels now follow your Who and On top picks, so they read right when it's done to you, when you're the girl, or when you're in charge (for example Cuckolding's "I pick who" / "Alexia picks who", Sex work's "I get a cut" / "Alexia gets a cut").
- Short explanations under unclear options: X-Fans (Faces on, Private only, X-Fans okay), Sex work (Clients only, No regulars), Body Swap (the hypo, the chair), Exhibitionism, Seeing other people.
- Body Swap terms: no Who / On top picks any more. It's always Alexia's game, and the page says so.
- Spanking's default terms no longer tick both Punishment only and For fun too.

0.74.238
- Version bump with the other three mods.

0.74.239
- Fix (player report): Lover's Contract nights picked the same few rows over and over. Partner nights weighted each row by how many times it had already happened, so the first rows to fire kept winning. Alexia's nights always picked her most willing row, so a row she's less keen on (Cuckolding, Femdom, Exhibitionism) could never beat Pill, Praise or Feminization. Now every checked row gets a fair roll: willingness and comfort still tilt it a little, and the last 3 rows picked are less likely to come up again. With 12 rows checked, Cuckolding now comes up about 1 night in 15 with Alexia (was never).
- New: with the Cucked mod installed, a girl partner's Cuckolding night with "I watch" or "In the room" ticked now takes you to Cucked's full scene at her place (her date, the bedroom, the cage and all). "They tell me", "Girls only", the reversed row (you go out) and Alexia's nights keep R&C's own scene. Set $RC_CK_CUCKED to false to turn the hand-off off.

0.74.240
- Fix (player report): Clone play with a girl partner went into a girl-girl (LESBIANED) scene. She's the male you while the pills last, so "Take him home with you" now starts the game's own guy visit, with her name and your old face. The stand-in stops calling once the pills wear off.

0.74.241
- Version bump with the other three mods.

0.74.242
- Going steady over text: the very-old-ARN branch now checks "alexia revenge nights bb decide" exists before showing it. Thanks to FD.

0.74.243
- Version bump with the other three mods.

0.74.244
- Doll pill and Alexia (player report): she was skipped by the doll deals. Now her phone card has "🎎 Talk about a doll deal": pick her as your doll or you as hers, then "🎎 Alexia's doll night" at bedtime: a written contract (what's worn, how far it goes), posing, makeup, her own clips, and no pregnancy that night. Breaking the contract costs you her trust.
- Nyx's pills for Alexia and anyone you're seeing (player report): Hair Trigger, Gilded Cage, Compound Interest, Hush, Mouth Hush, Mouth HGH and the Bull Pill now go to Alexia (bedtime pick and the Pill row) and to every girlfriend or boyfriend: "💊 Offer one of Nyx's pills" on their card, or the Pill row the other way round. Their real effects run: Hush shrinks you in their bed, Mouth HGH makes you grow when they go down on you, Compound Interest starts the bank-and-word arc, the Bull Pill is for a guy with you as a girl. Each shows a line on your nights together. They need to be willing (Alexia trust 4+, partners score 40+).
- Nyx's Purple and Blue shop no longer reads as "only for Alexia": she explains those two are cut for Alexia, and that her other pills are for anyone you're seeing.
- "Ask if Alexia can watch" no longer sits there for the whole scene: it's offered for the first two steps, then a line says the moment's passed.

0.74.245
- Things that take days are no longer cut short. While a clone swap, Blue, a pill you gave her or a pregnancy is going on, Alexia won't take anything else: no Purple, no Blue, no second clone pill, no other pills, no doll deal. The same goes for a girlfriend or boyfriend on Clone play or pregnant.
- Contract nights skip the rows that would put a pill or body change in either of you while one of you is still under one (Pill, Dosing, Nanomachines, Clone play, Body Swap and the pill/nano blended techs). A pregnant partner only skips the rows where they'd take something. An owed row waits instead of being lost.
- Alexia's morning "she picks your pill" and nanomachine visits wait while you're in her body or on someone's clone pill.
- The Pill row the other way round: a partner who's busy says "not this week" instead of taking one. Nyx's pills aren't offered to anyone whose body is swapped or who's pregnant.
- The bedtime pill pick and doll-deal button say why when she can't.

0.74.246
- Version bump with the other three mods.

0.74.247
- New Kinks section in Mod Options (Small Penis Humiliation, Spanking, Chastity Cage), with a button that applies your choices to our other installed mods. Until you touch it, each follows Alexia Revenge Nights' kink (off without it).
- With a kink off, its contract rows are gone for partners and Alexia (Small penis teasing and Size queen's bull; Spanking; Caging), and so is everything they lead to: nights, teasing texts, morning lines, being locked up. Boxes you already ticked are kept and come back when you turn the kink on again.

0.74.248
- Version bump with the other three mods.

0.74.249
- Blue isn't Alexia-only any more (player feedback). Nyx's Blue now works on any girl you know: your girlfriend (relationship score 40+) or a girl in your phone who likes you (attraction 6+). Offer it from her phone card ("Offer her a Blue"), or pick it on a girlfriend's Pill night when it's her turn. She's a guy for 3 days.
- His face comes from Who Blue who's male pictures for that girl when you have it installed (and the name Who Blue who already gave her). Without it, he gets a random guy face, always the same one for her. Her pictures and name in other scenes show him while it lasts.
- While she's on Blue she comes over as him: through the phone's "come over", her card's "Invite him over" (evenings), or a girlfriend's evening. As a girl you get the game's own guy visit with him; as a guy, a night with him (lead, follow, or just talk).
- A girlfriend on Blue counts as busy: contract rows that put a pill or body change in either of you wait until it wears off. Sleeping with him isn't cheating on her (same for Clone play).
- Nyx's shop: Blue is sold to everyone now, Purple only while you're with Alexia, and her pitch says who Blue is for.

0.74.250
- Version bump with the other three mods.

0.74.251
- Version bump with the other three mods.

0.74.252
- Version bump with the other three mods.

0.74.253
- New Lover's Contract row: Blue. Girlfriends (girls only) and Alexia can agree to it. On a Blue night she brings her own Blue, takes it in front of you, and is a guy for 3 days, or just the one night, or a whole week, as the terms say. Then the night ends with him: as a girl you go home with him (the game's own guy visit), as a guy you spend the night with him; with Alexia it's Alex and "Take Alex to bed".
- The Blue row's terms: Who is always her (the panel says so), On top decides who leads, and the considerations pick how long it lasts.
- Blue counts as a body change for the busy lock: no Blue night while either of you is already on a pill, swap or clone pill, or she's pregnant or already on Blue.

0.74.254
- Not every girl will take a pill any more (player feedback). Her traits decide how she feels about pills, the same way the game's own bar talk does ("X-Change pills, good or bad?" and "Take a Basic before going out?"):
  - Religious or feminist girls refuse a Blue (and Nyx's pills) outright, whatever your score. Only a Lover's Contract with the Blue or Pill row checked by both of you gets them to take one. A very submissive girl (Submission 10+) may still give in, reluctantly.
  - Bitchy girls, or anti-pill girls who are also slutty/bimbo: need a strong relationship (score 65, attraction 8) and still say no about half the time.
  - Girls with no telling traits: score 50 / attraction 7, and can still say no.
  - Kind, slutty or feminine girls: about as easy as before. Bimbos (or two friendly traits): easier than before.
  - Her Dominance 10+ makes her firmer; her Submission 10+ makes her more likely to say yes.
  - A no is remembered for a week (4 days for a plain "not this week"); the offer is greyed out on her card with how long to wait.
- Lover's Contract: the Blue and Pill rows are harder to get anti-pill girls to agree to (and arguing for them is harder), easier for pill-friendly girls. Never a hard no: you can always make your case.
- Alexia is unchanged.

0.74.255
- New traits: Submissive and Dominant (player request). Neither the game nor any mod had them for girls, so every girl and guy you meet now gets one roll: submissive (women 18%, men 8%) or dominant (men 18%, women 8%), more likely with matching traits (likes assertive/shy/kind lean submissive; bitch/femdom/pegging/feminist and chad/bully/boss lean dominant). Guys who already have the game's own "dominant" tag keep it. It shows in her Traits list. Never given to Alexia, Stepdad, Dredd, Bruce, Nyx or the Cruel Mistress.
- Blue: a dominant girl is into it (counts as pill-friendly). A submissive girl says yes more often, and an anti-pill girl (religious/feminist) who's submissive may give in; a dominant one never does.
- Nyx's pills: dominant girls are firmer about taking what you hand them.
- Lover's Contract: submissive partners like to lead less (and arguing the Blue/Pill rows with them is a bit easier); dominant ones already counted as liking to lead.

0.74.256
- Dredd, Bruce, Nyx and the Cruel Mistress are always Dominant.
- Alexia and Stepdad don't get a random roll. They earn the trait over time from their Dominance/Submission with you, which ARN's revenge events and the game's own scenes move: 12 or more either way gives them Dominant or Submissive, and back near even (5 or less) takes it away. You get a note when it changes.

0.74.257
- Version bump with the other three mods.

0.74.258
- New Lover's Contract row for the Hypno Phone App blended tech (Alexia Revenge Nights), once you've researched it.

0.74.259
- Version bump with the other three mods.

0.74.260
- Lover's Contract row: Pill Forge (blended tech), for you and partners, and it counts as a body row for the busy lock.

0.74.261
- Version bump with the other three mods.

0.74.262
- Version bump with the other three mods.

0.74.263
- Version bump with the other three mods.

0.74.264
- Lover's Contract, Feminization / dress-up (player feedback): "At home" and "Out in public" are no longer either-or. Tick one or both (both = at home and out in public); "only" is gone from the label. At least one of them stays ticked.
- Either-or terms (player feedback) can't all be unticked anymore: one of each group always stays ticked (clicking the ticked one does nothing), and the help text says so. A row with none ticked gets the mildest one (pill: tell me first; spanking: just for fun + hand; exhibitionism: risky but unseen; seeing others: tell everything; breeding friend: she picks; cuckolding: told after; filming: private; SPH: private; dress-up: at home). The baby factory pair is still optional: leave both unticked for no baby factory.
- Mod Options: the version check of the other mods (Alexia Revenge Nights, Phone System Expanded, Crimes & Karma) now always shows at the bottom of this mod's entry, like the other three mods, also before a game is loaded. It used to be hidden inside the collapsed box.

0.74.265
- Version bump with the other three mods.

0.74.266
- 🧠 Partners notice when you're foggy: at Intellect 7 or less a partner who likes you (score 40+) texts you, worried, in their own voice. Half the time they come over that evening: let them look after you (score +3, Intellect practice, a clearer head) or send them home (−2).
- 📓 A smart partner (nerdy or sharp) may find your blended tech notes when your head's very foggy (Intellect 6 or less). Snatch them back, ask nicely, or say it's fiction. If they keep them, they have that tech now; if they don't like you much, they'll use it on you and the Mad Scientist rumor starts. On Intellect 5 or less you forget the tech until you relearn it. Needs Alexia Revenge Nights and Non-con.
- 🫧 New Lover's Contract row: Bimbo Keeper. On you: a pink drink, a giggly video, easy questions all night, and −2 Intellect for two days (your tech gets rusty). On them: two soft pink days. Works with partners and Alexia.
- 💔 Your tech misfiring on a partner costs score now (with Alexia Revenge Nights).
- Options for all three in Dating.

0.74.267
- 🙏 A partner who asked you to finish inside doesn't count it as breaking "Children: no" on your Lover's Contract. Her "give me a baby" lines count as asking (Crimes & Karma keeps track).

0.74.268
- Version bump with Crimes & Karma 0.74.268.

0.74.269
0.74.269: version bump with PSE.

0.74.270
0.74.270: version bump with PSE.

0.74.271
0.74.271: version bump with PSE.

0.74.272
0.74.272: version bump with ARN.

0.74.273
0.74.273: version bump with ARN.

0.74.274
0.74.274: version bump with ARN.

0.74.275
0.74.275: version bump with ARN.

0.74.276
0.74.276 (player report): Alexia no longer hands you a pill in the morning (or in her other girlfriend scenes) when your body is permanent, so her Resistance pill can't wear off and turn you back into a guy. A partner's sleeping "attack" no longer picks a pill while you're on one (permanent included), unless ARN's stacking setting is on. Without ARN, a pill a partner gives you while you're on one now does nothing instead of replacing it. Same safety net as ARN: any pill while you're permanent puts your permanent body back afterward.

0.74.277
0.74.277 (player feedback): "Call Bruce" for the SWP sphere story (meeting him at the mall) is back after you move out of Dad's house. Away from home, Roommates' night screen replaced the game's own night menu, which is where the game keeps that link. Now it shows on any night screen that lists mod night options, once a night, and after the call a Back button returns you to your night screen instead of the family house's menu. At Dad's house nothing changes (no double link).

0.74.278
- Version bump with the other three mods.

0.74.279
- Fix (player report): Alexia could stay pregnant for months and never give birth, which also kept her off Purple and other pills. The birth scene needed a free night at home with no other Alexia event, and kept getting pushed back. Now, once a day at the start of the day: at week 40 when you're not together at home, or once she's overdue (week 41) no matter what, she gives birth and texts you. Works on saves that are already stuck: she gives birth the next morning.

0.74.280
- Pregnancy speed-ups for Alexia and your girlfriends (player suggestion): once she's told you she's pregnant, her phone contact has "Pay for her Pregnancy Accelerator" ($3,500, twice as fast) and the PRO ($13,500, three times as fast), the game's own Nano Nano treatments and prices, one per pregnancy. She texts back (warmer if you're together) and you get her new due date. The weeks she already had stay; from then on she moves 2x or 3x as fast.

0.74.281
- Version bump only (released with Alexia Revenge Nights 0.27.281).

0.74.282
- Version bump with the other three mods.

0.74.283
- Version bump to match Alexia Revenge Nights 0.27.283 (mall collar ladder).

0.74.284 (ARN 0.27.284)
- Marriage matters now (player idea):
  - 💍 Under your name and picture: "Married to ..." (or "Engaged to ..., the wedding's in N days"), plus a ring icon with the details.
  - Flirting while married: the first time a girl at the bar sees your ring, she reacts by her personality. Religious, kind and feminist girls (and most others) cool off a little; sluts, bitches, rich girls and bimbos like a taken man more. When your pickup lines land, sluts and bitches sometimes like it even more, religious and kind girls sometimes less. Your partners don't count.
  - Breaking up with a spouse is a divorce. The next morning you see the lawyers: what they ask for depends on them (rich: 20% and they don't want your car; kind 40%; most 50%; bitch 60%), who ended it (you +10%, them -10%) and kids together (+10% child support). They also want your best car. Sign it, keep the car by buying out their half, or fight it in court ($1,000 lawyer, Intellect and Charm decide: win = 25% less and keep the car, lose = 15% more and the car).
  - Happy ending: married 30+ days with a score of 81+, "🏡 Settle down for good" is on your spouse's card (tap twice: it ends the game). And when you give birth while married, the hospital's choice gets "Go home and raise the baby with ..." next to the city's full-time parent ending.
  - New achievements: Happily Ever After, Lawyered Up.
- Fix: some R&C defaults never applied on a new game (the engagement ring was free, and the rent, deposit, living cost and breakup cut could be $0). They now start at $1,500 ring, $250 rent, $500 deposit, $200 living, 6%.

0.74.285
- Version bump to match Alexia Revenge Nights 0.27.285 (nanomachine flush fix).

0.74.286
- Version bump to match Alexia Revenge Nights 0.27.286.

0.74.287
- Version bump to match Phone System Expanded 0.74.287.

0.74.288
- Version bump to match Alexia Revenge Nights 0.27.288.

0.74.289
- Version bump to match Alexia Revenge Nights 0.27.289.

0.74.290
- Version bump to match Phone System Expanded 0.74.290.

0.74.291
- Version bump to match Alexia Revenge Nights 0.27.291.

0.74.292
- Version bump to match Alexia Revenge Nights 0.27.292.

0.74.293
- Version bump to match Alexia Revenge Nights 0.27.293.

0.74.294
- Version bump to match Alexia Revenge Nights 0.27.294.

0.74.295
- Version bump to match Alexia Revenge Nights 0.27.295.

0.74.296
- Version bump to match Alexia Revenge Nights 0.27.296.

0.74.297
- Version bump to match Alexia Revenge Nights 0.27.297.

0.74.298
- Version bump to match Alexia Revenge Nights 0.27.298.

0.74.299
- Version bump to match Alexia Revenge Nights 0.27.299.

0.74.300
- Version bump to match Alexia Revenge Nights 0.27.300.

0.74.301
- Version bump to match Alexia Revenge Nights 0.27.301.

0.74.302
- Version bump to match Alexia Revenge Nights 0.27.302.

0.74.303
- Version bump to match Alexia Revenge Nights 0.27.303.

0.74.304
- Version bump to match Alexia Revenge Nights 0.27.304.

0.74.305
- Version bump to match Alexia Revenge Nights 0.27.305.

0.74.306
- Version bump to match Alexia Revenge Nights 0.27.306.

0.74.307
- Version bump to match Alexia Revenge Nights 0.27.307.

0.74.308
- Version bump to match Alexia Revenge Nights 0.27.308.

0.74.309
- Version bump to match Alexia Revenge Nights 0.27.309.

0.74.310
- Version bump to match Alexia Revenge Nights 0.27.310.

0.74.311
- Version bump to match Alexia Revenge Nights 0.27.311.

0.75.0
- Version jump to 0.75.0, to match Alexia Revenge Nights 0.28.0.

0.75.1
- Version bump to match Alexia Revenge Nights 0.28.1.

0.75.2
- Version bump to match Alexia Revenge Nights 0.28.2.

0.75.3
- Version bump to match Alexia Revenge Nights 0.28.3.

0.75.4
- Version bump to match Alexia Revenge Nights 0.28.4.

0.75.5
- Version bump to match Alexia Revenge Nights 0.28.5.

0.75.6
- Version bump to match Alexia Revenge Nights 0.28.6.

0.75.7
- Version bump to match Alexia Revenge Nights 0.28.7.

0.75.8
- Version bump to match Alexia Revenge Nights 0.28.8.

0.75.9
- Version bump to match Alexia Revenge Nights 0.28.9.

0.75.10
- Version bump to match Alexia Revenge Nights 0.28.10.

0.75.11
- Version bump to match Alexia Revenge Nights 0.28.11.

0.75.12
- Version bump to match Phone System Expanded 0.75.12.

0.75.13
- Version bump to match Crimes & Karma 0.75.13 (Looksy).

0.75.14
- Looksy: your partners see your Looksy page (the game's photo app). New cute or teasing posts make them happy (+1 to your score, at most every 3 days, sometimes with a text). Lewd or nude posts are fine when your contract allows it: the Exhibition row has a new box, "My Looksy page too" (Filming with "X-Fans okay", or an open relationship, also count). Then they like it (+1 and a 🔥 text). Without it, it costs -3 (-5 the first time your page gets lewder), doubled for a religious, shy or prudish partner; a slutty, exhibitionist, bimbo or kinky partner doesn't mind. Selling pictures behind your Wall without that okay or a Sex work row costs -2, once a week.
- A paid Looksy date in your room is work, not cheating, when your Sex work row with that partner is signed (same as Beyond Bliss).
- Contract nights: the new Exhibition box has its line (a picture from tonight goes up on your Looksy). Switch: Mod Options, under Relationships & Contracts.

0.75.15
- Version bump to match Phone System Expanded 0.75.15 (Looksy).

0.75.16
- Looksy feed: partners post about you now and then. A happy partner (score 61+) posts the two of you (married: the ring, once); an unhappy one (30 or less) posts something vague and sad. "❤️ Like it" or "💬 Check on them" counts as one of the little things (+1) and they text back. Uses the Looksy switch.

0.75.17
- Looksy couple selfies: on a date (bar, mall, Beyond Bliss or movie night at their place) and on Alexia's dates (bar or beach), "📸 Ask for a couple selfie for your Looksy" asks your date to be in the picture. Shy or religious partners may say no. Yes: they're in the post like the game's beach friend (more views, likes and followers, "posted with ..."), and it counts as one of the little things (+1). Needs the game's own posting rules: your own Looksy page, a phone, presenting female, not posted yet today. Once a day. Uses the Looksy switch.

0.75.18
- Version bump to match Alexia Revenge Nights 0.28.18 (Looksy).

0.75.19
- Version bump to match Alexia Revenge Nights 0.28.19 (Profit achievement).

0.75.20
0.75.20: version bump with Alexia Revenge Nights 0.28.20.

0.75.21
0.75.21: version bump with Alexia Revenge Nights 0.28.21 (none of its options hook another author's mod, so it has no inactive entry).

0.75.22
0.75.22: version bump with Alexia Revenge Nights 0.28.22.

0.75.23
0.75.23: version bump with Alexia Revenge Nights 0.28.23 (its fix also makes this mod's XP popups float and fade again).

0.75.24
0.75.24: version bump with Alexia Revenge Nights 0.28.24.

0.75.25
0.75.25: XP gains now go through the game's own XP script, so they never put an XP box on the page. Version bump with Alexia Revenge Nights 0.28.25.

0.75.26
0.75.26: version bump with Alexia Revenge Nights 0.28.26.

0.75.27
0.75.27: version bump with Alexia Revenge Nights 0.28.27.

0.75.28
0.75.28: version bump with Alexia Revenge Nights 0.28.28.

0.75.29
0.75.29: version bump with Alexia Revenge Nights 0.28.29.

0.75.30
0.75.30: version bump with Alexia Revenge Nights 0.28.30.

0.75.31
0.75.31: version bump with Alexia Revenge Nights 0.28.31.

0.75.32
0.75.32 (player report): Nyx's "Ask about Blue" (and Purple) gave the pills away free. The buy buttons sit inside the full-screen page and lost the price when clicked, so they charged $0. Prices are now kept where the buttons can read them: Blue and Purple cost their real price again (default $300).

0.75.33
0.75.33 (player feedback): nights together. Falling asleep with Alexia or a partner now really means they're asleep: the Night screen shows "😴 Go to sleep next to <name>" (the game's own Sleep, so pets and other mods' bedtime things still work) and hides talk/sex buttons until morning. Our night buttons are sorted into a closed "💞 Love life" box (Alexia / Partners / Home / Visitors), ARN's into "🌙 Alexia Revenge Nights"; counts on the box, empty ones hide. The morning after: wake up next to them, talk over coffee, morning sex (they can say no) or let them sleep in. Alexia in bed can say not tonight (trust, lust, strain, already today); with "Bar Girl - Stepsister" installed she uses the game's own sex scene (LESBIANED's as a girl), the old scene stays as her usual routine and the fallback. Partners: ask them to stay the night or go back to theirs from an evening, and a sunset beach date. Cuckquean: "Tell her to thank <date>" raises your dominance and she can refuse; the date remembers and is harder to ask next time. Contracts app: a row or pet-name panel no longer stays open when you switch partners; tabs show ✍ (not signed) and 💬 (things to talk about).

0.75.34
0.75.34 (player feedback): plan a contract night. A partner's or Alexia's phone card has "📅 Plan a contract night": pick any row you've both signed (spanking, bondage, hypno, nano, exhib, pegging, body swap, clone play, Bimbo Keeper...), they answer, and that night uses it (Alexia comes to you at bedtime; partners: spend the evening with them). Miss it and they'll mention it. Praise: "By text" now really happens both ways (they text you, they ask you to tell them they did good, and you can text a partner something sweet), and contract nights and the cuckquean thank-you get "good girl"/"good boy" lines when Praise is signed. Bimbo Keeper has real terms: pink drink, giggly video, dress the part, bimbo talk, a bimbo pet name, out in public the next day, three foggy days instead of two. Terms panels say "Not saved yet: only a suggestion" until you press Save.

0.75.35
0.75.35 (player report): getting ready for a date with Alexia (or a partner who picks your outfit) could fill the screen with dozens of red "starts with isn't valid X-Lowe syntax" boxes, one per outfit you own. That check now uses syntax the game supports, so the date starts normally.

0.75.36
0.75.36: version bump so all four mods match again (Crimes & Karma, Phone System Expanded and Relationships & Contracts 0.75.36, Alexia Revenge Nights 0.28.36). The last build only rebuilt R&C and ARN, so the in-game 'Other mods' panel flagged C&K and PSE as out of date. No gameplay changes.

0.75.37
Mod Options: "📤 Export settings (all our mods)" replaces "Export my settings": one file (XCL-Settings_ALL_<date>_<your tag>.json) with the Mod Options choices of every installed mod by this author, as a backup or to send to the author.

0.75.38
Fix (player report: invited a girl over as a girl and got the scene that plays you as a guy): safety net on the game's "girl fuck" scene. Whatever leads there (our mods, the game, another mod), a girl player with a girl gets LESBIANED's bedroom scene instead. Needs LESBIANED; set $RC_GG_NET to false to turn it off.

0.75.39
Mod Options: "🧠 Remember my options for new games" (on by default, shared by all of this author's mods): a new game starts with the Mod Options of all our mods as you last had them, instead of the defaults.

0.75.40
Version bump to match Crimes & Karma 0.75.40 (sergeant only comes over what Alexia knows). No R&C changes.

0.75.41
Version bump to match Alexia Revenge Nights 0.28.41 (no changes in this mod).

0.75.42
- Looksy: partners post in the Trending feed more often (40% a day, was 25%), and partners in between happy and unhappy now post everyday couple posts too (before, only very happy or very unhappy partners posted).

0.75.43
- Version bump to match the set (C&K, PSE 0.75.43, ARN 0.28.43). No changes.

0.75.44
- Fix: date couple selfies (0.75.17) opened Looksy with no kind of shot to pick, so nothing could be posted. They now offer "Out Selfie" and "Outfit Shot" (added by Phone System Expanded 0.75.44).

0.75.45
- Version bump to match the set (C&K, PSE 0.75.45, ARN 0.28.45). Date couple selfies get the new poses too.

0.75.46
- Faster "getting ready" before dates (player report): the list of outfits you own was built one outfit at a time with two outfit lookups each, which crawled for players with big outfit mods (400+ outfits). It's now built in one quick pass (about 30 ms for 430 outfits in a test).

0.75.47
0.75.47: version bump with Alexia Revenge Nights 0.28.47. The settings export now includes the default for the girl-with-girl LESBIANED safety net switch.

0.75.48
0.75.48 (player report): a mall date you said yes to no longer needs the day's plan set to "Go to the mall". If you planned something else, Alexia is at the door at the start of the day (or evening) slot: go now, push it to this evening, or call it off to her face (small friendship hit, no stood-up penalty). An evening mall trip on the date's day now counts too.

0.75.49
Alexia's pregnancy now shows in everyday life (player feedback). Once you both know she's pregnant: her regular night in bed changes with each stage (early, showing at week 16, heavily pregnant at week 30): she shows you the bump, no condom ("little late for that"), gentler positions late on, finishing inside is no longer a broken contract, and she falls asleep with your hand on the bump. The same goes for the shower scenes. Finishing inside her while she's already pregnant no longer costs trust or says "She'll take care of it". Movie nights, bar dates (sparkling water; "her usual" comes virgin) and beach dates have pregnancy lines. New night link "🤰 Look after Alexia" while she's pregnant: rub her feet, talk to the bump (the baby kicks you once she's showing), lotion on her stomach, run her a bath, or (week 16+) make a baby-name list; once a day, trust +1 and attraction/friendship +1. Bull Pill: her regular night in bed now reacts when your Bull Pill is in effect: she notices, it shows in the text and her reactions, the load meter gets +8 spurts, and it doubles the pregnancy odds when you finish inside her (also with girl partners).

0.75.50
0.75.50: moving in from the Roommates apartment. If you live with Hollis and Alexia (Roommates mod), the partner's key worked but "Ask to move in together" never showed up. Now it works like moving out of Dad's: get their key, stay over 3 times, then after a month together with trust 8 you can ask (or they ask you), and you move to their place the next day. Leaving ends your Roommates lease (Randy stops charging you, and Alexia goes back to your stepdad's if she lived there). If you break up and move out later, you go back to your stepdad's, and Roommates' own "Move back in with Hollis" still works from there.

0.75.51
Version bump to match Alexia Revenge Nights 0.28.51 (no changes).

0.75.52
Fix (player report): Alexia gave birth twice (early on Fastel, then again at the normal time) because she could be pregnant in both this mod and Alexia Revenge Nights at once. Now this mod doesn't start a pregnancy while ARN's is running, a birth in either ends both, and saves where both are running drop this mod's one the next morning (ARN's, with Fastel, carries on). The pregnancy-aware scenes from 0.75.49 now also notice ARN's pregnancy once she's told you.

0.75.53
Version bump to match Alexia Revenge Nights 0.28.53 (no changes).

0.75.54
Version bump to match Alexia Revenge Nights 0.28.54 (no changes; contract nights are agreed, so they keep their own rolls).

0.75.55
Version bump to match Alexia Revenge Nights 0.28.55 (no changes).

0.75.56
While Alexia is swapped into your body by her clone pill (Alexia Revenge Nights), her girlfriend and contract scenes, night buttons, mall trips and rescues wait until it wears off. Matches Alexia Revenge Nights 0.28.56.

0.75.57
Version bump to match Alexia Revenge Nights 0.28.57 (no changes).

0.75.58
Version bump to match Alexia Revenge Nights 0.28.58 (no changes).

0.75.59
Version bump to match Alexia Revenge Nights 0.28.59 (no changes).

0.75.60
Version bump to match ARN 0.28.60 (X-Fans Compliant refusal fix, resist rolls fix in ARN). No changes in this mod.

0.75.61
Version bump to match Alexia Revenge Nights 0.28.61 (no changes).

0.75.62
Player feedback: if a girl got you pregnant while she was a guy on your Blue, there was no way to tell her once she changed back. Now, once you know you're pregnant, her phone card has '🤰 Tell her you're pregnant (it's hers)' ('Tell him' while she's still on the Blue). Works for a girlfriend on Blue or Clone play, any other girl you gave a Blue, and Alexia as Alex. She answers by text: a partner who wants kids (Breeding or Children on the contract) is thrilled (trust +2), otherwise scared but staying (trust +1 for telling her); Alexia the same; any other girl is shocked but there for you (friendship +1). Once per pregnancy. When the baby is born it now counts as her kid, told or not. Matches C&K, PSE 0.75.62 and ARN 0.28.62.

0.75.63
Version bump to match Phone System Expanded 0.75.63 (no changes).

0.75.64
Relationship changes that happened before a scene's screen now show as a floating notice instead of being wiped (needs Alexia Revenge Nights 0.28.64, which does the showing). Matches C&K, PSE 0.75.64 and ARN 0.28.64.

0.75.65
Version bump to match C&K, PSE 0.75.65 and ARN 0.28.65 (no changes).

0.75.66
Version bump to match C&K, PSE 0.75.66 and ARN 0.28.66 (no changes).

0.75.67
Partners: if something wipes what the game remembers about your girlfriend, she keeps her name (no more "girl" in every scene) and stays in your contacts. Matches C&K, PSE 0.75.67 and ARN 0.28.67.

0.75.68
- Asking a girl to make it official checks with Alexia Revenge Nights first: if she's the one blackmailing you, that comes up before she says yes.

0.75.69
- Version bump to match the set.

0.75.70
0.75.70: test sweep fixes. Alexia's girlfriend pregnancy roll had a broken check and never ran; fixed. $npc id set where R&C loads a contact directly.

0.75.71
0.75.71 (player feedback): contract night mix. One contract night in five (by default) is now just a plain night together, and in Mod Options > Advanced > Contract night mix you choose how often Pegging and the other power rows (Caging, Femdom, Small penis teasing, Size queen's bull, Cuckolding, Bondage, Bimbo Keeper, Feminization) come up: Rarely / Less / Normal / More / Mostly. Planned nights still happen as planned. Rows done to you as a guy wear on your masculinity (Alexia Revenge Nights). Fix (player report: 'she wants to talk about something, you know what it is. No, I don't'): a partner who's upset always says what it's about. Only open faux pas come up (apologized, forgiven, paid back, punished or faded ones don't), her own complaints older than 30 days drop off, and saying sorry clears them. A solid relationship (81+) only fights over something big. Her friends' weekly opinion no longer counts settled faux pas, and at 81+ she sticks up for you.

0.75.72
- Comment cleanup in the code. No gameplay changes. Version bump to match the set.

0.75.73
Player feedback: a girl who got you pregnant as a guy (on a Blue) was still named as the father in her male form after the pill wore off. The doctor said it was her Blue guy, and Call the father phoned him. Now the 8-week doctor runs her own DNA reveal (her name, her picture, her income for the support share), the drive home talk names her, and Call the father calls HER: she reacts to the news, it counts as telling her, and she chips in for the costs (a girlfriend or Alexia covers twice as much). Who Blue who's guys are now recognised too (they weren't before, so there was also no 'Tell her' button for them). New setting (Mod Options, 'Baby's father after a Blue', on by default; Advanced: Follow her pills / Always her / Always him): with Follow her pills, if she's on a Blue (or Clone play, or Alexia's Blue) when it comes up, he is the father the doctor names and the phone calls; off the pill (her own body, Pink or Purple) she is. Give her a Blue again and he answers again. The 'Tell her / Tell him' phone button follows the same choice. Matches C&K, PSE 0.75.73 and ARN 0.28.73.

0.75.74
'Knock on Alexia's door and ask her to be yours' isn't offered on nights she's out. Matches C&K, PSE 0.75.74 and ARN 0.28.74.

0.75.75
Version bump to match Alexia Revenge Nights 0.28.75 (no changes).

0.75.76
- Matching set 0.75.76 / 0.28.76.

0.75.77
- Version bump to match Alexia Revenge Nights 0.28.77.

0.75.78
- Checked against game 0.27.3.4: no changes needed. Version bump to match the set 0.75.78 / 0.28.78.

0.75.79
- Version bump to match the set 0.75.79 / 0.28.79.

0.75.80
- Version bump to match Alexia Revenge Nights 0.28.80 (matching set 0.75.80 / 0.28.80).

0.75.81
- Version bump to match Alexia Revenge Nights 0.28.81 (matching set 0.75.81 / 0.28.81).

0.75.82
- Matching set 0.75.82 / 0.28.82.

0.75.83
- Matching set 0.75.83 / 0.28.83.

0.75.84
- Matching set 0.75.84 / 0.28.84.

0.75.85
- Matching set 0.75.85 / 0.28.85.

0.75.86
- Matching set 0.75.86 / 0.28.86.

0.75.87
Player feedback (on 0.75.77): the 'You're pregnant!' screen said 'The father is Alexia' when the father was the girl they were dating, while she was on a Blue. Some ways of sleeping with a girl in her male form (Who Blue who puts the scene back to her before some pregnancy mods record the father, and the Bar Girl - Stepsister girl is named Alexia) recorded HER own record as the father, which the 0.75.73 fix didn't recognise. Now that counts as her baby too, and Alexia recorded as herself on a night she was Alex counts as the Alex baby. The find-out note (Fertile Ditz) now follows the 'Baby's father after a Blue' setting: her name once she's off the pill, his Blue name while she's on it. Matches C&K, PSE 0.75.87 and ARN 0.28.87.

0.75.88
- New shared cage check for every mod: (player_caged:) true/false, (player_cage_kinds:) where the cage came from (Get Caged X-Cage, Cucked, Neon Desires/PEGGED worn cage, Alexia Revenge Nights cages), (player_cage_holder:) / (player_cage_holder_id:) who has the key. Also passage "xcl player caged" ($xcl_caged, $xcl_cage_kinds, $xcl_cage_holder) and window.xclCageInfo() in JS. Shipped in all four of our mods; any one is enough.
- Contract cage rows, Alexia showers, bedroom and Bar Girl Stepsister checks now use it, so they see every cage, even without Alexia Revenge Nights.
- Matching set 0.75.88 / 0.28.88.

0.75.89
- Matching set 0.75.89 / 0.28.89.

0.75.90
- Matching set 0.75.90 / 0.28.90.

0.75.91
- Locking a partner up: "let them out early" no longer tells a belted/caged partner to take it off herself. You hold the key, so you go over and unlock her. Time's up works the same way.
- Sex with a partner you've locked in a belt: you unlock her for the night with the key on your chain, and it goes back on after (it used to be as if the belt wasn't there).
- Matching set 0.75.91 / 0.28.91.

0.75.92
- You caged your boyfriend (Lover's Contract): in bed you now choose to let him out for tonight (the key goes back on after) or keep him locked and have him use his mouth, with a clip that fits your body when the game has one.
- A belted girlfriend's "just for tonight" note now also shows when you're a girl and it's LESBIANED's bedroom scene.

0.75.93
- Saying no to a contract row (player question: "if you agreed to it, does saying no hurt the relationship?"): when a partner or Alexia wants to use a row you both ticked (her pick of your pill, the cage, the nanomachine app, Alexia's guy over) and you say no or your safeword, a good relationship now forgives it. At relationship score 46 or more, up to 3 no's in 7 days cost no trust and get a warmer reply. Below 46, or past 3 no's in a week, it costs a little trust like before. A short note under the scene says which one happened. Mod Options switch "Happy couples forgive a no", with the score, count and days under Advanced.
- Partners have their own tastes (player feedback: "they all end up samey and devolving into doms"): each partner gets a favourite row or two from her traits and likes (a pegging fan pegs, a nerd likes the VR and the nano app, a sweet girl likes praise and dressing you up). Her favourites come up twice as often on contract nights and in morning "uses", with a line saying it's her thing. Gentle partners pick the power rows (pegging, femdom, caging, small-penis, bull, cuck, bondage, spanking) half as often and do morning "uses" less, firm ones a little more. A partner's dominance over you also drifts back toward her nature now instead of only climbing. Mod Options switch "Partners have their own tastes".
- A partner who gives you a pill that turns you into a girl now remembers she did it when your cage falls off, so she doesn't text you about slipping out of her cage.
- Alexia's morning "use" turned down at night (her cage rule) now goes on to the night instead of the next part of the day.

0.75.94
- Alexia's mall date and movie night, her bar/beach date, and planned nights (Alexia and partners) no longer count as standing her up when you couldn't make it (see Phone System Expanded 0.75.94): she lets it go, with the reason, and no trust or score is lost.
- Old Flame: "Tonight" said at night now means tomorrow night.

0.75.95
- New Lover's Contract row: 🌀 Their trigger word (player request). A partner talks you under on a contract night, deeper and deeper (countdown, waking you and dropping you again, the staircase, the arm that falls by itself), then plants a word from the random trigger list, tests it twice, and it's theirs. After that the row's nights are them saying it, and with "Any evening at home" ticked they use it at home now and then. Set Who to them and you put a word in their head instead (the same word "While they sleep" uses). Terms: any evening at home, sex while under, little commands, forget after, safeword (the safeword ends the install gently). Clips: a metronome or trance clip if Better Path, Emporium or Alexia Revenge Nights Media is installed, plus the game's own clips. Mod Options: on/off switch, and in Advanced how often they use it at home.
- Fixed: an angry partner who drugged you in your sleep could use Alexia's trigger word on you, a word they had no way of knowing. They use their own word now, if they have one.
- A partner's word shows on Your Chart, and stays there after a break-up until you take it out.

0.75.96
0.75.96 (player feedback: some Lover's Contract nights were half a paragraph and then "stay over?"): Pegging, Dress-up, Caging and Small penis teasing nights are now full scenes, four or five beats long, with a choice at every beat and the safeword always there. They play both ways (Pegging, Dress-up and Caging when it's done to them too), for partners and for Alexia, and follow every body: a partner who has the real thing tonight (a guy, Purple, Blue) doesn't reach for the strap; two girls, a guy in a dress, a girl being made *more*. Her mood shapes what she says (strict, eager, sweet; Alexia's bratty), the contract's boxes are in the scene (sizes, lingerie, makeup, out in public, caged or belt, asking permission, edging, no touching, private, group chat, texts), and the night's ending (lines, bed and sleep) only shows once the scene is over. Media where it exists: PEGGED clips for strap-on nights, the Femdom Media pack when you're caged, Cucked's cage and tease clips, Men's Wear dresses for a guy in a dress (the first night gives you the outfit), Wet Dreams' feminization clips, LESBIANED's kiss for two girls, Alexia's own dressing, makeup and lingerie clips. Using the safeword ends it kindly and costs no masculinity. A switch $RC_LS_ON (false = the old short lines).

0.75.97
0.75.97: version bump to match Alexia Revenge Nights 0.28.97 (no changes).

0.75.98
0.75.98 (more of the Lover's Contract night rebuild): Dosing nights (either of you making the drink, Alexia's named-pill drink too), Breeding nights where you finish inside her (Alexia's Breeding row and a partner's "today's the day" night), and a partner's after-shift Sex work night are now full scenes with choices at every beat, the safeword, her mood, and media where it exists (Alexia Revenge Nights Media's home clips for Alexia, the game's creampie clips for partners). Bodies that can't do it tonight get a short "not in these bodies" instead of a scene that doesn't fit.

0.75.99
- Version bump to match the set.

0.75.100
0.75.100 (Lover's Contract night rebuild, part 3): the nights where you carry (a partner's "tonight's the night" and Alexia's Day Fourteen planning night) are now full scenes; Alexia's pill night is a guessing game with choices; plain nights with no contract row (partners and Alexia) are a short scene of their own (movie, cooking or talking, then a kiss, a secret, or falling asleep on each other); and Femdom, Bondage, Spanking, Praise and Rough nights now open with two beats of build-up and choices before their existing scene. All have the safeword, her mood and every body combination. Kind choices raise the relationship score a little.

0.75.101
0.75.101: version bump with Crimes & Karma (trial witness lines).

0.75.102
0.75.102 (Lover's Contract night rebuild, part 4): Exhibitionism, Filming, Cuck, Hypno VR and Nanomachine nights now open with two beats of build-up and choices (the photo hints and the drive, the tripod, the buzzing phone at dinner, the headset charging, the slider app) before their existing scene, with the safeword, her mood and every body combination, for partners and Alexia. The Cucked hand-off for a girlfriend's cuck night still works after the lead-in.

0.75.103
0.75.103 (playtest of the new features): the lead-ins for Exhibitionism, Filming, Cuckolding, Halo VR and Nanomachines contract nights (with partners and with Alexia) were never switched on, because of a wiring mistake. They play now. After a lead-in scene the "stay over / go home" links wait until the scene's last choice, instead of showing up halfway through it. A partner whose trigger word is in your head no longer offers "let her put you under" when it's your word in hers, and the other way round. A partner night no longer says you spent the evening "at her place" when she then offers to come home with you. The fog check-in no longer names a weekday. After a trigger word night the praise line no longer prints before the scene.

0.75.104
0.75.104 (player feedback: a happy partner still texted 1-2 date asks and 1-2 "can we talk" texts a day, now ending in "pay attention to me"): the real cause was a jealousy text you didn't answer. It was never cleared, so it started the same fight again every single day. Fixed (the same mistake also put an error on the wedding check after a split). A partner at 81+ no longer picks fights over small things: only a big loss or real cheating starts one, they wait a week between fights, and a fight always says what it's about (no more bare "pay attention to me", no stock nags like "you're always on your phone" when things are great). An unanswered rumor text below 81 turns into a fight that names the rumor; at 81+ they let it go. Happy partners ask about rumors and crimes half as often, and you get at most one of those complaints a day. "Come over" texts from a partner's lust: not to someone you live with, not the day after sex with them, at most every 3-5 days, and partners leave at least 2 days between asks (come over, go out/club/movie invites, baby hints).

0.75.105
Pregnancy follows the Lover's Contract (player: "she's completely ignoring the contract when it comes to pregnancy"):
- Alexia: Breeding ticked by both of you now means trying for a baby. Finishing inside her no longer says "Broke our contract" or has her take a pill ("Accidents allowed"); she's happy and it can take. Her bed scene and the after-lines say so too.
- Alexia: with Children: no (and no Breeding), no pregnancy from any scene, including Alexia Revenge Nights' trance, compliance and drink scenes: she takes care of it. No contract signed yet: she takes care of it and wants to talk, no broken-contract hit.
- Alexia in her own bed (game's sex scene): when you're close she says what the contract says (inside for Breeding/Children: yes, pull out for Children: no, already pregnant lines). The "let it take" lines after only show when she wants a baby.
- Girl partners: Children: yes now also takes her off the pill (before only Breeding did), with her own text.
- Girl partners: the game's own creampie pregnancy roll reads the contract. Children: no (no Breeding) = she takes the morning-after pill, no baby. Breeding = twice the odds (x3 with Track the cycle) unless Fertile Ditz's womb model is on. R&C's own roll: Children: no = 0, Children: yes = full odds (it was a third).
- Track the cycle (Breeding term) now raises the odds.

0.75.106
Version bump to match Alexia Revenge Nights 0.28.106 (sniffer jam texts).

0.75.107
Version bump to match Phone System Expanded 0.75.107 (late-night booty calls are back).

0.75.108
Version bump to match Alexia Revenge Nights 0.28.108 (breeder blend pregnancy goes through the game's pregnancy system).

0.75.109
Fixes from a full playtest of Lover's Contract nights and relationship actions:
- Alexia's night out: on the game's random nights out, your girlfriend now stays in, so her night, the sidebar and her links agree. On the Dr. Hale night (house empty on purpose) her night links, pill/baby links and the night pull wait ("Alexia's out tonight").
- Choice scenes (spanking, bondage, praise, rough, femdom done to her, picking her pill, role-play cards, cuck, and more) no longer show the night's ending and the bed/sleep links before you've chosen.
- Cuck done the other way: the choices and results now fit who's with whom ("Let him watch", "Turn the phone face down", "Let her kiss you quiet").
- No second sex scene right after a Breeding, his-pill, her-baby or rough night with Alexia; "Take her to bed" no longer shows twice ("Kiss her back"). Her stand-in no longer says "the alexia" or "So this is your bed", and the "What is she to you?" buttons and the "Alexia's listening down the hall" lines no longer come up for Alexia herself (or Alex on Blue).
- "Fall asleep with him" (and "Ask him to stay the night") when Alexia or a partner is on Blue. Purple line only on nights she runs. Purple Alexia has nothing to unbuckle.
- "Switch"/"in charge" lines only on rows where somebody is in charge. Pill done to her with "Tell her what it is": you tell her, no guessing game. Role-play cards for a female you. Film line grammar. Spanking lead-in no longer repeats the scene's first line.
- A planned night that can't happen tonight (a pill, a body, the terms) now says so instead of going silent.
- Praise at the end of a night goes to the one it was done to.
- Her contract column: no more pages of identical "frowns at yours" lines.
- Going steady at the bar: a girl you date is "she" for a female you too. "Go out with her friends" uses his/her.
- Dates: the Sunset on the beach answer works (it went nowhere). Date moments fit the place (no "next table" on the beach, none at their place). Club date line. Alexia's date: "Head home together". Rose & Ribbon link says "love gifts".
- Breaking up with someone who loves you (good score or a signed contract) gets a hurt reply, not "Figured. Take care."
- An offer from Alexia opened without a reason no longer shows her "No" text with the offer links.

0.75.110
Version bump to match Alexia Revenge Nights 0.28.110 (nanomachine taunts).

0.75.111
Version bump to match Alexia Revenge Nights 0.28.111 (nanomachine "should I?" texts).

0.75.112
Merged build (two builds were made as 0.28.111 / 0.75.111 at the same time; this one has both). 0.28.111's nanomachine "should I change you?" texts, plus:
Alexia's nanomachine contract night counts any lactation (not only Mommy Milkers) as already lactating. Version bump with Alexia Revenge Nights 0.28.111.

0.75.113
0.75.113: version bump with Alexia Revenge Nights 0.28.113.

0.75.114
0.75.114: version bump with Alexia Revenge Nights 0.28.114.

0.75.115
0.75.115 (orientation and the contract, player report):
- A girlfriend who is straight (LESBIANED orientation) no longer asks you for Clone play or Pill taking, and is much less willing to agree to them (both turn you into a girl). A lesbian girlfriend won't ask for Blue while you're a man.
- If those rows are on your contract anyway (both of you checked them), she keeps her word: she won't turn you down "as a girl" while you're on a pill from it.
- While she's on a Clone play or Blue pill she's a man, so her orientation as a woman no longer cancels plans or turns down a visit (she asked you to agree to clone pills, then said she wasn't into you as a girl while she was the guy).
- Off with $RC_OR_ON false, or LESBIANED's "Orientation Matters: Off".

0.75.116
0.75.116 (player report: after moving in together, she kept leaving her own house after sex): a partner you live with, a partner whose place you're staying at, a partner staying the night, and Alexia in your bed no longer go through the game's "she comes over" visit. No phone call and no doorbell: "Ask her to come home with you" is now "Take her to bed", and the evening's "Say goodnight and head home" is now "Fall asleep with her" ("Say goodnight" if you sleep in separate rooms). Her lines going to bed and after sex say she lives here, "Walk her out" is now "Fall asleep together", and the night ends asleep next to her. A morning-after guy no longer gets phoned to come over either.

0.75.117
0.75.117: version bump with Alexia Revenge Nights ("Stay a while" hidden during Who Blue Who's after-sex spike).

0.75.118
0.75.118 (same report): a partner who hands you a pill on a contract night (the Breeder on a "get me pregnant" night, the Basic on clone play) now gets a "✋ Not tonight." next to "Swallow it". Your own "get me pregnant" ask costs nothing to put off (they don't bring it up for 3 days); a clone-play turn-down counts like other contract no's. Using the safeword during the full "get me pregnant" scene now puts the pill away too (it used to still offer "Swallow it" afterwards). New helper "rc axcg me" tells Alexia Revenge Nights what Alexia's contract says about her getting you pregnant.

0.75.119
0.75.119: Contract shapes regular sex (new Mod Options switch, on by default, with an Advanced 'How often' setting). In ordinary sex with a partner (take-home, come over, stay-overs), a Lover's Contract row you both signed, done to you, comes up more often: Pegging (with PEGGED: she's in the mood and offers the strap-on, even after she's warmed up to you), Caging (she locks you, with Alexia Revenge Nights and Chastity on) and Hypno VR (Alexia Revenge Nights). Normal: 40% / 25% / 20%, once a day per row; her favourite rows more, softer partners less.

0.75.120
0.75.120: version bump with Alexia Revenge Nights 0.28.120.

0.75.130
A live-in girlfriend's bottom drawer (as a guy): open it from your bedroom once a day. If she catches you, she reacts by who she is and your Lover's Contract: a fem night when you both checked it, 'maybe I did' after a firm no, a dominant girl's dress-up deal (lace set craving or a signed row), a sweet girl's dress-up if you tell her the truth, a religious girl's hurt. She keeps the pictures. New option in Mod Options (on by default).

0.75.131
0.75.131: version bump with Alexia Revenge Nights (bar domme pegging night, caged bar girl reactions).

0.75.132
0.75.132 (Slow burn, from player feedback): new Lover's Contract row "Slow burn" (partners and Alexia, both must tick it). Its terms pick any of: Steps (gentle things first: dress-up, pills, spanking, ribbons; pegging, caging, size play, Halo VR, showing off, filming, role play and stand-in rows open at step 2 after about 4 contract nights while the score is 40 or more; femdom, nanomachines, cuckolding, swaps, the fog keeper, trigger words and blended tech open at step 3 after about 9 more), Crawl (steps take twice as long), Talk first (before the first pill or anything that shrinks you, she sits down with a notepad: you take whole pill groups off the table and say how you feel about shrinking: never, only if it comes back, or whatever she wants; saved as your pill hard-nos and the partner sticks to them), Gentle (a no is always forgiven, no surprise wake-up attacks, softer punishments, the keyholder lets you out more easily) and Claimed (other dommes, the Coven included, back off once she has claimed you). She tells you when a new step opens and which rows that opens. Every row's terms now also have How often: Often (picked about 2.5 times as much and opens one step early), Normal, or Rarely. Mod Options: one switch for Slow burn and How often, plus Advanced settings for the step lengths and the score needed. Fixed a hidden error when reading Alexia's relationship score in the daily breakup check.

0.75.140
0.75.140: version bump to match Alexia Revenge Nights 0.28.140 (cage icon now clears the moment a pill takes the cage off). No changes in this mod.

0.75.141
0.75.141: version bump to match Alexia Revenge Nights 0.28.141. No changes in this mod.

0.75.142
0.75.142: Matching version for Alexia Revenge Nights 0.28.142 (nanomachines both ways). Includes 0.75.141.

0.75.143
0.75.143: version bump with Alexia Revenge Nights (Who Blue Who spikes easier to meet).

0.75.144
0.75.144 (girl-girl sex, with LesbianedPatch 1.1.0): sex in LESBIANED's bedroom (where the girl-girl safety net sends you as a girl) now gets the same after-sex reactions as any other: her text later about how it went, and the Faux Pas / Accolade for leaving her wanting or rocking her world. Before, LESBIANED's own ending skipped them.

0.75.145
0.75.145: version bump with Alexia Revenge Nights (Who Blue Who changes).

0.75.146
0.75.146: version bump with Alexia Revenge Nights (Who Blue Who pill setting now applies).

0.75.147
0.75.147 (club nights): you can pick up a girl at The Electric Pickle the same way as at the bar ("Look around the crowd"), and ask her to dance with you, which uses the game's real dancing minigame. Taking her home works like a bar pickup, and if she's still around at last call she makes her move. NEW date: "Dancing at The Electric Pickle" in the date list. You pay the cover at the door and use the real dance minigame; how well your first three dances go, plus a few random moments, decides how the date ends. With Alexia (female you, her on Purple), a new date reply: "You take ME dancing (you lead)" (the date itself is in Alexia Revenge Nights). Mod Options switches for the club pickup and the club date, both in the settings export.

0.75.148
0.75.148: version bump with Alexia Revenge Nights (Who Blue Who follows the pill rules).

0.75.149
0.75.149 (playtest of the club date): 1) After a choice in a dance-floor moment (a guy cutting in, she saw you flirting), the Next button never came back, so you were stuck. Fixed. 2) If you dance badly twice, the game sends your date home. That now ends the club date properly and costs some relationship score, instead of the night carrying on as a date. 3) After a failed dance, the slow-song moment no longer acts like everything went great; she pulls you into an easy sway instead. 4) "Look around the crowd" (picking up girls) is hidden while you're on a date at the club. 5) Playing as a girl without LESBIANED, "Leave with her" led to the game's car scene that plays you as a guy. Now you walk her home and she kisses you goodnight instead (with LESBIANED, nothing changes).

0.75.150
Toy drawer: 'Put it back' now asks if you were curious: yes = a talk and a try tomorrow night, not sure = she asks again later, no = a firm no. Alexia's girlfriend offer has a new opening after the Perfect Mate morning.

0.75.151
0.75.151: long Mod Options labels shortened (full text on the ⓘ next to each).

0.75.152
0.75.152: version bump to match Alexia Revenge Nights 0.28.152 (every cage now shows its 🔒 badge). No changes in this mod.

0.75.153
0.75.153: "I'm with someone" to a home-alone text, and "I'm with someone" or "Not interested" to an ex, now stick: they stop texting and calling you (undo on their contact card). Late-night "can't stop thinking about you" texts, home-alone texts and exes' texts follow the quieter phone (Phone System Expanded).

0.75.154
0.75.154: version bump with Alexia Revenge Nights.

0.75.155
0.75.155: version bump to match Phone System Expanded 0.75.155 (Breach traces now find who's behind unknown numbers). No changes in this mod.

0.75.156
0.75.156: version bump with Phone System Expanded (Who Blue Who: one phone number).

0.75.157
0.75.157: version bump with Alexia Revenge Nights and Phone System Expanded (Who Blue Who rematch, no calls from her Blue self).

0.75.158
0.75.158 (player feedback: "with the lesbian patch it somehow takes you back to step dads? when moved out"): when a girl-girl scene somewhere else (a beach house, the wharf, her place) is sent to LESBIANED's bedroom scene, that scene now keeps the place you were at (its name, its picture, where you go after), instead of your bedroom at home with the family "caught" chance. Needs LESBIANED Patch 1.1.2.

0.75.159
0.75.159: version bump with Alexia Revenge Nights (Who Blue Who forced rematch).

0.75.160
- Fixed: telling a partner or Alexia about your night out printed a big data table instead of the person's name (Fertile Ditz's womb tooltip reused the same temp name). Same clash fixed in 4 more scenes.

0.75.161
0.75.161: a partner who holds your cage key puts it back on at the start of a contract night if a pill had taken it off (and her lock's end date comes back with it). On a feminization night she leaves the cage on under the outfit, and says so. Matches Alexia Revenge Nights 0.28.161.

0.75.162
0.75.162: Breeding really means breeding. A partner who signed Breeding with you (or Children: yes) now begs you to finish inside every time, also when she's already pregnant, when R&C pregnancy is switched off, or when the game still thinks she's on the pill; no more 'pull out pull out' and no blow-up afterwards. A girl who asked you to finish inside doesn't get mad about it afterwards either. Her pregnancy roll now only happens when you actually finish inside (before, pulling out onto her body, face or tits could still get her pregnant). A lost pull-out roll (Male Effects) is an accident: she's worried and wants a pill, not furious.

0.75.163
- Version bump to match the set.

0.75.164
- Fixed: taking a girl home from the bar (or the club) could fill the walk-home screen with "Printing this expression may have trapped me in an infinite loop." The game checks every installed mod's "leaving the bar with her" step one inside the other, and with many mods installed the page ran past the game's nesting limit (our club check added to it). Each step, and the walk to her place, now starts as a fresh page, so the depth no longer piles up. Nothing about what happens changes.

0.75.165
- Fixed: the same page-inside-a-page problem after a pill in four scenes: the pill before Alexia's baby-making night, contract-night pills, a partner's pill from the Lover's Contract use menu, and a partner's sneak attack in your sleep. You now get a "..." under the change, then the scene.

0.75.166
- Fixed (player report): while you're dating Alexia, her morning chat no longer has her sighing "Sometimes I can't believe I'm still single", wishing for a boyfriend during yoga, or asking when you'll invite Hollis over. Dating her never told the game she was taken, so its own single-girl lines kept coming. Now, while you're together, she's taken for those chats (she picks one of her other topics) and for TV night with Hollis (she no longer comes down to flirt with him). Her real status comes straight back, so nothing else in the game changes, and it all returns to normal if you break up.

0.75.167
- Clone play fixed: calling her over while she's still the male you no longer always fails the attraction check ("he's busy tonight"). Her stand-in now gets her relationship row (girl partners' rows are "npc <id>", which was missed) and always says yes.
- Clone play / Blue stand-in man is now made with the game's own generator, so other mods (Phemale, FuckBuddies) can't turn him into a phemale "she" or swap in a different guy. Old stand-ins that came out phemale are remade.
- A short line before the call explains that her clone pill hasn't worn off, so it's "him" who picks up.

0.75.168
- Partners now react to Take Bruce Down (ARN): a worried text when Bruce hits back, relief when he leaves town, and a reaction by their nature if you keep Bree as your pet or put her to work (feminist and religious partners take it badly, kinky ones don't mind). Moves your relationship score a little. Switch: $RC_BD_ON.

0.75.169
- Changed (author's feedback): Alexia no longer asks to be your girlfriend right after Karma Night. She waits at least 3 days, and only asks at all if her grudge is low enough that she'd ask first (the Reckoning settings in Alexia Revenge Nights), so after a rough Karma Night she won't. Karma Night's new hit to her feelings also makes it rarer.

0.75.170
- Version bump to match ARN 0.28.170 (no changes).

0.75.171
- Fixed (player report): Alexia's mall date no longer opens with her waiting at your front door while you're already at the mall. If you're there, she finds you inside instead, and asking her to the mall from your phone while you're at the mall has her come meet you there. Her surprise "take me along" mall ask only happens when you're leaving for the mall.

0.75.172
- Version bump to match ARN 0.28.172 (no changes).

0.75.173
- Version bump to match ARN 0.28.173 (no changes).

0.75.174
- A partner using their own trigger word on you now gives ARN's attack moods (Dropped and Suggestible, or Floaty once you enjoy it).

0.75.175
- Version bump with the other three mods.

0.75.176
- Version bump only, to keep all four mods on matching versions with Alexia Revenge Nights 0.28.176.

0.75.177
- Version bump only, to keep all four mods on matching versions.

0.75.178
- Version bump only, to keep all four mods on matching versions with Alexia Revenge Nights 0.28.178.

0.75.179
- Cage checks and the contract cuck row read Alexia Revenge Nights' own copy of the Cucked / Get Caged cages (those scenes now live in Alexia Revenge Nights). Matching build with Alexia Revenge Nights 0.28.179.

0.75.180
Version bump to match Alexia Revenge Nights 0.28.180.

0.75.181
- Pegged checks now look for Alexia Revenge Nights' own copy of the Pegged scenes, and the contract help no longer says pegging needs PEGGED. Matching build with Alexia Revenge Nights 0.28.181.

0.75.182
Version bump to match Alexia Revenge Nights 0.28.182.

0.75.183
- Matching set 0.75.183 / 0.28.183.

0.75.184
Version bump to match Alexia Revenge Nights 0.28.184.

0.75.185
Planned contract nights now really happen (player report: a planned pegging night was skipped for other bedtime events):
- At bedtime on the planned day, the planned night starts first, ahead of other night events. Alexia comes to you as before, and a partner now comes over too (a text, then a knock, or they're already in bed if you live together), instead of waiting for you to find the link on the Night screen.
- If the planned night can't happen (a pill, a body change, Blue, a swap, the contract's own terms, a night in a cell, or things too raw between you), they text you to call it off, with the reason in the phone thread. No penalty. During the day this is checked as things change, so you hear about it before bedtime.
- If a night was taken by something outside your control before the planned night could start, the next-morning text is a rain check, not a complaint.
- A partner's planned row now comes before a row they were owed (the owed one waits for the next night).
- Two plans on the same night: the second one gets called off by text.

0.75.186
Bar chat fix (player report: "Printing this expression may have trapped me in an infinite loop" boxes among the bar girl buttons): the bar chat buttons from this mod (Someone Saw, What she is to you, Ask her to dance) now draw in a fresh layer, so they no longer hit the game's 50-level limit after a few clicks in a chat.

0.75.187
Partner "come over. right now." texts:
- Answer "On my way" the same evening or night and you're at their door about 2 seconds later, straight into it (it used to wait on the Night screen until you found it). Leaving once you're there (new "Actually, go home") costs the time slot and stings a little (-2).
- After an evening visit, Bed moves you on to the night properly.
- Pregnancy news texts no longer say "I'm coming over right now" when nobody comes.

0.75.188
- Matching build with Alexia Revenge Nights 0.28.188.

0.75.189
- Matching build with Alexia Revenge Nights 0.28.189.

0.75.190
- Matching build with Alexia Revenge Nights 0.28.190.

0.75.191
- Matching build with Alexia Revenge Nights 0.28.191.

0.75.192
- Contract pegging nights: with Alexia Revenge Nights 0.28.192, the first time a contract night has her go in, you get the first-time warning screen first (your excuse: you signed for it).

0.75.193
- Matching build with Alexia Revenge Nights 0.28.193.

0.75.194
- Matching build with Alexia Revenge Nights 0.28.194.

0.75.195
- Fix (player report): Candy Perfume / Pretty Little Secret / Candy Sissy never wore off. It now eases a stage after 14 days without the lace (the same setting as Alexia Revenge Nights' compulsion fade; 0 = never), and removing it with a cheat menu clears it instead of it coming straight back.

0.75.196
- Matching build with Alexia Revenge Nights 0.28.196.

0.75.197
- Version bump to match Alexia Revenge Nights 0.28.197 (a girlfriend with your key can now agree to take it off when you text her).

0.75.198
Version bump to match the set (no changes in this mod).

0.75.199
- Version bump to match the set (no changes in this mod).

0.75.200
- Version bump to match the set (no changes in this mod).

0.75.201
- Lover's Contract cage on you: when the time runs out it's now her call. By her nature (strict and bitchy girls more, kind ones less, more if you broke her rule while locked) she keeps the key and names a new time (one more day up to another week, at most twice), or she takes the key and unlocks you herself. Either way you get a notice and a text from her. Her unlock is marked as hers, so nobody thinks you escaped.
- She says how long when she locks you ("Just till morning.", "Three days.", "A week.").

0.75.202
- Matching build with Alexia Revenge Nights 0.28.202.

0.75.203
Version bump to match the set (no changes in this mod).

0.75.204
- Matching build with Phone System Expanded 0.75.204.

0.75.205
- Version bump to match the set (no changes in this mod).

0.75.206
Version kept in step with Alexia Revenge Nights 0.28.206 (no changes in this mod).

0.75.207
Version bump to match the set (no changes in this mod).

0.75.208
0.75.208: Mod Options trimmed. One tab, "💞 Relationships & Contracts", holds the main switches and ⚙️ Advanced (shown once you tick an ⚙️ Advanced box). No more "Detailed settings now live..." or "Nothing here yet" notes; the Export / Remember-my-options blurbs are hover hints; the "Other mods" version list only shows when one of our mods is out of date.

0.75.209
Version kept in step with Alexia Revenge Nights 0.28.209 (no changes in this mod).

0.75.210
0.75.210: version bump with Alexia Revenge Nights 0.28.210.

0.75.211
Version kept in step with Alexia Revenge Nights 0.28.211 (no changes in this mod).

0.75.212
0.75.212 (player feedback): new check "rc hy lc" tells other code whether a signed Lover's Contract lets a partner do a row to you (or you to them). Angry live-in mornings now follow it too: a partner whose contract doesn't let them put a headset, nanomachines or a trigger word on you (or who respects you / submits to you) won't.

0.75.213
0.75.213: version bump with Phone System Expanded 0.75.213 / Alexia Revenge Nights 0.28.213.

0.75.214
0.75.214: version bump with Crimes And Karma 0.75.214.

0.75.215
Night menu fix (player report: every Alexia button in the Love life box was "Printing this expression may have trapped me in an infinite loop", so a planned hypno night couldn't be started): the Love life and Alexia Revenge Nights boxes on the night screen now draw in a fresh layer, so they no longer hit the game's 50-level limit when the night screen is reached from deep inside another scene.
Slow burn made clearer (player question: does it count the other rows, or push them?):
- The Slow burn terms now say it plainly: Slow burn never adds a row and never pushes one you left unticked. It only paces rows you both already ticked. Rows done only to your partner, and rows not on its list (praise, breeding, seeing others, work), are never held back.
- The step help lists Hypno VR (step 2), says how many nights each step takes (4, then 9 more, score 40+), and that unticking One step at a time opens everything at once. Talk first says which rows need the talk.
- The Slow burn line in the Contracts app now lists what is waiting and why, e.g. "Waiting for now: Hypno VR (step 2), Harsh femdom (step 3)".
- Planning a night from the phone notes which signed rows Slow burn is still holding, and a planned night that has to wait now says when Slow burn is the reason.

0.75.216
Version kept in step with Alexia Revenge Nights 0.28.216 (no changes in this mod).

0.75.217
0.75.217 (player feedback): the mall date dress-up now follows the Feminization row. A partner only walks you past the men's section when the row runs onto you (its Who term) and "Out in public" is ticked. If the row is set to "On her", she hands YOU the bag and you dress her instead. Also: a partner who planned a night out with someone else no longer "spends it with Tyler" when she actually spent that evening or night with you (booty call, come over, date). Next morning she texts that she cancelled on him instead.

0.75.218
0.75.218: version bump with Crimes And Karma 0.75.218.

0.75.219
0.75.219: You really come in Alexia's bed nights now (player feedback). Her bed nights, Purple nights, make-a-baby night, shower scenes, doll nights, Alex nights and a caged partner going down on you all cleared your arousal without ever giving you an orgasm, so a Resistance pill never pushed back. They now use the game's own orgasm (counts, Resistance, frustration).

0.75.220
0.75.220: version bump with Alexia Revenge Nights 0.28.220 (Who Blue Who forced rematch).

0.75.221
0.75.221: version bump with Alexia Revenge Nights 0.28.221 (Good Girl disc line).

0.75.222
0.75.222: X-Fans and the Lover's Contract (player feedback: "X-Fans is allowed for both of us", yet Alexia's post was called a breach). Signing the "Filming (X-Fans)" row with no term picked used to count as "Private only", so posting was treated as breaking the contract. Now it counts as "X-Fans okay"; only picking "Private only" keeps videos off X-Fans (if both are ticked, Private only still wins). A breach that was already waiting for the morning is checked against the contract again and dropped if the contract now allows it. When it really is a breach, the scene says what the contract actually says (no cameras at all, or videos stay private).

0.75.223
0.75.223: Alexia's boyfriend "Let him in" scene credits him, not Alexia (same bug as the fuckbuddy one). Version bump with Phone System Expanded 0.75.223.

0.75.224
0.75.224: version bump with Crimes And Karma 0.75.224 (drunk-hookup fix).

0.75.225
0.75.225: Size queen's bull no longer shows up as "done to me, you on top" on your partner's (or Alexia's) side of the contract (player feedback). That "secretly wants to be the subby one" moment, and the crossed-out counter-terms, now only land on rows that really can go either way (pegging, caging, femdom, spanking and the like). Size queen's bull has fixed terms now: it's always done to you, and they book the bull and run the night, so the contract app and the sign page no longer offer Who / On top for it. Her small handwriting now says "in tiny letters" instead of "very small", so it doesn't read like a size joke.

0.75.226
0.75.226: version bump with Crimes & Karma 0.75.226.

0.75.227
0.75.227: version bump with Alexia Revenge Nights 0.28.227 (girlfriend cage fix).

0.75.228
Version bump with Phone System Expanded 0.75.228.

0.75.229
Version bump with Alexia Revenge Nights 0.28.229.

0.75.230
0.75.230: version bump with Alexia Revenge Nights 0.28.230 (lewd text orders).

0.75.231
0.75.231: version bump with Phone System Expanded 0.75.231 (Meet me at the club).

0.75.232
0.75.232: fixed the side panel when you take a girl home from the bar (player report: "the bar's image stays and screws up the right side panel"). The Broken Drum's logo and the day were drawn above her picture on the way out and stayed for the whole sex scene, pushing her name and meters down. The panel now shows just her, like the game's own. The club exit uses the same page and is cleaned up too.

0.75.233
0.75.233: version bump with Alexia Revenge Nights 0.28.233 (Nanomachines app).

0.75.234
0.75.234: the Contracts app works with the phone's new Back button: it closes an open row's terms, the pet names, the chastity page or the pill hard-nos first.

0.75.235
0.75.235: Built together with Alexia Revenge Nights 0.28.235 (Nanomachines app: a battery for every colony, picked changes with one Apply, new layout); what the app's history says when someone's dosed matches).

0.75.236
0.75.236: version bump with Phone System Expanded 0.75.236.

0.75.237
0.75.237: Contract-breach scene (player report). "The string ... isn't the same type of data as the number 0" showed where the text should be: the stats panel is drawn before the scene, and code in it that uses the same short temporary name replaced your partner's name with 0. The scene now keeps its own names, and so does every other scene in this mod that was built the same way (110 of them).

0.75.238
0.75.238: sex in a few bed scenes with Alexia, and the pegging and cage nights a partner draws, now counts in your sex stats, and for your firsts (needs Alexia Revenge Nights).

0.75.239
0.75.239 (player report: a partner on Blue who lives with you still got called over, came to the door and left in the morning): a girlfriend on Blue, or on Clone play, who lives with you is now treated as living with you. No phone call, no doorbell, the bed link says "to bed" and you wake up next to him (or to her, if the pill wore off overnight). The same goes for a boyfriend you live with: he no longer looks around your room like a guest, leaves his hoodie, or texts you "last night was fun". While she is on Blue, evenings and home links use his name and "he", his picture shows once, and "Lock her up" waits. A planned or owed contract night waits until the Blue wears off instead of being used up. The night menu no longer says you are alone when your partner is in bed.

0.75.240
0.75.240: version bump with Phone System Expanded 0.75.240.

0.75.241
0.75.241: version bump with Alexia Revenge Nights 0.28.241.

0.75.242
0.75.242 (player report: "after the sex, like duh i want you to stay the night"): at a Summer City Rentals home, a partner who lives with you, or who already stays the night, no longer asks after sex whether he may stay, no longer gets the guest morning with the note on the pillow, and no longer sets off the landlord's guest rule. That includes a girlfriend on Blue or Clone play. Picking a live-in boyfriend from "Invite guy over" now offers "Take him to bed" and drops "Ask to Stay Over". Real visitors still ask.

0.75.243
0.75.243: version bump with Phone System Expanded 0.75.243.

0.75.244
0.75.244: version bump with Phone System Expanded 0.75.244.

0.75.245
0.75.245: version bump with Phone System Expanded 0.75.245.

0.75.246
0.75.246: version bump with Phone System Expanded 0.75.246.

0.75.247
0.75.247: version bump with Alexia Revenge Nights 0.28.247.

0.75.249
0.75.249: version bump with Crimes And Karma 0.75.249.

0.75.250
0.75.250 (player report): Alexia's tab in the 📜 Contracts app no longer starts with a whole empty screen above her contract. Row terms, pill hard-nos and pet names also slide in at the top of the screen instead of below it.
