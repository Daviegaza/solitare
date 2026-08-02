import type {
  PlayingCard,
  TableauColumn,
  FoundationPile,
  StockPile,
  WastePile,
  GameMove,
  GameSnapshot,
  MoveSource,
  MoveDestination,
  DrawMode,
} from '@/types';
import {
  getMovableSequence,
  isValidSequence,
  canMoveTableauToTableau,
  canMoveToFoundation,
  canMoveFoundationToTableau,
  getTopCard,
} from '@/engine/rules/validation';
import { RANK_ORDER } from '@/constants/game';
import { calculateScoreForMove, type ScoreAction } from '@/engine/scoring/calculator';

/** Create a deep-copy snapshot of the full game state */
export function createSnapshot(
  tableau: TableauColumn[],
  foundations: FoundationPile[],
  stock: StockPile,
  waste: WastePile,
  score: number,
  moves: number,
  stockPasses: number,
  hintsUsed: number,
  undosUsed: number,
  faceDownRevealed: number,
): GameSnapshot {
  return {
    tableau: tableau.map((col) => ({
      id: col.id,
      cards: col.cards.map((c) => ({ ...c })),
    })),
    foundations: foundations.map((f) => ({
      id: f.id,
      suit: f.suit,
      cards: f.cards.map((c) => ({ ...c })),
    })),
    stock: { cards: stock.cards.map((c) => ({ ...c })) },
    waste: { cards: waste.cards.map((c) => ({ ...c })) },
    score,
    moves,
    stockPasses,
    hintsUsed,
    undosUsed,
    faceDownRevealed,
  };
}

/** Restore game state from a snapshot */
export function restoreSnapshot(snapshot: GameSnapshot) {
  return {
    tableau: snapshot.tableau.map((col) => ({
      id: col.id,
      cards: col.cards.map((c) => ({ ...c })),
    })),
    foundations: snapshot.foundations.map((f) => ({
      id: f.id,
      suit: f.suit,
      cards: f.cards.map((c) => ({ ...c })),
    })),
    stock: { cards: snapshot.stock.cards.map((c) => ({ ...c })) },
    waste: { cards: snapshot.waste.cards.map((c) => ({ ...c })) },
    score: snapshot.score,
    moves: snapshot.moves,
    stockPasses: snapshot.stockPasses,
    hintsUsed: snapshot.hintsUsed,
    undosUsed: snapshot.undosUsed,
    faceDownRevealed: snapshot.faceDownRevealed,
  };
}

export interface MoveResult {
  tableau: TableauColumn[];
  foundations: FoundationPile[];
  stock: StockPile;
  waste: WastePile;
  move: GameMove;
  score: number;
  moves: number;
  stockPasses: number;
  hintsUsed: number;
  undosUsed: number;
  faceDownRevealed: number;
  valid: boolean;
  wasFlipped: boolean;
}

/** Validate if a move is valid given current game state */
export function isValidMove(
  source: MoveSource,
  destination: MoveDestination,
  tableau: TableauColumn[],
  foundations: FoundationPile[],
  waste: WastePile,
): boolean {
  if (source.type === 'tableau' && destination.type === 'tableau') {
    const srcCol = tableau[source.index];
    const destCol = tableau[destination.index];
    if (!srcCol || !destCol) return false;
    const cardIndex = source.cardIndex ?? srcCol.cards.length - 1;
    return canMoveTableauToTableau(srcCol, destCol, cardIndex);
  }

  if (source.type === 'tableau' && destination.type === 'foundation') {
    const col = tableau[source.index];
    if (!col || col.cards.length === 0) return false;
    const top = getTopCard(col);
    if (!top) return false;
    return canMoveToFoundation(top, foundations[destination.index]);
  }

  if (source.type === 'waste' && destination.type === 'tableau') {
    if (waste.cards.length === 0) return false;
    const card = waste.cards[waste.cards.length - 1];
    const destCol = tableau[destination.index];
    if (!destCol) return false;
    if (destCol.cards.length === 0) return card.rank === 'K';
    const destTop = destCol.cards[destCol.cards.length - 1];
    if (!destTop.faceUp) return false;
    return RANK_ORDER.indexOf(destTop.rank) - RANK_ORDER.indexOf(card.rank) === 1 &&
      destTop.color !== card.color;
  }

  if (source.type === 'waste' && destination.type === 'foundation') {
    if (waste.cards.length === 0) return false;
    const card = waste.cards[waste.cards.length - 1];
    return canMoveToFoundation(card, foundations[destination.index]);
  }

  if (source.type === 'foundation' && destination.type === 'tableau') {
    const f = foundations[source.index];
    if (f.cards.length === 0) return false;
    const card = f.cards[f.cards.length - 1];
    return canMoveFoundationToTableau(card, tableau[destination.index]);
  }

  return false;
}

