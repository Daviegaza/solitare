import type { PlayingCard, FoundationPile } from '@/types';
import type {
  FreeCellColumn,
  FreeCellSlot,
  FreeCellMove,
  FreeCellMoveSource,
  FreeCellMoveDestination,
  FreeCellSnapshot,
} from '@/types/freecell';
import { getMovableSequence, maxMovableCount, canPlaceOnTableau, canMoveToFoundation } from './rules';

export function createSnapshot(
  tableau: FreeCellColumn[],
  freeCells: FreeCellSlot[],
  foundations: FoundationPile[],
  score: number,
  moves: number,
): FreeCellSnapshot {
  return {
    tableau: tableau.map((col) => ({ id: col.id, cards: col.cards.map((c) => ({ ...c })) })),
    freeCells: freeCells.map((c) => (c ? { ...c } : null)),
    foundations: foundations.map((f) => ({ id: f.id, suit: f.suit, cards: f.cards.map((c) => ({ ...c })) })),
    score,
    moves,
  };
}

export function restoreSnapshot(snapshot: FreeCellSnapshot) {
  return createSnapshot(snapshot.tableau, snapshot.freeCells, snapshot.foundations, snapshot.score, snapshot.moves);
}

export interface FreeCellMoveResult {
  tableau: FreeCellColumn[];
  freeCells: FreeCellSlot[];
  foundations: FoundationPile[];
  score: number;
  moves: number;
  move: FreeCellMove;
}

/** Resolves the card(s) a move source refers to, without mutating state. */
function resolveSourceCards(
  source: FreeCellMoveSource,
  tableau: FreeCellColumn[],
  freeCells: FreeCellSlot[],
  foundations: FoundationPile[],
): PlayingCard[] {
  if (source.type === 'tableau') {
    const col = tableau[source.index];
    if (!col) return [];
    return getMovableSequence(col, source.cardIndex ?? col.cards.length - 1);
  }
  if (source.type === 'freecell') {
    const card = freeCells[source.index];
    return card ? [card] : [];
  }
  const foundation = foundations[source.index];
  if (!foundation || foundation.cards.length === 0) return [];
  return [foundation.cards[foundation.cards.length - 1]];
}

export function isValidMove(
  source: FreeCellMoveSource,
  destination: FreeCellMoveDestination,
  tableau: FreeCellColumn[],
  freeCells: FreeCellSlot[],
  foundations: FoundationPile[],
): boolean {
  const cards = resolveSourceCards(source, tableau, freeCells, foundations);
  if (cards.length === 0) return false;
  const head = cards[0];

  if (destination.type === 'freecell') {
    if (cards.length !== 1) return false;
    return freeCells[destination.index] === null;
  }

  if (destination.type === 'foundation') {
    if (cards.length !== 1) return false;
    return canMoveToFoundation(head, foundations[destination.index]);
  }

  // destination: tableau
  const destCol = tableau[destination.index];
  if (!destCol) return false;
  if (source.type === 'tableau' && source.index === destination.index) return false;
  if (!canPlaceOnTableau(head, destCol)) return false;

  const goingToEmptyColumn = destCol.cards.length === 0;
  const limit = maxMovableCount(freeCells, tableau, goingToEmptyColumn ? destination.index : null);
  return cards.length <= limit;
}

export function executeMove(
  source: FreeCellMoveSource,
  destination: FreeCellMoveDestination,
  previousTableau: FreeCellColumn[],
  previousFreeCells: FreeCellSlot[],
  previousFoundations: FoundationPile[],
  previousScore: number,
  previousMoves: number,
): FreeCellMoveResult {
  const snapshot = createSnapshot(previousTableau, previousFreeCells, previousFoundations, previousScore, previousMoves);

  const tableau = previousTableau.map((col) => ({ id: col.id, cards: col.cards.map((c) => ({ ...c })) }));
  const freeCells = previousFreeCells.map((c) => (c ? { ...c } : null));
  const foundations = previousFoundations.map((f) => ({ id: f.id, suit: f.suit, cards: f.cards.map((c) => ({ ...c })) }));

  let movedCards: PlayingCard[];

  if (source.type === 'tableau') {
    const col = tableau[source.index];
    const cardIndex = source.cardIndex ?? col.cards.length - 1;
    movedCards = col.cards.splice(cardIndex).map((c) => ({ ...c }));
  } else if (source.type === 'freecell') {
    movedCards = [freeCells[source.index]!];
    freeCells[source.index] = null;
  } else {
    const foundation = foundations[source.index];
    const card = foundation.cards.pop()!;
    if (foundation.cards.length === 0) foundation.suit = null;
    movedCards = [card];
  }

  let score = previousScore;

  if (destination.type === 'tableau') {
    tableau[destination.index].cards.push(...movedCards);
  } else if (destination.type === 'freecell') {
    freeCells[destination.index] = movedCards[0];
  } else {
    const foundation = foundations[destination.index];
    if (foundation.suit === null) foundation.suit = movedCards[0].suit;
    foundation.cards.push(movedCards[0]);
    score += 15;
  }

  const move: FreeCellMove = {
    source,
    destination,
    cards: movedCards.map((c) => ({ ...c })),
    previousState: snapshot,
  };

  return { tableau, freeCells, foundations, score, moves: previousMoves + 1, move };
}
