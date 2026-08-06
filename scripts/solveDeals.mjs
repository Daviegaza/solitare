// Offline Klondike solver — finds candidate seeds that are provably winnable
// (a full-knowledge/"thoughtful" winning line exists), then ships only those
// seeds to the client. Mirrors src/engine/deck/create.ts, dealer.ts and
// rules/validation.ts bit-for-bit so a seed produces the identical deal in-app.

const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const RANK_ORDER = RANKS;
const SUIT_COLORS = { hearts: 'red', diamonds: 'red', clubs: 'black', spades: 'black' };
const SUIT_LETTER = { hearts: 'H', diamonds: 'D', clubs: 'C', spades: 'S' };

function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank, color: SUIT_COLORS[suit], faceUp: false });
    }
  }
  return deck;
}

function hashSeed(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  }
  return Math.abs(h) || 1;
}

function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle(deck, seed) {
  const shuffled = deck.map((c) => ({ ...c }));
  const prng = mulberry32(hashSeed(seed));
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function dealGame(deck, seed) {
  const cards = seededShuffle(deck, seed);
  const tableau = [];
  let cardIndex = 0;
  for (let col = 0; col < 7; col++) {
    const column = [];
    for (let row = 0; row <= col; row++) {
      const card = cards[cardIndex++];
      card.faceUp = row === col;
      column.push(card);
    }
    tableau.push(column);
  }
  const stock = cards.slice(cardIndex);
  const foundations = { hearts: 0, diamonds: 0, clubs: 0, spades: 0 }; // top rank index + 1 (0 = empty)
  return { tableau, foundations, stock, waste: [] };
}

function rankIdx(rank) { return RANK_ORDER.indexOf(rank); }

function cardToken(c) {
  return `${SUIT_LETTER[c.suit]}${c.rank}${c.faceUp ? 'u' : 'd'}`;
}

function stateKey(state) {
  const t = state.tableau.map((col) => col.map(cardToken).join(',')).join(';');
  const f = SUITS.map((s) => state.foundations[s]).join(',');
  const st = state.stock.map(cardToken).join(',');
  const w = state.waste.map(cardToken).join(',');
  return `${t}|${f}|${st}|${w}|${state.recycles}`;
}

function isWon(state) {
  return SUITS.every((s) => state.foundations[s] === 13);
}

function cloneState(state) {
  return {
    tableau: state.tableau.map((col) => col.map((c) => ({ ...c }))),
    foundations: { ...state.foundations },
    stock: state.stock.map((c) => ({ ...c })),
    waste: state.waste.map((c) => ({ ...c })),
    recycles: state.recycles,
  };
}

function canMoveToFoundation(card, foundations) {
  const top = foundations[card.suit];
  return rankIdx(card.rank) === top; // top is count of cards placed = next expected rank index
}

function movableSequence(col, fromIndex) {
  const faceUpStart = col.findIndex((c) => c.faceUp);
  if (faceUpStart === -1 || fromIndex < faceUpStart) return null;
  const seq = col.slice(fromIndex);
  for (let i = 0; i < seq.length - 1; i++) {
    if (rankIdx(seq[i].rank) - rankIdx(seq[i + 1].rank) !== 1) return null;
    if (seq[i].color === seq[i + 1].color) return null;
  }
  return seq;
}

function canPlaceOnTableau(movingCard, destCol) {
  if (destCol.length === 0) return movingCard.rank === 'K';
  const top = destCol[destCol.length - 1];
  if (!top.faceUp) return false;
  return rankIdx(top.rank) - rankIdx(movingCard.rank) === 1 && top.color !== movingCard.color;
}

const MAX_RECYCLES = 6;
const DRAW_COUNT = { 'draw-one': 1, 'draw-three': 3 };

/** Generate legal moves from a state, roughly ordered best-first. */
function generateMoves(state, drawMode) {
  const moves = [];

  // Tableau -> foundation / tableau
  for (let ci = 0; ci < 7; ci++) {
    const col = state.tableau[ci];
    const faceUpStart = col.findIndex((c) => c.faceUp);
    if (faceUpStart === -1) continue;
    for (let idx = faceUpStart; idx < col.length; idx++) {
      const seq = movableSequence(col, idx);
      if (!seq) continue;
      const head = seq[0];
      if (seq.length === 1 && canMoveToFoundation(head, state.foundations)) {
        moves.push({ type: 'tf', ci, idx, priority: 0 });
      }
      for (let di = 0; di < 7; di++) {
        if (di === ci) continue;
        if (canPlaceOnTableau(head, state.tableau[di])) {
          // Moving onto an empty column only helps if it unburies a face-down card
          // or the column isn't itself trivially empty->empty; still allow, ordering handles it.
          const revealsCard = idx > 0 && !col[idx - 1].faceUp;
          moves.push({ type: 'tt', ci, idx, di, priority: revealsCard ? 1 : (state.tableau[di].length === 0 ? 4 : 3) });
        }
      }
    }
  }

  // Waste -> foundation / tableau
  if (state.waste.length > 0) {
    const top = state.waste[state.waste.length - 1];
    if (canMoveToFoundation(top, state.foundations)) moves.push({ type: 'wf', priority: 0 });
    for (let di = 0; di < 7; di++) {
      if (canPlaceOnTableau(top, state.tableau[di])) moves.push({ type: 'wt', di, priority: 2 });
    }
  }

  // Draw — mirrors drawFromStock() exactly: a single UI action that recycles
  // the waste back into the stock AND draws in one atomic step when the stock
  // is empty (there is no separate "recycle only" action reachable in-game).
  if (state.stock.length > 0) {
    moves.push({ type: 'draw', priority: 5 });
  } else if (state.waste.length > 0 && state.recycles < MAX_RECYCLES) {
    moves.push({ type: 'draw', priority: 6, recycleFirst: true });
  }

  moves.sort((a, b) => a.priority - b.priority);
  return moves;
}

function applyMove(state, move, drawMode) {
  const next = cloneState(state);
  if (move.type === 'tf') {
    const col = next.tableau[move.ci];
    const card = col.pop();
    next.foundations[card.suit] += 1;
    if (col.length > 0) col[col.length - 1].faceUp = true;
  } else if (move.type === 'tt') {
    const col = next.tableau[move.ci];
    const seq = col.splice(move.idx);
    next.tableau[move.di].push(...seq);
    if (col.length > 0) col[col.length - 1].faceUp = true;
  } else if (move.type === 'wf') {
    const card = next.waste.pop();
    next.foundations[card.suit] += 1;
  } else if (move.type === 'wt') {
    const card = next.waste.pop();
    next.tableau[move.di].push(card);
  } else if (move.type === 'draw') {
    if (move.recycleFirst) {
      next.stock = next.waste.reverse().map((c) => ({ ...c, faceUp: false }));
      next.waste = [];
      next.recycles += 1;
    }
    const n = Math.min(DRAW_COUNT[drawMode], next.stock.length);
    const drawn = next.stock.splice(next.stock.length - n, n);
    for (const c of drawn) { c.faceUp = true; next.waste.push(c); }
  }
  return next;
}

/** DFS with a node budget and transposition table. Returns solution length or null. */
function solve(initialState, drawMode, nodeBudget) {
  const start = { ...cloneState(initialState), recycles: 0 };
  const seen = new Set([stateKey(start)]);
  const stack = [{ state: start, depth: 0 }];
  let nodes = 0;

  while (stack.length > 0) {
    if (nodes++ > nodeBudget) return null;
    const { state, depth } = stack.pop();
    if (isWon(state)) return depth;
    if (depth > 400) continue;

    const moves = generateMoves(state, drawMode);
    // Push in reverse so highest-priority (lowest number) is popped first (LIFO stack).
    for (let i = moves.length - 1; i >= 0; i--) {
      const next = applyMove(state, moves[i], drawMode);
      const key = stateKey(next);
      if (seen.has(key)) continue;
      seen.add(key);
      stack.push({ state: next, depth: depth + 1 });
    }
  }
  return null;
}

function solveSeed(seed, drawMode, nodeBudget) {
  const deal = dealGame(createDeck(), seed);
  const initial = { tableau: deal.tableau, foundations: deal.foundations, stock: deal.stock, waste: deal.waste, recycles: 0 };
  return solve(initial, drawMode, nodeBudget);
}

/** Same DFS, but tracks and returns the full move path for replay verification. */
function solveSeedWithPath(seed, drawMode, nodeBudget) {
  const deal = dealGame(createDeck(), seed);
  const start = { tableau: deal.tableau, foundations: deal.foundations, stock: deal.stock, waste: deal.waste, recycles: 0 };
  const seen = new Set([stateKey(start)]);
  const stack = [{ state: start, path: [] }];
  let nodes = 0;

  while (stack.length > 0) {
    if (nodes++ > nodeBudget) return null;
    const { state, path } = stack.pop();
    if (isWon(state)) return path;
    if (path.length > 400) continue;

    const moves = generateMoves(state, drawMode);
    for (let i = moves.length - 1; i >= 0; i--) {
      const next = applyMove(state, moves[i], drawMode);
      const key = stateKey(next);
      if (seen.has(key)) continue;
      seen.add(key);
      stack.push({ state: next, path: [...path, moves[i]] });
    }
  }
  return null;
}

function main() {
  const args = process.argv.slice(2);
  const drawMode = args.includes('--draw-three') ? 'draw-three' : 'draw-one';

  const replaySeed = args.find((a) => a.startsWith('--replay='))?.split('=')[1];
  if (replaySeed) {
    const budget = Number(args.find((a) => a.startsWith('--budget='))?.split('=')[1] ?? 12000);
    const path = solveSeedWithPath(replaySeed, drawMode, budget);
    if (!path) { process.stderr.write(`No solution found for ${replaySeed} within budget.\n`); process.exit(1); }
    console.log(JSON.stringify({ seed: replaySeed, drawMode, moves: path }, null, 2));
    return;
  }

  const target = Number(args.find((a) => a.startsWith('--target='))?.split('=')[1] ?? 60);
  const budget = Number(args.find((a) => a.startsWith('--budget='))?.split('=')[1] ?? 12000);
  const prefix = args.find((a) => a.startsWith('--prefix='))?.split('=')[1] ?? 'std';
  const startIdx = Number(args.find((a) => a.startsWith('--start='))?.split('=')[1] ?? 0);

  const results = [];
  let tried = 0;
  const startTime = Date.now();
  const maxMs = Number(args.find((a) => a.startsWith('--maxms='))?.split('=')[1] ?? 15 * 60 * 1000);

  for (let i = startIdx; results.length < target; i++) {
    if (Date.now() - startTime > maxMs) { process.stderr.write('Time budget exceeded, stopping early.\n'); break; }
    tried++;
    const seed = `${prefix}_${i}`;
    const len = solveSeed(seed, drawMode, budget);
    if (len !== null) {
      const difficulty = len <= 90 ? 'easy' : len <= 140 ? 'medium' : len <= 200 ? 'hard' : 'expert';
      const entry = { seed, drawMode, solutionLength: len, difficulty };
      results.push(entry);
      // NDJSON to stdout so partial progress survives even if the process is killed.
      process.stdout.write(JSON.stringify(entry) + '\n');
      process.stderr.write(`OK  ${seed}  len=${len}  diff=${difficulty}  (${results.length}/${target}, tried ${tried}, lastIdx=${i})\n`);
    } else if (tried % 20 === 0) {
      process.stderr.write(`... tried ${tried}, found ${results.length}/${target}, lastIdx=${i}\n`);
    }
  }

  process.stderr.write(`Done. tried=${tried} found=${results.length} elapsedMs=${Date.now() - startTime}\n`);
}

main();
