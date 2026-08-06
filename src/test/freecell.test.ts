import { describe, it, expect } from 'vitest';
import { createDeck } from '@/engine/deck/create';
import {
  dealFreeCellGame,
  getMovableSequence,
  maxMovableCount,
  canPlaceOnTableau,
  canMoveToFoundation,
  isValidMove,
  executeMove,
  checkWin,
} from '@/engine/freecell';
import type { PlayingCard } from '@/types';
import type { FreeCellColumn, FreeCellSlot } from '@/types/freecell';

function makeCard(suit: PlayingCard['suit'], rank: PlayingCard['rank']): PlayingCard {
  const valueMap: Record<string, number> = { A: 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, J: 11, Q: 12, K: 13 };
  return {
    id: `${suit}_${rank}`,
    suit,
    rank,
    value: valueMap[rank],
    color: suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black',
    faceUp: true,
  };
}

describe('FreeCell deal', () => {
  it('deals all 52 cards face up across 8 columns (4x7, 4x6)', () => {
    const deal = dealFreeCellGame(createDeck());
    expect(deal.tableau).toHaveLength(8);
    expect(deal.tableau.slice(0, 4).every((c) => c.cards.length === 7)).toBe(true);
    expect(deal.tableau.slice(4).every((c) => c.cards.length === 6)).toBe(true);

    const allCards = deal.tableau.flatMap((c) => c.cards);
    expect(allCards).toHaveLength(52);
    expect(allCards.every((c) => c.faceUp)).toBe(true);
    expect(new Set(allCards.map((c) => c.id)).size).toBe(52);
  });

  it('starts with 4 empty free cells and 4 empty foundations', () => {
    const deal = dealFreeCellGame(createDeck());
    expect(deal.freeCells).toEqual([null, null, null, null]);
    expect(deal.foundations.every((f) => f.cards.length === 0 && f.suit === null)).toBe(true);
  });

  it('is deterministic for a given seed', () => {
    const a = dealFreeCellGame(createDeck(), 'test-seed');
    const b = dealFreeCellGame(createDeck(), 'test-seed');
    expect(a.tableau.map((c) => c.cards.map((x) => x.id))).toEqual(b.tableau.map((c) => c.cards.map((x) => x.id)));
  });
});

describe('FreeCell sequence rules', () => {
  it('accepts a descending alternating-color run', () => {
    const col: FreeCellColumn = { id: 'c', cards: [makeCard('spades', '8'), makeCard('hearts', '7'), makeCard('clubs', '6')] };
    const seq = getMovableSequence(col, 0);
    expect(seq.map((c) => c.rank)).toEqual(['8', '7', '6']);
  });

  it('rejects a run with a same-color adjacency', () => {
    const col: FreeCellColumn = { id: 'c', cards: [makeCard('spades', '8'), makeCard('clubs', '7')] };
    expect(getMovableSequence(col, 0)).toEqual([]);
  });

  it('allows placing on an empty column or a valid descending opposite-color top', () => {
    const empty: FreeCellColumn = { id: 'e', cards: [] };
    const withRedSeven: FreeCellColumn = { id: 'r7', cards: [makeCard('hearts', '7')] };
    expect(canPlaceOnTableau(makeCard('spades', 'K'), empty)).toBe(true);
    expect(canPlaceOnTableau(makeCard('spades', '6'), withRedSeven)).toBe(true);
    expect(canPlaceOnTableau(makeCard('hearts', '6'), withRedSeven)).toBe(false); // same color
    expect(canPlaceOnTableau(makeCard('spades', '5'), withRedSeven)).toBe(false); // wrong rank
  });

  it('foundation only accepts ascending same-suit starting at Ace', () => {
    const empty = { id: 'f', suit: null, cards: [] };
    expect(canMoveToFoundation(makeCard('hearts', 'A'), empty)).toBe(true);
    expect(canMoveToFoundation(makeCard('hearts', '2'), empty)).toBe(false);
    const withAce = { id: 'f', suit: 'hearts' as const, cards: [makeCard('hearts', 'A')] };
    expect(canMoveToFoundation(makeCard('hearts', '2'), withAce)).toBe(true);
    expect(canMoveToFoundation(makeCard('diamonds', '2'), withAce)).toBe(false);
  });

  it('caps a supermove at (free cells + 1) * 2^(empty columns)', () => {
    const freeCellsAllOpen: FreeCellSlot[] = [null, null, null, null];
    const tableauNoEmpties: FreeCellColumn[] = Array.from({ length: 8 }, (_, i) => ({ id: `t${i}`, cards: [makeCard('spades', 'K')] }));
    // 4 free cells open, 0 empty columns → (4+1) * 2^0 = 5
    expect(maxMovableCount(freeCellsAllOpen, tableauNoEmpties, null)).toBe(5);

    const tableauOneEmpty = tableauNoEmpties.map((c, i) => (i === 0 ? { ...c, cards: [] } : c));
    // 4 free cells open, 1 empty column not-the-destination → (4+1) * 2^1 = 10
    expect(maxMovableCount(freeCellsAllOpen, tableauOneEmpty, 5)).toBe(10);
    // moving INTO that empty column excludes it from the count → (4+1) * 2^0 = 5
    expect(maxMovableCount(freeCellsAllOpen, tableauOneEmpty, 0)).toBe(5);
  });
});

describe('FreeCell move execution', () => {
  it('moves a card to an empty free cell and back is reversible', () => {
    const tableau: FreeCellColumn[] = [{ id: 't0', cards: [makeCard('hearts', 'K')] }];
    const freeCells: FreeCellSlot[] = [null];
    const foundations = [{ id: 'f0', suit: null, cards: [] }];

    expect(isValidMove({ type: 'tableau', index: 0, cardIndex: 0 }, { type: 'freecell', index: 0 }, tableau, freeCells, foundations)).toBe(true);
    const result = executeMove({ type: 'tableau', index: 0, cardIndex: 0 }, { type: 'freecell', index: 0 }, tableau, freeCells, foundations, 0, 0);
    expect(result.freeCells[0]?.rank).toBe('K');
    expect(result.tableau[0].cards).toHaveLength(0);
  });

  it('rejects moving more cards than the supermove limit allows', () => {
    const tableau: FreeCellColumn[] = [
      { id: 't0', cards: [makeCard('spades', '8'), makeCard('hearts', '7'), makeCard('clubs', '6'), makeCard('diamonds', '5')] },
      { id: 't1', cards: [makeCard('hearts', '9')] },
    ];
    // No free cells, no empty columns → max movable = 1, but this is a 4-card sequence.
    const freeCells: FreeCellSlot[] = [makeCard('spades', 'A'), makeCard('spades', '2'), makeCard('spades', '3'), makeCard('spades', '4')];
    const foundations = [{ id: 'f0', suit: null, cards: [] }];
    expect(isValidMove({ type: 'tableau', index: 0, cardIndex: 0 }, { type: 'tableau', index: 1 }, tableau, freeCells, foundations)).toBe(false);
  });

  it('detects a win when all foundations reach 13 cards', () => {
    const ranks: PlayingCard['rank'][] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const full = ranks.map((r) => makeCard('hearts', r));
    const foundations = [
      { id: 'f0', suit: 'hearts' as const, cards: full },
      { id: 'f1', suit: 'diamonds' as const, cards: full },
      { id: 'f2', suit: 'clubs' as const, cards: full },
      { id: 'f3', suit: 'spades' as const, cards: full },
    ];
    expect(checkWin(foundations)).toBe(true);
    expect(checkWin([{ id: 'f0', suit: null, cards: [] }, ...foundations.slice(1)])).toBe(false);
  });
});
