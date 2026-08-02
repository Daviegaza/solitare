import type { PlayingCard, TableauColumn, FoundationPile, StockPile, WastePile } from '@/types';
import { shuffle, seededShuffle } from '@/engine/deck/create';

export interface DealResult {
  tableau: TableauColumn[];
  foundations: FoundationPile[];
  stock: StockPile;
  waste: WastePile;
}

export function dealGame(deck: PlayingCard[], seed?: string): DealResult {
  const cards = seed ? seededShuffle(deck, seed) : shuffle(deck);

  const tableau: TableauColumn[] = [];
  let cardIndex = 0;

  // Deal to 7 columns: column 0 gets 1 card, column 1 gets 2, ..., column 6 gets 7
  for (let col = 0; col < 7; col++) {
    const column: PlayingCard[] = [];
    for (let row = 0; row <= col; row++) {
      const card = cards[cardIndex++];
      // Only the last card in each column (the top) is face up
      card.faceUp = row === col;
      column.push(card);
    }
    tableau.push({ id: `tableau_${col}`, cards: column });
  }

  // Remaining cards go to stock
  const stockCards = cards.slice(cardIndex);

  const foundations: FoundationPile[] = [0, 1, 2, 3].map((i) => ({
    id: `foundation_${i}`,
    suit: null,
    cards: [],
  }));

  return {
    tableau,
    foundations,
    stock: { cards: stockCards },
    waste: { cards: [] },
  };
}

/** Validate that the deal has exactly 52 unique cards in correct positions */
export function validateDeal(result: DealResult): boolean {
  const allCards: PlayingCard[] = [];
  for (const col of result.tableau) {
    allCards.push(...col.cards);
  }
  allCards.push(...result.stock.cards);
  allCards.push(...result.waste.cards);
  for (const f of result.foundations) {
    allCards.push(...f.cards);
  }

  if (allCards.length !== 52) return false;

  const ids = new Set(allCards.map((c) => c.id));
  if (ids.size !== 52) return false;

  // Check tableau column sizes
  for (let i = 0; i < 7; i++) {
    if (result.tableau[i].cards.length !== i + 1) return false;
  }

  // Check only top cards are face-up in tableau at deal time
  for (let i = 0; i < 7; i++) {
    const col = result.tableau[i].cards;
    for (let j = 0; j < col.length - 1; j++) {
      if (col[j].faceUp) return false;
    }
    if (col.length > 0 && !col[col.length - 1].faceUp) return false;
  }

  return true;
}
