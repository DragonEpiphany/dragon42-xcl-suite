/* Bar Activities Expanded — back room poker engine.

   Lives in a mod .js rather than inline in a passage for two reasons: it is
   large, and keeping it here means the hand evaluator can be required and
   unit-tested outside the game, which is the one piece that must be provably
   correct. The passage layer mounts it and reads the result.

   Card codes match the base game's art at img/minigame/cards/<code>.png:
   rank 2-9, 0 for ten, then J Q K A, suffixed C D H S. */
(function () {
  "use strict";

  var RANKS = "23456789" + "0" + "JQKA";     // index + 2 == value, 0 is the ten
  var SUITS = "CDHS";

  function rankValue(ch) { return RANKS.indexOf(ch) + 2; }        // 2..14
  function cardRank(code) { return rankValue(code.charAt(0)); }
  function cardSuit(code) { return code.charAt(1); }

  function makeDeck() {
    var d = [];
    for (var s = 0; s < SUITS.length; s++) {
      for (var r = 0; r < RANKS.length; r++) { d.push(RANKS.charAt(r) + SUITS.charAt(s)); }
    }
    return d;
  }

  function shuffle(deck, rng) {
    var rand = rng || Math.random;
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    return deck;
  }

  // ---- hand evaluation -----------------------------------------------------
  // Returns { cat, tie, name } where a higher cat beats a lower one and, on a
  // tie, `tie` is compared element by element. Works on any 5..7 cards.
  var CAT_NAMES = ['High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight',
                   'Flush', 'Full house', 'Four of a kind', 'Straight flush'];

  function straightHigh(uniqueDesc) {
    // uniqueDesc: unique ranks, descending. Returns the high card of the best
    // straight, or 0. Handles the wheel (A-2-3-4-5), where the ace plays low.
    var v = uniqueDesc.slice();
    if (v.indexOf(14) >= 0 && v.indexOf(5) >= 0) { v = v.concat([1]); }
    var run = 1;
    for (var i = 1; i < v.length; i++) {
      if (v[i] === v[i - 1] - 1) {
        run++;
        if (run >= 5) { return v[i] + 4; }
      } else if (v[i] !== v[i - 1]) {
        run = 1;
      }
    }
    return 0;
  }

  function evaluate(cards) {
    var i;
    var byRank = {};          // rank -> count
    var bySuit = { C: [], D: [], H: [], S: [] };
    for (i = 0; i < cards.length; i++) {
      var r = cardRank(cards[i]);
      byRank[r] = (byRank[r] || 0) + 1;
      bySuit[cardSuit(cards[i])].push(r);
    }

    var ranksDesc = Object.keys(byRank).map(Number).sort(function (a, b) { return b - a; });

    // Every made hand is scored, then the best is returned. With exactly seven
    // cards a flush and a full house cannot coexist, so an early return on the
    // flush would happen to be safe — but only by accident of the card count,
    // so the candidates are compared properly instead.
    var candidates = [];

    // flush / straight flush
    var flushSuit = null;
    for (var s in bySuit) {
      if (bySuit[s].length >= 5) { flushSuit = s; break; }
    }
    if (flushSuit) {
      var fr = bySuit[flushSuit].slice().sort(function (a, b) { return b - a; });
      var uniqFr = fr.filter(function (v, idx) { return fr.indexOf(v) === idx; });
      var sfHigh = straightHigh(uniqFr);
      if (sfHigh) {
        candidates.push({ cat: 8, tie: [sfHigh], name: sfHigh === 14 ? 'Royal flush' : CAT_NAMES[8] });
      }
      candidates.push({ cat: 5, tie: fr.slice(0, 5), name: CAT_NAMES[5] });
    }

    var quad = null, trips = [], pairs = [];
    for (i = 0; i < ranksDesc.length; i++) {
      var c = byRank[ranksDesc[i]];
      if (c === 4) { quad = ranksDesc[i]; }
      else if (c === 3) { trips.push(ranksDesc[i]); }
      else if (c === 2) { pairs.push(ranksDesc[i]); }
    }

    if (quad !== null) {
      var kick = ranksDesc.filter(function (v) { return v !== quad; })[0];
      candidates.push({ cat: 7, tie: [quad, kick], name: CAT_NAMES[7] });
    }
    if (trips.length >= 1 && (pairs.length >= 1 || trips.length >= 2)) {
      // With two sets, the lower one plays as the pair — but a bare pair can
      // still outrank it, so take whichever is higher.
      var pairPart = trips.length >= 2
        ? Math.max(trips[1], pairs.length ? pairs[0] : 0)
        : pairs[0];
      candidates.push({ cat: 6, tie: [trips[0], pairPart], name: CAT_NAMES[6] });
    }

    var stHigh = straightHigh(ranksDesc);
    if (stHigh) { candidates.push({ cat: 4, tie: [stHigh], name: CAT_NAMES[4] }); }

    if (trips.length >= 1) {
      var tk = ranksDesc.filter(function (v) { return v !== trips[0]; }).slice(0, 2);
      candidates.push({ cat: 3, tie: [trips[0]].concat(tk), name: CAT_NAMES[3] });
    }
    if (pairs.length >= 2) {
      var hi = pairs[0], lo = pairs[1];
      var k2 = ranksDesc.filter(function (v) { return v !== hi && v !== lo; })[0];
      candidates.push({ cat: 2, tie: [hi, lo, k2], name: CAT_NAMES[2] });
    }
    if (pairs.length === 1) {
      var k3 = ranksDesc.filter(function (v) { return v !== pairs[0]; }).slice(0, 3);
      candidates.push({ cat: 1, tie: [pairs[0]].concat(k3), name: CAT_NAMES[1] });
    }
    candidates.push({ cat: 0, tie: ranksDesc.slice(0, 5), name: CAT_NAMES[0] });

    var best = candidates[0];
    for (i = 1; i < candidates.length; i++) {
      if (compare(candidates[i], best) > 0) { best = candidates[i]; }
    }
    return best;
  }

  // ---- plain English -------------------------------------------------------
  // "Pair" is not much help to somebody who does not play. Spell the hand out.
  var RANK_WORD = {
    2:'two', 3:'three', 4:'four', 5:'five', 6:'six', 7:'seven', 8:'eight',
    9:'nine', 10:'ten', 11:'jack', 12:'queen', 13:'king', 14:'ace'
  };
  var RANK_PLURAL = {
    2:'twos', 3:'threes', 4:'fours', 5:'fives', 6:'sixes', 7:'sevens', 8:'eights',
    9:'nines', 10:'tens', 11:'jacks', 12:'queens', 13:'kings', 14:'aces'
  };
  function word(r) { return RANK_WORD[r] || String(r); }
  function plural(r) { return RANK_PLURAL[r] || (String(r) + 's'); }

  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  function describe(h) {
    if (!h) { return ''; }
    var t = h.tie || [];
    switch (h.cat) {
      case 8: return h.name === 'Royal flush' ? 'Royal flush'
                                              : 'Straight flush, ' + word(t[0]) + ' high';
      case 7: return 'Four of a kind, ' + plural(t[0]);
      case 6: return 'Full house, ' + plural(t[0]) + ' over ' + plural(t[1]);
      case 5: return 'Flush, ' + word(t[0]) + ' high';
      case 4: return 'Straight, ' + word(t[0]) + ' high';
      case 3: return 'Three of a kind, ' + plural(t[0]);
      case 2: return 'Two pair, ' + plural(t[0]) + ' and ' + plural(t[1]);
      case 1: return 'Pair of ' + plural(t[0]);
      // Capitalised to match every other category: "King high", not "king high".
      default: return cap(word(t[0])) + ' high';
    }
  }

  // "wins with pair" reads wrong. Categories that name a single thing take
  // an article; the ones that are already plural or a count do not.
  var NEEDS_ARTICLE = { 1: true, 4: true, 5: true, 6: true, 8: true };
  function describeWithArticle(h) {
    if (!h) { return ''; }
    var d = describe(h);
    if (!d) { return ''; }
    d = d.charAt(0).toLowerCase() + d.slice(1);
    return (NEEDS_ARTICLE[h.cat] ? 'a ' : '') + d;
  }

  // > 0 if a beats b, < 0 if b beats a, 0 for a genuine split
  function compare(a, b) {
    if (a.cat !== b.cat) { return a.cat - b.cat; }
    var n = Math.max(a.tie.length, b.tie.length);
    for (var i = 0; i < n; i++) {
      var x = a.tie[i] || 0, y = b.tie[i] || 0;
      if (x !== y) { return x - y; }
    }
    return 0;
  }

  // ---- pots ----------------------------------------------------------------
  // Build main and side pots from each player's committed chips. Returns a
  // list of { amount, eligible: [seatIndex...] }, smallest all-in first.
  function buildPots(committed, folded) {
    var levels = [];
    var i;
    for (i = 0; i < committed.length; i++) {
      if (committed[i] > 0 && levels.indexOf(committed[i]) < 0) { levels.push(committed[i]); }
    }
    levels.sort(function (a, b) { return a - b; });

    var pots = [], prev = 0;
    for (var L = 0; L < levels.length; L++) {
      var cap = levels[L], amount = 0, eligible = [];
      for (i = 0; i < committed.length; i++) {
        var share = Math.max(0, Math.min(committed[i], cap) - prev);
        amount += share;
        if (committed[i] >= cap && !folded[i]) { eligible.push(i); }
      }
      if (amount > 0) { pots.push({ amount: amount, eligible: eligible }); }
      prev = cap;
    }
    return pots;
  }

  // Award pots to the best eligible hands, splitting where tied. Returns an
  // array of chips won per seat.
  function settle(pots, hands, folded) {
    var won = [];
    var i, p;
    for (i = 0; i < hands.length; i++) { won.push(0); }
    for (p = 0; p < pots.length; p++) {
      var pot = pots[p];
      var live = pot.eligible.filter(function (s) { return !folded[s] && hands[s]; });
      if (!live.length) { continue; }
      var best = null, winners = [];
      for (i = 0; i < live.length; i++) {
        var h = hands[live[i]];
        if (best === null) { best = h; winners = [live[i]]; }
        else {
          var c = compare(h, best);
          if (c > 0) { best = h; winners = [live[i]]; }
          else if (c === 0) { winners.push(live[i]); }
        }
      }
      var each = Math.floor(pot.amount / winners.length);
      var remainder = pot.amount - each * winners.length;
      for (i = 0; i < winners.length; i++) {
        won[winners[i]] += each + (i < remainder ? 1 : 0);   // odd chip left to right
      }
    }
    return won;
  }

  // ---- table engine --------------------------------------------------------
  // The state is a plain JSON-serialisable object so it can be parked in a
  // Harlowe variable and survive a save/reload mid-session. Nothing in here
  // touches the DOM; the passage layer renders it and calls back in.

  var STAGES = ['preflop', 'flop', 'turn', 'river', 'showdown'];

  // Blinds climb so a session cannot run forever. 25 big blinds at the start.
  function blindsFor(buyIn, handNo) {
    var base = Math.max(1, Math.round(buyIn / 25));
    var step = Math.floor(handNo / 8);                 // +50% every eight hands
    var bb = Math.max(1, Math.round(base * Math.pow(1.5, step)));
    return { bb: bb, sb: Math.max(1, Math.floor(bb / 2)) };
  }

  function newSession(seats, buyIn, seed) {
    return {
      buyIn: buyIn,
      seed: (seed || 1) >>> 0,
      handNo: 0,
      button: seats.length - 1,      // so the player (seat 0) is first big blind
      seats: seats.map(function (s) {
        return {
          id: s.id, name: s.name, kind: s.kind,
          personality: s.personality || 'default',
          // Carried through explicitly. This rebuilds the seat rather than
          // spreading it, so anything the caller attached and is not named
          // here is silently dropped - which is how `fam` went missing and
          // made every opponent unreadable.
          fam: Number(s.fam) || 0,
          chips: buyIn,
          stripped: false, out: false,
          hole: [], folded: false, allIn: false,
          committed: 0, total: 0, hasActed: false,
          lastAction: '',
          // How often this seat bets when it could. Accumulated across the
          // whole session, deliberately: it is a read, and a read needs
          // history. This is tracked for the player too, so the table starts
          // to notice somebody who bets every single hand.
          aggN: 0, aggOpps: 0
        };
      }),
      board: [], deck: [], pot: 0,
      stage: 'preflop', currentBet: 0, minRaise: 0, toAct: -1,
      bb: 0, sb: 0, aggressor: -1,
      log: [], lastResult: null
    };
  }

  // Deterministic RNG carried in the state, so a reloaded session continues the
  // same way it would have and a failing simulation can be replayed.
  // The obvious LCG here was broken: seed * 1103515245 overflows 2^53, so the
  // double silently drops the low bits and every seed came back a multiple of
  // 512. Measured period was 15,820 values, not 2^31 - and equity() burns
  // thousands of randoms per decision, so the deck RNG lapped itself inside a
  // single hand and could deal the same shuffle twice. mulberry32 uses
  // Math.imul, which is exact in 32 bits, and has a full 2^32 period. State is
  // still one integer, so saved sessions carry across unchanged.
  function nextRand(st) {
    st.seed = (st.seed + 0x6D2B79F5) | 0;
    var t = st.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function liveSeats(st) {   // still in the hand
    return st.seats.filter(function (s) { return !s.out && !s.folded; });
  }
  function actingSeats(st) { // still in the hand and able to bet
    return st.seats.filter(function (s) { return !s.out && !s.folded && !s.allIn; });
  }
  function seatedSeats(st) { // still in the tournament
    return st.seats.filter(function (s) { return !s.out; });
  }

  function nextOccupied(st, from, pred) {
    for (var n = 1; n <= st.seats.length; n++) {
      var i = (from + n) % st.seats.length;
      if (pred(st.seats[i], i)) { return i; }
    }
    return -1;
  }

  function postBlind(st, seatIdx, amount) {
    var s = st.seats[seatIdx];
    var put = Math.min(amount, s.chips);
    s.chips -= put; s.committed += put; s.total += put; st.pot += put;
    if (s.chips === 0) { s.allIn = true; }
    return put;
  }

  function startHand(st) {
    var i;
    var alive = seatedSeats(st);
    if (alive.length < 2) { return false; }

    st.handNo++;
    var b = blindsFor(st.buyIn, st.handNo);
    st.bb = b.bb; st.sb = b.sb;

    st.deck = shuffle(makeDeck(), function () { return nextRand(st); });
    st.board = []; st.pot = 0; st.stage = 'preflop';
    st.currentBet = 0; st.minRaise = st.bb; st.lastResult = null; st.log = [];
    st.aggressor = -1;

    for (i = 0; i < st.seats.length; i++) {
      var s = st.seats[i];
      s.hole = []; s.folded = s.out; s.allIn = false;
      s.committed = 0; s.total = 0; s.hasActed = false; s.lastAction = '';
      s.busted = false;      // cleared here, or a strip re-buy carries it back in
    }

    st.button = nextOccupied(st, st.button, function (s) { return !s.out; });
    var sbIdx, bbIdx;
    if (alive.length === 2) {
      sbIdx = st.button;                                     // heads-up: button posts small
      bbIdx = nextOccupied(st, st.button, function (s) { return !s.out; });
    } else {
      sbIdx = nextOccupied(st, st.button, function (s) { return !s.out; });
      bbIdx = nextOccupied(st, sbIdx, function (s) { return !s.out; });
    }
    postBlind(st, sbIdx, st.sb);
    postBlind(st, bbIdx, st.bb);
    st.currentBet = st.bb;
    st.bbIdx = bbIdx;

    for (i = 0; i < st.seats.length; i++) {
      if (!st.seats[i].out) { st.seats[i].hole = [st.deck.pop(), st.deck.pop()]; }
    }

    st.toAct = nextOccupied(st, bbIdx, function (s) { return !s.out && !s.allIn; });
    if (actingSeats(st).length <= 1) { st.toAct = -1; }
    return true;
  }

  function legalActions(st) {
    if (st.toAct < 0) { return null; }
    var s = st.seats[st.toAct];
    var owed = st.currentBet - s.committed;
    var canRaise = s.chips > owed && actingSeats(st).length > 1;
    // A raise must be at least the previous raise size, unless that would put
    // the player all-in for less.
    var minTo = st.currentBet + st.minRaise;
    var maxTo = s.committed + s.chips;
    return {
      seat: st.toAct,
      owed: Math.min(owed, s.chips),
      canCheck: owed <= 0,
      canCall: owed > 0,
      canFold: true,
      canRaise: canRaise,
      minRaiseTo: Math.min(minTo, maxTo),
      maxRaiseTo: maxTo,
      isAllInCall: owed >= s.chips
    };
  }

  // action: 'fold' | 'check' | 'call' | 'raise' (amount = total to put in front)
  function applyAction(st, action, amount) {
    var idx = st.toAct;
    if (idx < 0) { return false; }
    var s = st.seats[idx];
    var owed = st.currentBet - s.committed;

    if (action === 'fold') {
      s.folded = true; s.lastAction = 'Fold';
    } else if (action === 'check' && owed <= 0) {
      s.lastAction = 'Check';
    } else if (action === 'call' || (action === 'check' && owed > 0)) {
      var put = Math.min(owed, s.chips);
      s.chips -= put; s.committed += put; s.total += put; st.pot += put;
      if (s.chips === 0) { s.allIn = true; }
      s.lastAction = put === 0 ? 'Check' : (s.allIn ? 'All in' : 'Call');
    } else if (action === 'raise') {
      var to = Math.max(amount, st.currentBet);
      to = Math.min(to, s.committed + s.chips);
      var add = to - s.committed;
      s.chips -= add; s.committed += add; s.total += add; st.pot += add;
      if (s.chips === 0) { s.allIn = true; }
      var raiseBy = to - st.currentBet;
      if (raiseBy > 0) {
        // Only a full raise reopens the betting.
        if (raiseBy >= st.minRaise) {
          for (var j = 0; j < st.seats.length; j++) {
            if (j !== idx && !st.seats[j].out && !st.seats[j].folded) { st.seats[j].hasActed = false; }
          }
          st.minRaise = raiseBy;
        }
        st.currentBet = to;
      }
      s.lastAction = s.allIn ? 'All in' : (owed > 0 ? 'Raise' : 'Bet');
      if (raiseBy > 0) { st.aggressor = idx; }
    } else {
      return false;
    }

    // Every call through here is a voluntary decision, so it is one data point
    // on how often this seat applies pressure. Blinds go through postBlind and
    // are correctly not counted.
    s.aggOpps = (s.aggOpps || 0) + 1;
    if (action === 'raise') { s.aggN = (s.aggN || 0) + 1; }

    s.hasActed = true;
    st.log.push(s.name + ': ' + s.lastAction);
    advance(st);
    return true;
  }

  function roundComplete(st) {
    var act = actingSeats(st);
    if (liveSeats(st).length <= 1) { return true; }
    if (act.length === 0) { return true; }
    // One player left to act with everyone else all-in still gets the option,
    // but only if they owe something or have not acted.
    for (var i = 0; i < act.length; i++) {
      if (!act[i].hasActed || act[i].committed !== st.currentBet) { return false; }
    }
    return true;
  }

  function advance(st) {
    if (liveSeats(st).length <= 1) { st.stage = 'showdown'; st.toAct = -1; return; }

    if (!roundComplete(st)) {
      st.toAct = nextOccupied(st, st.toAct, function (s) {
        return !s.out && !s.folded && !s.allIn;
      });
      return;
    }
    nextStreet(st);
  }

  function nextStreet(st) {
    var i;
    for (i = 0; i < st.seats.length; i++) { st.seats[i].committed = 0; st.seats[i].hasActed = false; }
    st.currentBet = 0; st.minRaise = st.bb; st.aggressor = -1;

    if (st.stage === 'preflop') { st.stage = 'flop'; st.board.push(st.deck.pop(), st.deck.pop(), st.deck.pop()); }
    else if (st.stage === 'flop') { st.stage = 'turn'; st.board.push(st.deck.pop()); }
    else if (st.stage === 'turn') { st.stage = 'river'; st.board.push(st.deck.pop()); }
    else { st.stage = 'showdown'; st.toAct = -1; return; }

    if (actingSeats(st).length <= 1) {   // everyone all-in: run the board out
      st.toAct = -1;
      nextStreet(st);
      return;
    }
    st.toAct = nextOccupied(st, st.button, function (s) { return !s.out && !s.folded && !s.allIn; });
  }

  // Settle the hand, move chips, mark knockouts. Returns a result summary.
  function finishHand(st) {
    while (st.stage !== 'showdown') { nextStreet(st); }

    var committed = st.seats.map(function (s) { return s.total; });
    var folded = st.seats.map(function (s) { return s.folded || s.out; });
    var hands = st.seats.map(function (s) {
      return (s.folded || s.out) ? null : evaluate(s.hole.concat(st.board));
    });
    var pots = buildPots(committed, folded);
    var won = settle(pots, hands, folded);

    var i, summary = { winners: [], hands: [], pot: st.pot, showdown: liveSeats(st).length > 1 };
    for (i = 0; i < st.seats.length; i++) {
      st.seats[i].chips += won[i];
      if (won[i] > 0) { summary.winners.push({ seat: i, name: st.seats[i].name, amount: won[i], hand: hands[i] }); }
      summary.hands.push(hands[i]);
    }
    // Knockouts. A player with no chips is out unless they can still strip.
    for (i = 0; i < st.seats.length; i++) {
      var s = st.seats[i];
      if (!s.out && s.chips <= 0) { s.busted = true; }
    }
    st.lastResult = summary;
    return summary;
  }

  // ---- opponent play -------------------------------------------------------
  // Equity by rollout: fill in the unseen cards at random and see how often the
  // hand wins. Slower than a lookup table but it handles every board texture
  // without a pile of special cases, and a few hundred samples is plenty to
  // separate "good" from "bad" — which is all the personalities need.
  function equity(hole, board, nOpp, samples, rand, dead) {
    var deck = makeDeck();
    var used = {};
    var i, j;
    var seen = hole.concat(board).concat(dead || []);
    for (i = 0; i < seen.length; i++) { used[seen[i]] = true; }
    deck = deck.filter(function (c) { return !used[c]; });

    var wins = 0, ties = 0;
    for (var s = 0; s < samples; s++) {
      var pool = deck.slice();
      for (i = pool.length - 1; i > 0; i--) {
        j = Math.floor(rand() * (i + 1));
        var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
      }
      var p = 0;
      var fullBoard = board.slice();
      while (fullBoard.length < 5) { fullBoard.push(pool[p++]); }
      var mine = evaluate(hole.concat(fullBoard));
      var best = 0, tied = 1;
      for (var o = 0; o < nOpp; o++) {
        var theirs = evaluate([pool[p++], pool[p++]].concat(fullBoard));
        var c = compare(theirs, mine);
        if (c > 0) { best = 1; break; }
        if (c === 0) { tied++; }
      }
      if (best === 0) { if (tied > 1) { ties += 1 / tied; } else { wins++; } }
    }
    return (wins + ties) / samples;
  }

  // How each seat plays. tight = fold threshold, aggro = raise threshold,
  // bluff = chance to fire with nothing, station = reluctance to ever fold.
  var PERSONALITIES = {
    dredd:     { tight: 0.52, aggro: 0.68, bluff: 0.06, station: 0.00, sizing: 0.75 },
    bruce:     { tight: 0.34, aggro: 0.52, bluff: 0.26, station: 0.20, sizing: 1.00 },
    bimbo:     { tight: 0.10, aggro: 0.82, bluff: 0.02, station: 0.75, sizing: 0.50 },
    nerdy:     { tight: 0.50, aggro: 0.66, bluff: 0.04, station: 0.00, sizing: 0.66 },
    bitch:     { tight: 0.40, aggro: 0.58, bluff: 0.30, station: 0.10, sizing: 0.90 },
    sporty:    { tight: 0.44, aggro: 0.60, bluff: 0.16, station: 0.10, sizing: 0.80 },
    feminist:  { tight: 0.46, aggro: 0.62, bluff: 0.14, station: 0.05, sizing: 0.75 },
    kind:      { tight: 0.42, aggro: 0.70, bluff: 0.05, station: 0.30, sizing: 0.55 },
    religious: { tight: 0.55, aggro: 0.74, bluff: 0.02, station: 0.15, sizing: 0.50 },
    'default': { tight: 0.44, aggro: 0.64, bluff: 0.12, station: 0.15, sizing: 0.70 }
  };

  function aiAction(st, samples) {
    var idx = st.toAct;
    var s = st.seats[idx];
    var pz = PERSONALITIES[s.personality] || PERSONALITIES['default'];
    var la = legalActions(st);
    var rand = function () { return nextRand(st); };

    var nOpp = Math.max(1, liveSeats(st).length - 1);
    var eq = equity(s.hole, st.board, nOpp, samples || 160, rand);

    // `eq` is the chance of beating the WHOLE field, so it shrinks as the table
    // grows: four-handed the median hand is 0.234 and the 99th percentile is
    // 0.555. The personality thresholds below (tight 0.44, aggro 0.64) were
    // written on a heads-up scale, so four-handed NOTHING ever reached `aggro`
    // - measured at 0.0% - and the opponents could not raise for value at all.
    // That is the "it just mirrors me" everybody felt.
    // Fix: convert field equity to the equivalent one-on-one strength. In odds
    // form your heads-up odds are nOpp times your odds against the field, which
    // rearranges to this. Checked against measured heads-up equity at the 75th,
    // 90th and 99th percentiles and it lands within 0.012 at every table size.
    var hs = nOpp <= 1 ? eq : (eq * nOpp) / (eq * nOpp + 1 - eq);

    // The tell. A player sitting there with no clothes on is easier to read,
    // and it gets worse the longer they sit. `st.tell` is the chance this
    // opponent sees through them on any given decision: when it lands they
    // play against the player's ACTUAL strength rather than their own guess,
    // folding to a real hand and punishing a weak one.
    var read = 0;
    if (st.tell > 0 && rand() < st.tell) {
      var pc = st.seats[0];
      if (pc && !pc.folded && !pc.out && pc.hole && pc.hole.length) {
        var pcEq = equity(pc.hole, st.board, 1, Math.max(60, Math.round((samples || 160) / 2)), rand);
        read = pcEq - 0.5;          // > 0 means the player is genuinely strong
      }
    }

    // Drink makes them looser and worse, matching the rest of the mod.
    var drunk = (s.drunk || 0);
    var tight = pz.tight - drunk * 0.10;
    var aggro = pz.aggro - drunk * 0.08;
    var bluff = pz.bluff + drunk * 0.10;

    // A successful read moves the thresholds rather than the hand. `tight` is
    // the fold threshold and `aggro` the raise threshold, so BOTH rise when the
    // player is strong (fold away, stop building the pot) and BOTH fall when
    // the player is weak (fight for it, punish them). Getting these signs the
    // wrong way round would make the read actively help the player.
    var bluffWindow = tight * 0.6;   // captured BEFORE the read widens `tight`
    tight = tight + read * 0.55;
    aggro = aggro + read * 0.45;
    // Nobody bluffs at a hand they can see is good. Without this the raised
    // fold threshold also widened the bluffing window, and reading a monster
    // made them fire at it MORE often - measured, not theorised.
    bluff = Math.max(0, bluff - Math.max(0, read) * 0.9);

    var potOdds = la.owed > 0 ? la.owed / (st.pot + la.owed) : 0;
    var bluffing = rand() < bluff;

    // Opening a checked pot is a different decision from raising into a bet:
    // it is cheaper, it can win the pot uncontested, and it does not need a
    // hand that beats a betting range. So it uses a lower bar than `aggro`.
    // It is still hand-driven though - an earlier pass let them probe on a
    // coin flip, and betting at random is worse than never betting, because a
    // patient player just calls it down.
    if (la.owed <= 0 && la.canRaise && (hs >= aggro - 0.12 || rand() < bluff * 0.8)) {
      var probe = st.currentBet + Math.max(st.bb, Math.round(st.pot * pz.sizing * 0.7));
      probe = Math.min(Math.max(probe, la.minRaiseTo), la.maxRaiseTo);
      return { action: 'raise', amount: probe };
    }

    if (hs >= aggro || (bluffing && hs < bluffWindow)) {
      if (la.canRaise) {
        var target = st.currentBet + Math.max(st.bb, Math.round(st.pot * pz.sizing));
        target = Math.max(target, la.minRaiseTo);
        target = Math.min(target, la.maxRaiseTo);
        return { action: 'raise', amount: target };
      }
      return { action: la.canCall ? 'call' : 'check' };
    }
    if (la.canCheck) { return { action: 'check' }; }

    // Facing a bet. equity() measures against RANDOM opponents, but somebody
    // who has put money in does not hold a random hand, so calling on raw pot
    // odds means paying off every value bet at the table. Measured: they folded
    // to a bet 13.5% of the time, and a "premium hands only" player beat them
    // for 35% of a four-way table.
    // The correction is a read on how often that seat actually bets. Somebody
    // firing at every pot has a weak range and gets called down; somebody who
    // has hardly bet all night is believed. Blended toward a 0.30 prior so it
    // does not overreact to the first two hands.
    var respect = 1;
    if (st.aggressor >= 0 && st.aggressor !== idx) {
      var ag = st.seats[st.aggressor];
      var freq = ((ag.aggN || 0) + 0.30 * 10) / ((ag.aggOpps || 0) + 10);
      // The floor here is the difficulty dial for the whole table: it is how
      // much a bet is believed by default. Swept in tests/ai-sweep.js, 220
      // sessions per value. 0.70 left a premium-hands-only player beating the
      // table for 30%; 0.62 closes that to 24% and still punishes a bully and
      // a calling station. Lower makes the table harder across the board.
      respect = 0.62 + Math.min(0.75, freq) * 0.95;
    }
    // Size matters on top of that. A big bet needs a better hand than a poke.
    respect *= 1 - Math.min(0.28, (la.owed / Math.max(st.bb, st.pot)) * 0.30);
    // A landed read beats any inference from betting frequency, because it is
    // not a guess about a range - it is the player's actual hand. It has to be
    // applied HERE and not only to `tight`, or it never reaches the decision:
    // folding is now gated on price first, and the read never touched price.
    if (read !== 0 && idx !== 0) { respect *= Math.max(0.35, 1 - read * 1.1); }
    // A station ignores most of this, which is what makes them a station.
    respect = respect + (1 - respect) * pz.station;

    if (eq * respect >= potOdds) { return { action: 'call' }; }
    // A hand above the fold threshold is worth a cheap call and nothing more.
    // The old code called on strength at ANY price, which meant an overbet got
    // paid off by a marginal holding and made aggression free against them.
    // The price a marginal hand will pay. A station will pay almost any price,
    // which is the whole point of one: without this the gate flattened every
    // personality into the same disciplined folder and the bimbo stopped being
    // a bimbo.
    if (hs * respect >= tight && potOdds <= 0.4 + pz.station * 0.5) { return { action: 'call' }; }
    if (rand() < pz.station * 0.35) { return { action: 'call' }; }
    return { action: 'fold' };
  }

  var api = {
    RANKS: RANKS,
    SUITS: SUITS,
    makeDeck: makeDeck,
    shuffle: shuffle,
    cardRank: cardRank,
    cardSuit: cardSuit,
    evaluate: evaluate,
    describe: describe,
    describeWithArticle: describeWithArticle,
    compare: compare,
    buildPots: buildPots,
    settle: settle,
    STAGES: STAGES,
    PERSONALITIES: PERSONALITIES,
    blindsFor: blindsFor,
    newSession: newSession,
    startHand: startHand,
    legalActions: legalActions,
    applyAction: applyAction,
    finishHand: finishHand,
    liveSeats: liveSeats,
    actingSeats: actingSeats,
    seatedSeats: seatedSeats,
    equity: equity,
    aiAction: aiAction
  };

  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  if (typeof window !== "undefined") {
    window.GE = window.GE || {};
    window.GE.baePoker = window.GE.baePoker || {};
    for (var k in api) { window.GE.baePoker[k] = api[k]; }
  }
})();
