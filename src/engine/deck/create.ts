import type { PlayingCard, Deck, Suit, Rank } from '@/types';
import { SUITS, RANKS, RANK_VALUES, SUIT_COLORS } from '@/constants/game';

let cardIdCounter = 0;

export function createCard(suit: Suit, rank: Rank, faceUp = false): PlayingCard {
  cardIdCounter++;
  return {
    id: `card_${cardIdCounter}_${suit}_${rank}`,
    suit,
    rank,
    value: RANK_VALUES[rank],
    color: SUIT_COLORS[suit],
    faceUp,
  };
}

export function createDeck(): Deck {
  cardIdCounter = 0;
  const deck: Deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push(createCard(suit, rank));
    }
  }
  return deck;
}

/** Fisher-Yates shuffle */
export function shuffle(deck: Deck): Deck {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/** Seeded pseudo-random shuffle using a simple mulberry32 PRNG.
 *  Same seed always produces the same deck order. */
export function seededShuffle(deck: Deck, seed: string): Deck {
  const shuffled = [...deck];
  const prng = mulberry32(hashSeed(seed));
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function hashSeed(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  }
  return Math.abs(h) || 1;
}

function mulberry32(a: number): () => number {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Reset the internal card ID counter. Used for testing. */
export function resetCardCounter(): void {
  cardIdCounter = 0;
}
