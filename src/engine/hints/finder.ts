import type {
  TableauColumn,
  FoundationPile,
  StockPile,
  WastePile,
  Hint,
  MoveSource,
  MoveDestination,
} from '@/types';
import {
  getMovableSequence,
  getTopCard,
  canMoveTableauToTableau,
  canMoveToFoundation,
  canMoveFoundationToTableau,
} from '@/engine/rules/validation';
import { RANK_ORDER } from '@/constants/game';

/** Generate all valid hints for the current game state, sorted by priority */
export function generateHints(
  tableau: TableauColumn[],
  foundations: FoundationPile[],
  waste: WastePile,
  stock: StockPile,
): Hint[] {
  const hints: Hint[] = [];

  // 1. Moves that reveal a face-down tableau card (highest priority)
  for (let srcIdx = 0; srcIdx < tableau.length; srcIdx++) {
    const srcCol = tableau[srcIdx];
    const top = getTopCard(srcCol);
    if (!top) continue;

    // Check if moving this card would reveal a face-down card
    const faceUpCards = srcCol.cards.filter((c) => c.faceUp);
    const wouldReveal = faceUpCards.length === 1 &&
      srcCol.cards.length > 1 &&
      !srcCol.cards[srcCol.cards.length - 2].faceUp;

    // Try tableau destinations
    for (let destIdx = 0; destIdx < tableau.length; destIdx++) {
      if (srcIdx === destIdx) continue;
      if (canMoveTableauToTableau(srcCol, tableau[destIdx], srcCol.cards.length - 1)) {
        hints.push({
          source: { type: 'tableau', index: srcIdx, cardIndex: srcCol.cards.length - 1 },
          destination: { type: 'tableau', index: destIdx },
          priority: wouldReveal ? 0 : 3,
          description: wouldReveal
            ? 'Reveal face-down card and reorganize'
            : 'Reorganize tableau',
          type: wouldReveal ? 'reveal' : 'tableau',
        });
      }
    }

    // Try foundation
    if (canMoveToFoundation(top, foundations.find((f) => f.suit === null || f.suit === top.suit) || foundations[0])) {
      const dest = foundations.findIndex((f) => canMoveToFoundation(top, f));
      if (dest >= 0) {
        hints.push({
          source: { type: 'tableau', index: srcIdx, cardIndex: srcCol.cards.length - 1 },
          destination: { type: 'foundation', index: dest },
          priority: wouldReveal ? 1 : 2,
          description: 'Move to foundation',
          type: 'foundation',
        });
      }
    }
  }

  // 2. Move King to empty column
  for (let srcIdx = 0; srcIdx < tableau.length; srcIdx++) {
    const srcCol = tableau[srcIdx];
    const top = getTopCard(srcCol);
    if (!top || top.rank !== 'K') continue;

    // Only suggest if there's a valid sequence starting with King
    const faceUpCards = srcCol.cards.filter((c) => c.faceUp);
    const kingIdx = srcCol.cards.findIndex(
      (c) => c.faceUp && c.rank === 'K'
    );

    for (let destIdx = 0; destIdx < tableau.length; destIdx++) {
      if (srcIdx === destIdx) continue;
      if (tableau[destIdx].cards.length === 0 && kingIdx >= 0) {
        hints.push({
          source: { type: 'tableau', index: srcIdx, cardIndex: kingIdx },
          destination: { type: 'tableau', index: destIdx },
          priority: 4,
          description: 'Move King to empty column',
          type: 'tableau',
        });
      }
    }
  }

  // 3. Waste to tableau
  if (waste.cards.length > 0) {
    const wasteCard = waste.cards[waste.cards.length - 1];
    for (let destIdx = 0; destIdx < tableau.length; destIdx++) {
      const destCol = tableau[destIdx];
      if (destCol.cards.length === 0) {
        if (wasteCard.rank === 'K') {
          hints.push({
            source: { type: 'waste', index: 0 },
            destination: { type: 'tableau', index: destIdx },
            priority: 4,
            description: 'Play King to empty column',
            type: 'waste',
          });
        }
        continue;
      }
      const destTop = destCol.cards[destCol.cards.length - 1];
      if (!destTop.faceUp) continue;
      if (RANK_ORDER.indexOf(destTop.rank) - RANK_ORDER.indexOf(wasteCard.rank) === 1 &&
          destTop.color !== wasteCard.color) {
        hints.push({
          source: { type: 'waste', index: 0 },
          destination: { type: 'tableau', index: destIdx },
          priority: 5,
          description: 'Play waste card',
          type: 'waste',
        });
      }
    }

    // Waste to foundation
    for (let fIdx = 0; fIdx < foundations.length; fIdx++) {
      if (canMoveToFoundation(wasteCard, foundations[fIdx])) {
        hints.push({
          source: { type: 'waste', index: 0 },
          destination: { type: 'foundation', index: fIdx },
          priority: 2,
          description: 'Move waste to foundation',
          type: 'foundation',
        });
      }
    }
  }

  // 4. Foundation back to tableau (for strategic reasons)
  for (let fIdx = 0; fIdx < foundations.length; fIdx++) {
    const f = foundations[fIdx];
    if (f.cards.length === 0) continue;
    const top = f.cards[f.cards.length - 1];

    for (let destIdx = 0; destIdx < tableau.length; destIdx++) {
      const destCol = tableau[destIdx];
      if (destCol.cards.length === 0) {
        if (top.rank === 'K') {
          hints.push({
            source: { type: 'foundation', index: fIdx },
            destination: { type: 'tableau', index: destIdx },
            priority: 8,
            description: 'Move from foundation to empty column',
            type: 'tableau',
          });
        }
        continue;
      }
      if (canMoveFoundationToTableau(top, destCol)) {
        hints.push({
          source: { type: 'foundation', index: fIdx },
          destination: { type: 'tableau', index: destIdx },
          priority: 8,
          description: 'Reclaim card from foundation',
          type: 'tableau',
        });
      }
    }
  }

  // 5. Stock draw suggestion
  if (stock.cards.length > 0) {
    hints.push({
      source: { type: 'stock', index: 0 },
      destination: { type: 'waste', index: 0 },
      priority: 6,
      description: 'Draw from stock',
      type: 'stock',
    });
  }

  // Sort by priority
  hints.sort((a, b) => a.priority - b.priority);

  // Deduplicate
  const seen = new Set<string>();
  const unique: Hint[] = [];
  for (const hint of hints) {
    const key = `${hint.source.type}_${hint.source.index}_${hint.source.cardIndex}_${hint.destination.type}_${hint.destination.index}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(hint);
    }
  }

  return unique;
}

/** Get a single best hint */
export function getBestHint(
  tableau: TableauColumn[],
  foundations: FoundationPile[],
  waste: WastePile,
  stock: StockPile,
): Hint | null {
  const hints = generateHints(tableau, foundations, waste, stock);
  return hints.length > 0 ? hints[0] : null;
}
