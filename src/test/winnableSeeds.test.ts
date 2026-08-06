import { describe, it, expect } from 'vitest';
import { createDeck, dealGame } from '@/engine';
import { isValidMove, executeMove, drawFromStock, checkWin } from '@/engine/moves/executor';
import { findFoundationForCard } from '@/engine/rules/validation';
import type { DrawMode, FoundationPile, MoveDestination, MoveSource, StockPile, TableauColumn, WastePile } from '@/types';
import replaySamples from './fixtures/winnableReplaySamples.json';

interface SolverMove {
  type: 'tf' | 'tt' | 'wf' | 'wt' | 'draw';
  ci?: number;
  idx?: number;
  di?: number;
  recycleFirst?: boolean;
}

interface ReplaySample {
  seed: string;
  drawMode: DrawMode;
  moves: SolverMove[];
}

/** Replays an offline-solver move path through the REAL game engine
 *  (isValidMove/executeMove/drawFromStock/checkWin) — the definitive check
 *  that a shipped "winnable" seed is actually winnable via the in-game moves
 *  a player can make, not just winnable in the standalone solver's own model. */
function replay(sample: ReplaySample) {
  const deal = dealGame(createDeck(), sample.seed);
  let tableau: TableauColumn[] = deal.tableau;
  let foundations: FoundationPile[] = deal.foundations;
  let stock: StockPile = deal.stock;
  let waste: WastePile = deal.waste;
  let score = 0;
  let moves = 0;
  let stockPasses = 0;

  for (const [i, move] of sample.moves.entries()) {
    if (move.type === 'draw') {
      const result = drawFromStock(stock, waste, sample.drawMode, stockPasses, 0);
      stock = result.stock;
      waste = result.waste;
      stockPasses = result.stockPasses;
      continue;
    }

    let source: MoveSource;
    let destination: MoveDestination;

    if (move.type === 'tf') {
      const col = tableau[move.ci!];
      const card = col.cards[move.idx!];
      const foundation = findFoundationForCard(card, foundations);
      if (!foundation) throw new Error(`[${sample.seed}] move ${i} (tf): no foundation accepts ${card.rank} of ${card.suit}`);
      source = { type: 'tableau', index: move.ci!, cardIndex: move.idx! };
      destination = { type: 'foundation', index: foundations.indexOf(foundation) };
    } else if (move.type === 'tt') {
      source = { type: 'tableau', index: move.ci!, cardIndex: move.idx! };
      destination = { type: 'tableau', index: move.di! };
    } else if (move.type === 'wf') {
      const card = waste.cards[waste.cards.length - 1];
      const foundation = findFoundationForCard(card, foundations);
      if (!foundation) throw new Error(`[${sample.seed}] move ${i} (wf): no foundation accepts ${card.rank} of ${card.suit}`);
      source = { type: 'waste', index: 0 };
      destination = { type: 'foundation', index: foundations.indexOf(foundation) };
    } else {
      source = { type: 'waste', index: 0 };
      destination = { type: 'tableau', index: move.di! };
    }

    const valid = isValidMove(source, destination, tableau, foundations, waste);
    if (!valid) {
      throw new Error(`[${sample.seed}] move ${i} (${move.type}) rejected by isValidMove: ${JSON.stringify({ source, destination })}`);
    }

    const result = executeMove(source, destination, tableau, foundations, stock, waste, score, moves, stockPasses, 0, 0, 0, true);
    tableau = result.tableau;
    foundations = result.foundations;
    stock = result.stock;
    waste = result.waste;
    score = result.score;
    moves = result.moves;
    stockPasses = result.stockPasses;
  }

  return { won: checkWin(foundations), moves };
}

describe('shipped winnable-seed pool replays to a real win', () => {
  const samples = replaySamples as ReplaySample[];

  it('has replay fixtures to check', () => {
    expect(samples.length).toBeGreaterThan(0);
  });

  for (const sample of samples) {
    it(`${sample.seed} (${sample.drawMode}) wins via real engine moves`, () => {
      const { won } = replay(sample);
      expect(won).toBe(true);
    });
  }
});
