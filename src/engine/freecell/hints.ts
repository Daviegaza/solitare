import type { FoundationPile } from '@/types';
import type { FreeCellColumn, FreeCellSlot, FreeCellHint } from '@/types/freecell';
import { canPlaceOnTableau, canMoveToFoundation } from './rules';

/** Lightweight, 1-ply hint suggestions: foundation moves first, then any
 *  legal tableau reorganization, then parking a card in a free cell. */
export function generateHints(
  tableau: FreeCellColumn[],
  freeCells: FreeCellSlot[],
  foundations: FoundationPile[],
): FreeCellHint[] {
  const hints: FreeCellHint[] = [];

  for (let ci = 0; ci < tableau.length; ci++) {
    const col = tableau[ci];
    if (col.cards.length === 0) continue;
    const top = col.cards[col.cards.length - 1];

    const fIdx = foundations.findIndex((f) => canMoveToFoundation(top, f));
    if (fIdx >= 0) {
      hints.push({
        source: { type: 'tableau', index: ci, cardIndex: col.cards.length - 1 },
        destination: { type: 'foundation', index: fIdx },
        priority: 0,
        description: 'Move to foundation',
      });
    }

    for (let di = 0; di < tableau.length; di++) {
      if (di === ci) continue;
      if (canPlaceOnTableau(top, tableau[di])) {
        hints.push({
          source: { type: 'tableau', index: ci, cardIndex: col.cards.length - 1 },
          destination: { type: 'tableau', index: di },
          priority: 1,
          description: 'Reorganize tableau',
        });
      }
    }
  }

  for (let fc = 0; fc < freeCells.length; fc++) {
    const card = freeCells[fc];
    if (!card) continue;
    const fIdx = foundations.findIndex((f) => canMoveToFoundation(card, f));
    if (fIdx >= 0) {
      hints.push({
        source: { type: 'freecell', index: fc },
        destination: { type: 'foundation', index: fIdx },
        priority: 0,
        description: 'Move free cell card to foundation',
      });
    }
    for (let di = 0; di < tableau.length; di++) {
      if (canPlaceOnTableau(card, tableau[di])) {
        hints.push({
          source: { type: 'freecell', index: fc },
          destination: { type: 'tableau', index: di },
          priority: 1,
          description: 'Play free cell card to tableau',
        });
      }
    }
  }

  const emptyCellIndex = freeCells.findIndex((c) => c === null);
  if (emptyCellIndex >= 0) {
    for (let ci = 0; ci < tableau.length; ci++) {
      if (tableau[ci].cards.length === 0) continue;
      hints.push({
        source: { type: 'tableau', index: ci, cardIndex: tableau[ci].cards.length - 1 },
        destination: { type: 'freecell', index: emptyCellIndex },
        priority: 2,
        description: 'Park a card in a free cell',
      });
    }
  }

  hints.sort((a, b) => a.priority - b.priority);
  return hints;
}