/** Execute a validated move and return the new game state */
export function executeMove(
  source: MoveSource,
  destination: MoveDestination,
  previousTableau: TableauColumn[],
  previousFoundations: FoundationPile[],
  previousStock: StockPile,
  previousWaste: WastePile,
  previousScore: number,
  previousMoves: number,
  previousStockPasses: number,
  previousHintsUsed: number,
  previousUndosUsed: number,
  previousFaceDownRevealed: number,
  autoFlip: boolean,
): MoveResult {
  // Deep clone everything
  const tableau = previousTableau.map((col) => ({
    id: col.id,
    cards: col.cards.map((c) => ({ ...c })),
  }));
  const foundations = previousFoundations.map((f) => ({
    id: f.id,
    suit: f.suit,
    cards: f.cards.map((c) => ({ ...c })),
  }));
  const stock = { cards: previousStock.cards.map((c) => ({ ...c })) };
  const waste = { cards: previousWaste.cards.map((c) => ({ ...c })) };

  let wasFlipped = false;
  let movedCards: PlayingCard[] = [];
  let wasFaceDown = false;
  let scoreAction: ScoreAction = 'waste_to_tableau';
  let newScore = previousScore;
  let newFaceDownRevealed = previousFaceDownRevealed;

  const snapshot = createSnapshot(
    previousTableau, previousFoundations, previousStock, previousWaste,
    previousScore, previousMoves, previousStockPasses, previousHintsUsed,
    previousUndosUsed, previousFaceDownRevealed,
  );

  // --- Source removal ---
  if (source.type === 'tableau') {
    const srcCol = tableau[source.index];
    const cardIndex = source.cardIndex ?? srcCol.cards.length - 1;
    const sequence = getMovableSequence(srcCol, cardIndex);
    movedCards = srcCol.cards.splice(cardIndex).map((c: PlayingCard) => ({ ...c }));

    // Check if we revealed a face-down card
    if (srcCol.cards.length > 0) {
      const newTop = srcCol.cards[srcCol.cards.length - 1];
      if (!newTop.faceUp) {
        if (autoFlip) {
          newTop.faceUp = true;
          wasFlipped = true;
          newFaceDownRevealed++;
          scoreAction = 'reveal_face_down';
        }
      }
    }
    if (scoreAction === 'waste_to_tableau') scoreAction = 'tableau_to_tableau';

  } else if (source.type === 'waste') {
    movedCards = [waste.cards.pop()!].map((c) => ({ ...c }));
    scoreAction = 'waste_to_tableau';

  } else if (source.type === 'foundation') {
    const f = foundations[source.index];
    const card = f.cards.pop()!;
    if (f.cards.length === 0) f.suit = null;
    movedCards = [{ ...card }];
    scoreAction = 'foundation_to_tableau';
  }

  // --- Destination placement ---
  if (destination.type === 'tableau') {
    const destCol = tableau[destination.index];
    for (const card of movedCards) {
      card.faceUp = true;
      destCol.cards.push(card);
    }
    if (source.type === 'waste') scoreAction = 'waste_to_tableau';
  } else if (destination.type === 'foundation') {
    const destFound = foundations[destination.index];
    if (destFound.suit === null && movedCards.length === 1) {
      destFound.suit = movedCards[0].suit;
    }
    for (const card of movedCards) {
      card.faceUp = true;
      destFound.cards.push(card);
    }
    scoreAction = source.type === 'waste' ? 'waste_to_foundation' : 'tableau_to_foundation';
  }

  // Calculate score
  newScore = previousScore + calculateScoreForMove(scoreAction);

  const move: GameMove = {
    source,
    destination,
    cards: movedCards.map((c) => ({ ...c })),
    wasFaceDown,
    previousState: snapshot,
  };

  return {
    tableau,
    foundations,
    stock,
    waste,
    move,
    score: newScore,
    moves: previousMoves + 1,
    stockPasses: previousStockPasses,
    hintsUsed: previousHintsUsed,
    undosUsed: previousUndosUsed,
    faceDownRevealed: newFaceDownRevealed,
    valid: true,
    wasFlipped,
  };
}

/** Draw from stock to waste based on draw mode */
export function drawFromStock(
  stock: StockPile,
  waste: WastePile,
  drawMode: DrawMode,
  stockPasses: number,
  stockPassLimit: number,
): { stock: StockPile; waste: WastePile; stockPasses: number; recycled: boolean } {
  let newStockCards = [...stock.cards];
  let newWasteCards = [...waste.cards];
  let newPasses = stockPasses;
  let recycled = false;

  const drawCount = drawMode === 'draw-three' ? 3 : 1;

  if (newStockCards.length === 0) {
    // Check pass limit
    if (stockPassLimit > 0 && newPasses >= stockPassLimit) {
      return { stock: { cards: newStockCards }, waste: { cards: newWasteCards }, stockPasses: newPasses, recycled: false };
    }
    // Recycle waste back to stock
    newStockCards = newWasteCards.reverse().map((c) => {
      c.faceUp = false;
      return c;
    });
    newWasteCards = [];
    newPasses++;
    recycled = true;
  }

  // Draw cards
  const cardsToDraw = Math.min(drawCount, newStockCards.length);
  const drawn = newStockCards.splice(-cardsToDraw, cardsToDraw);
  for (const card of drawn) {
    card.faceUp = true;
    newWasteCards.push(card);
  }

  return {
    stock: { cards: newStockCards },
    waste: { cards: newWasteCards },
    stockPasses: newPasses,
    recycled,
  };
}

/** Check win condition: all foundations have 13 cards each */
export function checkWin(foundations: FoundationPile[]): boolean {
  return foundations.every((f) => f.cards.length === 13);
}
