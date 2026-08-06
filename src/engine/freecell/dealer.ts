import type { PlayingCard, FoundationPile } from '@/types';
import type { FreeCellColumn, FreeCellSlot } from '@/types/freecell';
import { shuffle, seededShuffle } from '@/engine/deck/create';

export interface FreeCellDealResult {
  tableau: FreeCellColumn[];
  freeCells: FreeCellSlot[];
  foundations: FoundationPile[];
}

/** Deal 52 face-up cards into 8 columns (4 of 7, 4 of 6) — the standard
 *  FreeCell layout. Unlike Klondike, every card is visible from the start. */
export function dealFreeCellGame(deck: PlayingCard[], seed?: string): FreeCellDealResult {
  const cards = (seed ? seededShuffle(deck, seed) : shuffle(deck)).map((c) => ({ ...c, faceUp: true }));

  const tableau: FreeCellColumn[] = [];
  let cardIndex = 0;
  for (let col = 0; col < 8; col++) {
    const size = col < 4 ? 7 : 6;
    tableau.push({ id: `freecell_tableau_${col}`, cards: cards.slice(cardIndex, cardIndex + size) });
    cardIndex += size;
  }

  const freeCells: FreeCellSlot[] = [null, null, null, null];
  const foundations: FoundationPile[] = [0, 1, 2, 3].map((i) => ({
    id: `freecell_foundation_${i}`,
    suit: null,
    cards: [],
  }));

  return { tableau, freeCells, foundations };
}
