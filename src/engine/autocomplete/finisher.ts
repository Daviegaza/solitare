import type {
  TableauColumn,
  FoundationPile,
  StockPile,
  WastePile,
  MoveSource,
  MoveDestination,
} from '@/types';
import {
  getTopCard,
  canMoveToFoundation,
  hasFaceDownCards,
} from '@/engine/rules/validation';
import { findFoundationForCard } from '@/engine/rules/validation';

/** Check if auto-complete is available.
 *  Auto-complete is available when all tableau cards are face-up
 *  and all remaining cards can be moved to foundations. */
export function canAutoComplete(
  tableau: TableauColumn[],
  foundations: FoundationPile[],
  waste: WastePile,
  stock: StockPile,
): boolean {
  // Must have at least one card on tableau or waste
  const totalTableauCards = tableau.reduce((sum, col) => sum + col.cards.length, 0);
  if (totalTableauCards === 0 && waste.cards.length === 0 && stock.cards.length === 0) return false;

  // No face-down cards anywhere
  if (hasFaceDownCards(tableau)) return false;

  // Stock must be empty or all waste must be collectible
  // Check if all exposed cards can reach foundations
  for (const col of tableau) {
    const top = getTopCard(col);
    if (top && !findFoundationForCard(top, foundations)) return false;
  }

  if (waste.cards.length > 0) {
    const wasteTop = waste.cards[waste.cards.length - 1];
    if (!findFoundationForCard(wasteTop, foundations)) return false;
  }

  return true;
}

/** Generate the sequence of auto-complete moves to finish the game */
export function generateAutoCompleteMoves(
  tableau: TableauColumn[],
  foundations: FoundationPile[],
  waste: WastePile,
  stock: StockPile,
): Array<{ source: MoveSource; destination: MoveDestination }> {
  const moves: Array<{ source: MoveSource; destination: MoveDestination }> = [];
  const foundationsCopy = foundations.map((f) => ({
    ...f,
    cards: [...f.cards],
  }));
  const tableauCopy = tableau.map((col) => ({ ...col, cards: [...col.cards] }));
  const wasteCopy: WastePile = { cards: [...waste.cards] };

  // Keep finding moves until all cards are in foundations
  let found = true;
  let iterations = 0;
  const maxIterations = 52; // Safety limit

  while (found && iterations < maxIterations) {
    found = false;
    iterations++;

    // Check waste
    if (wasteCopy.cards.length > 0) {
      const card = wasteCopy.cards[wasteCopy.cards.length - 1];
      for (let fIdx = 0; fIdx < foundationsCopy.length; fIdx++) {
        if (canMoveToFoundation(card, foundationsCopy[fIdx])) {
          moves.push({
            source: { type: 'waste', index: 0 },
            destination: { type: 'foundation', index: fIdx },
          });
          const f = foundationsCopy[fIdx];
          if (f.suit === null) f.suit = card.suit;
          f.cards.push({ ...card });
          wasteCopy.cards.pop();
          found = true;
          break;
        }
      }
    }

    if (found) continue;

    // Check tableau
    for (let tIdx = 0; tIdx < tableauCopy.length; tIdx++) {
      const col = tableauCopy[tIdx];
      const top = getTopCard(col);
      if (!top) continue;

      for (let fIdx = 0; fIdx < foundationsCopy.length; fIdx++) {
        if (canMoveToFoundation(top, foundationsCopy[fIdx])) {
          moves.push({
            source: { type: 'tableau', index: tIdx },
            destination: { type: 'foundation', index: fIdx },
          });
          const f = foundationsCopy[fIdx];
          if (f.suit === null) f.suit = top.suit;
          f.cards.push({ ...top });
          col.cards.pop();
          found = true;
          break;
        }
      }
      if (found) break;
    }
  }

  return moves;
}
