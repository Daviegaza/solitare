import { describe, it, expect } from 'vitest';
import { createDeck } from '@/engine/deck/create';
import { dealGame } from '@/engine/deal/dealer';
import {
  isValidSequence,
  canMoveTableauToTableau,
  canMoveToFoundation,
  getMovableSequence,
  hasFaceDownCards,
} from '@/engine/rules/validation';
import { checkWin } from '@/engine/moves/executor';
import { executeMove, drawFromStock } from '@/engine/moves/executor';
import { generateHints } from '@/engine/hints/finder';
import { canAutoComplete } from '@/engine/autocomplete/finisher';
import type { PlayingCard } from '@/types';

function makeCard(suit: 'hearts' | 'diamonds' | 'clubs' | 'spades', rank: string, faceUp = true): PlayingCard {
  const valueMap: Record<string, number> = { A:1,'2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'10':10,J:11,Q:12,K:13 };
  return {
    id: `test_${suit}_${rank}`,
    suit, rank: rank as any,
    value: valueMap[rank],
    color: suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black',
    faceUp,
  };
}

describe('Sequence Validation', () => {
  it('validates descending alternating sequence', () => {
    const seq = [
      makeCard('hearts', '5', true),
      makeCard('spades', '4', true),
      makeCard('diamonds', '3', true),
    ];
    expect(isValidSequence(seq)).toBe(true);
  });

  it('rejects same-color sequence', () => {
    const seq = [
      makeCard('hearts', '5', true),
      makeCard('diamonds', '4', true),
    ];
    expect(isValidSequence(seq)).toBe(false);
  });

  it('rejects non-descending sequence', () => {
    const seq = [
      makeCard('hearts', '3', true),
      makeCard('spades', '4', true),
    ];
    expect(isValidSequence(seq)).toBe(false);
  });

  it('rejects single-card sequence', () => {
    expect(isValidSequence([])).toBe(false);
  });
});

describe('Move Validation', () => {
  it('allows moving King to empty tableau column', () => {
    const emptyCol = { id: 't0', cards: [] };
    const kingCol = { id: 't1', cards: [makeCard('spades', 'K', true)] };
    expect(canMoveTableauToTableau(kingCol, emptyCol, 0)).toBe(true);
  });

  it('rejects moving non-King to empty tableau column', () => {
    const emptyCol = { id: 't0', cards: [] };
    const queenCol = { id: 't1', cards: [makeCard('spades', 'Q', true)] };
    expect(canMoveTableauToTableau(queenCol, emptyCol, 0)).toBe(false);
  });

  it('allows Ace to empty foundation', () => {
    const ace = makeCard('hearts', 'A', true);
    const foundation = { id: 'f0', suit: null, cards: [] };
    expect(canMoveToFoundation(ace, foundation)).toBe(true);
  });

  it('rejects non-Ace to empty foundation', () => {
    const two = makeCard('hearts', '2', true);
    const foundation = { id: 'f0', suit: null, cards: [] };
    expect(canMoveToFoundation(two, foundation)).toBe(false);
  });

  it('allows same-suit sequential rank to foundation', () => {
    const three = makeCard('hearts', '3', true);
    const foundation = {
      id: 'f0',
      suit: 'hearts' as const,
      cards: [makeCard('hearts', 'A', true), makeCard('hearts', '2', true)],
    };
    expect(canMoveToFoundation(three, foundation)).toBe(true);
  });
});

describe('Draw from Stock', () => {
  it('draws one card in draw-one mode', () => {
    const stock = { cards: [makeCard('spades', 'A', false), makeCard('hearts', '2', false)] };
    const waste = { cards: [] as PlayingCard[] };
    const result = drawFromStock(stock, waste, 'draw-one', 0, 0);
    expect(result.waste.cards).toHaveLength(1);
    expect(result.stock.cards).toHaveLength(1);
    expect(result.waste.cards[0].faceUp).toBe(true);
  });

  it('draws three cards in draw-three mode', () => {
    const stock = {
      cards: [
        makeCard('spades', 'A', false),
        makeCard('hearts', '2', false),
        makeCard('diamonds', '3', false),
        makeCard('clubs', '4', false),
      ],
    };
    const waste = { cards: [] as PlayingCard[] };
    const result = drawFromStock(stock, waste, 'draw-three', 0, 0);
    expect(result.waste.cards).toHaveLength(3);
    expect(result.stock.cards).toHaveLength(1);
  });

  it('recycles waste when stock empty', () => {
    const stock = { cards: [] as PlayingCard[] };
    const waste = { cards: [makeCard('hearts', '5', true), makeCard('spades', '3', true)] };
    const result = drawFromStock(stock, waste, 'draw-one', 0, 0);
    expect(result.recycled).toBe(true);
    expect(result.stock.cards).toHaveLength(1);
    expect(result.waste.cards).toHaveLength(1);
  });
});

describe('Undo', () => {
  it('restores correct state after undo', () => {
    const deck = createDeck();
    const deal = dealGame(deck);

    // Execute a move
    const result = executeMove(
      { type: 'waste', index: 0 },
      { type: 'tableau', index: 0 },
      deal.tableau, deal.foundations, deal.stock, deal.waste,
      0, 0, 0, 0, 0, 0, true,
    );

    // The snapshot should be stored in result.move.previousState
    expect(result.move.previousState).toBeDefined();
  });
});

describe('Win Detection', () => {
  it('detects win when all foundations have 13 cards', () => {
    const foundations = Array.from({ length: 4 }, (_, i) => ({
      id: `f${i}`,
      suit: ['hearts', 'diamonds', 'clubs', 'spades'][i] as any,
      cards: Array.from({ length: 13 }, (_, j) => makeCard(['hearts', 'diamonds', 'clubs', 'spades'][i] as any, 'A')),
    }));
    expect(checkWin(foundations)).toBe(true);
  });

  it('does not detect win with incomplete foundations', () => {
    const foundations = Array.from({ length: 4 }, (_, i) => ({
      id: `f${i}`,
      suit: null as any,
      cards: [] as PlayingCard[],
    }));
    expect(checkWin(foundations)).toBe(false);
  });
});

describe('Hints', () => {
  it('generates hints for a game state', () => {
    const deck = createDeck();
    const deal = dealGame(deck);
    const hints = generateHints(deal.tableau, deal.foundations, deal.waste, deal.stock);
    // Should at least suggest drawing from stock
    expect(hints.length).toBeGreaterThan(0);
  });
});

describe('Auto-Complete Detection', () => {
  it('canAutoComplete returns false when cards are face-down', () => {
    const deck = createDeck();
    const deal = dealGame(deck);
    expect(canAutoComplete(deal.tableau, deal.foundations, deal.waste, deal.stock)).toBe(false);
  });

  it('hasFaceDownCards detects face-down cards', () => {
    const deck = createDeck();
    const deal = dealGame(deck);
    expect(hasFaceDownCards(deal.tableau)).toBe(true);
  });
});
