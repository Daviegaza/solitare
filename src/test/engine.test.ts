import { describe, it, expect } from 'vitest';
import { createDeck, shuffle, seededShuffle, resetCardCounter } from '@/engine/deck/create';
import { dealGame, validateDeal } from '@/engine/deal/dealer';
import { SUITS, RANKS } from '@/constants/game';

describe('Deck Creation', () => {
  it('creates a deck with exactly 52 cards', () => {
    const deck = createDeck();
    expect(deck).toHaveLength(52);
  });

  it('has all 52 unique cards (unique suit-rank combos)', () => {
    const deck = createDeck();
    const combos = new Set(deck.map((c) => `${c.suit}_${c.rank}`));
    expect(combos.size).toBe(52);
  });

  it('has unique IDs for every card', () => {
    const deck = createDeck();
    const ids = new Set(deck.map((c) => c.id));
    expect(ids.size).toBe(52);
  });

  it('has correct suit counts (13 of each)', () => {
    const deck = createDeck();
    for (const suit of SUITS) {
      expect(deck.filter((c) => c.suit === suit)).toHaveLength(13);
    }
  });

  it('has correct rank counts (4 of each)', () => {
    const deck = createDeck();
    for (const rank of RANKS) {
      expect(deck.filter((c) => c.rank === rank)).toHaveLength(4);
    }
  });

  it('assigns correct colors', () => {
    const deck = createDeck();
    for (const card of deck) {
      if (card.suit === 'hearts' || card.suit === 'diamonds') {
        expect(card.color).toBe('red');
      } else {
        expect(card.color).toBe('black');
      }
    }
  });

  it('has correct rank values', () => {
    const deck = createDeck();
    const ace = deck.find((c) => c.rank === 'A')!;
    expect(ace.value).toBe(1);
    const king = deck.find((c) => c.rank === 'K')!;
    expect(king.value).toBe(13);
  });
});

describe('Shuffling', () => {
  it('shuffle returns a deck of 52 cards', () => {
    const deck = createDeck();
    const shuffled = shuffle(deck);
    expect(shuffled).toHaveLength(52);
  });

  it('shuffle preserves all unique cards', () => {
    const deck = createDeck();
    const shuffled = shuffle(deck);
    const combos = new Set(shuffled.map((c) => `${c.suit}_${c.rank}`));
    expect(combos.size).toBe(52);
  });

  it('seeded shuffle is deterministic', () => {
    const deck1 = createDeck();
    const deck2 = createDeck();
    const result1 = seededShuffle(deck1, 'test-seed');
    const result2 = seededShuffle(deck2, 'test-seed');
    expect(result1.map((c) => c.id)).toEqual(result2.map((c) => c.id));
  });

  it('different seeds produce different orders', () => {
    const deck1 = createDeck();
    const deck2 = createDeck();
    const result1 = seededShuffle(deck1, 'seed-a');
    const result2 = seededShuffle(deck2, 'seed-b');
    const same = result1.every((c, i) => c.id === result2[i].id);
    expect(same).toBe(false);
  });
});

describe('Dealing', () => {
  it('dealGame produces valid tableau columns', () => {
    const deck = createDeck();
    const deal = dealGame(deck);
    expect(deal.tableau).toHaveLength(7);
    for (let i = 0; i < 7; i++) {
      expect(deal.tableau[i].cards).toHaveLength(i + 1);
    }
  });

  it('only top tableau cards are face up', () => {
    const deck = createDeck();
    const deal = dealGame(deck);
    for (let i = 0; i < 7; i++) {
      const col = deal.tableau[i].cards;
      for (let j = 0; j < col.length - 1; j++) {
        expect(col[j].faceUp).toBe(false);
      }
      if (col.length > 0) {
        expect(col[col.length - 1].faceUp).toBe(true);
      }
    }
  });

  it('all foundations start empty', () => {
    const deck = createDeck();
    const deal = dealGame(deck);
    expect(deal.foundations).toHaveLength(4);
    for (const f of deal.foundations) {
      expect(f.cards).toHaveLength(0);
      expect(f.suit).toBeNull();
    }
  });

  it('waste starts empty', () => {
    const deck = createDeck();
    const deal = dealGame(deck);
    expect(deal.waste.cards).toHaveLength(0);
  });

  it('stock has remaining cards (24 for standard deal)', () => {
    const deck = createDeck();
    const deal = dealGame(deck);
    expect(deal.stock.cards).toHaveLength(24);
  });

  it('validateDeal returns true for valid deal', () => {
    const deck = createDeck();
    const deal = dealGame(deck);
    expect(validateDeal(deal)).toBe(true);
  });
});
