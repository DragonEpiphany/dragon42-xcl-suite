RELATIONSHIPS & CONTRACTS  v0.74.173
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
0.74.151: Clone play (the old Role play row) now works the way it was meant to (Colby): Alexia takes a clone pill of the male you and you take one of her (Alexia Anders player mod). It runs the clone-pill night from Alexia Revenge Nights, so her pictures show your face for as long as the pill lasts. Female PC, no Alexia Anders mod, or a clone night in the last 5 days: she writes you characters on index cards instead.

0.74.152
0.74.152: Clone play for partners (Colby). New partner contract row "Clone play": your partner takes a clone pill and becomes the male you. With a guy, you stay a girl (or he hands you a Basic if you're a guy). With a girl, you take a clone pill of her: a real New-U body if one with her id is installed, otherwise a Basic plus her face on your portrait. Their portrait (and yours) shows the new face until the pills wear off the next day.

0.74.153
0.74.153: version bump with ARN.

0.74.154
0.74.154: Clone play finds your male face the way the game does when a pill wears off ($character's "real id" when your real gender is male), instead of guessing from saved outfits.

0.74.155
0.74.155: version bump with ARN.

0.74.156
0.74.156: Clone Wars support (Colby). With Clone Wars installed, a partner on a Clone play pill is really changed for the night, not just their picture: R&C checks out a copy of their NPC record through Clone Wars (your male face, male, your size), held in the room where it happens, and checks it back in when the pills wear off. Anything that happened while they were changed (relationship and new events) is kept. Without Clone Wars, the picture swap still works as before. Turn off with $RC_CW_ON. R&C now loads after Clone Wars.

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
0.74.167 (Colby): when Alexia is on Blue (Alex), she now shows male Alexia's own portraits, matched to her mood (angry, pissed, confused, disgusted, happy, sad, sadistic, shocked, smile, surprised, and a baseline for everything else), instead of the Purple full-body picture. Also used for the Blue reveal, the date and Alex in the game's own bedroom scene.

0.74.168
0.74.168 (Colby): marrying Alexia earns the new achievement "Sister-Wife".

0.74.169
0.74.169 (Colby): 12 new achievements, all hidden until earned: Mrs. & Mrs. (marry a partner while you're both girls), 'Til Debt Do Us Part (get divorced), Baby Factory (three babies with your partners), Kept (a partner covers your rent four weeks running), Open Book (tell a partner every detail of a hookup in person), Left Hanging (get left tied up and wait it out), Footrest (five femdom mornings at a partner's feet), Delete That (get a partner to delete a video of you), Teacher's Pet (sign a Lover's Contract with every row checked), Blue Monday (take Blue Alex to bed), Gateway Approved (win over a partner's whole friend group), Every Box Ticked (see every contract row play out at least once).

0.74.170
0.74.170 (player feedback): a forbidden contract row is really forbidden now, starting with X-Fans. If your signed Lover's Contract with a partner (or Alexia) doesn't agree on Filming, they won't let you film them during sex (X-Fans' own 'Ask permission to film' says permission denied) and they won't post on X-Fans themselves. If Filming is agreed but Private only (or X-Fans not okay), you can film but not post: uploading a clip of them stops you first. There's a small chance the rule gets broken anyway: they give in to filming (more likely when you're the one in charge and things are good), or they post anyway (more likely when they're in charge or things are rocky), or you post anyway. The next morning comes the fallout: if they broke it, put them over your knee, make them take it down, or let it go; if you broke it, a punishment spanking when they're not the submissive one, or a hurt fight when they are. Each broken rule costs relationship score.

0.74.171
0.74.171: version bump with PSE.

0.74.172
0.74.172: version bump with C&K.

0.74.173
0.74.173 (Colby): Summer City Rentals. A partner who moved in with you pays half of your rental's actual weekly rent on payday. Living at their place while you still hold a Summer City lease, your half of their rent is halved again (they text you about it). Alexia, as your girlfriend living with you in a rental, chips in half the rent once a week (joint account, or her allowance). $RC_SCR_ON. Who Blue who: a partner whose X-Change went permanent with the pregnancy gets Who Blue who's lines in the pregnancy call and stays a woman for good.
