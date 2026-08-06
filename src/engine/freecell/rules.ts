import type { PlayingCard, FoundationPile } from '@/types';
import type { FreeCellColumn, FreeCellSlot } from '@/types/freecell';
import { RANK_ORDER } from '@/constants/game';

function rankIdx(rank: PlayingCard['rank']): number {
  return RANK_ORDER.indexOf(rank);
}

/** The longest movable run at the top of a column: a face-up (always true in
 *  FreeCell), descending, alternating-color sequence ending at the last card. */
export function getMovableSequence(column: FreeCellColumn, fromIndex: number): PlayingCard[] {
  if (fromIndex < 0 || fromIndex >= column.cards.length) return [];
  const seq = column.cards.slice(fromIndex);
  for (let i = 0; i < seq.length - 1; i++) {
    if (rankIdx(seq[i].rank) - rankIdx(seq[i + 1].rank) !== 1) return [];
    if (seq[i].color === seq[i + 1].color) return [];
  }
  return seq;
}

/** How many free cells are empty and how many tableau columns are empty,
 *  excluding a column that is itself the move's destination (it stops
 *  counting as "empty space" once the sequence is headed there). */
export function maxMovableCount(
  freeCells: FreeCellSlot[],
  tableau: FreeCellColumn[],
  destinationColumnIndex: number | null,
): number {
  const emptyCells = freeCells.filter((c) => c === null).length;
  const emptyColumns = tableau.filter((col, i) => col.cards.length === 0 && i !== destinationColumnIndex).length;
  return (emptyCells + 1) * Math.pow(2, emptyColumns);
}

export function canPlaceOnTableau(movingCard: PlayingCard, destColumn: FreeCellColumn): boolean {
  if (destColumn.cards.length === 0) return true;
  const top = destColumn.cards[destColumn.cards.length - 1];
  return rankIdx(top.rank) - rankIdx(movingCard.rank) === 1 && top.color !== movingCard.color;
}

export function canMoveToFoundation(card: PlayingCard, foundation: FoundationPile): boolean {
  if (foundation.cards.length === 0) return card.rank === 'A';
  const top = foundation.cards[foundation.cards.length - 1];
  if (foundation.suit !== null && card.suit !== foundation.suit) return false;
  return rankIdx(card.rank) - rankIdx(top.rank) === 1;
}

export function findFoundationForCard(card: PlayingCard, foundations: FoundationPile[]): number {
  return foundations.findIndex((f) => canMoveToFoundation(card, f));
}

export function checkWin(foundations: FoundationPile[]): boolean {
  return foundations.every((f) => f.cards.length === 13);
}
