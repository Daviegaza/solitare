import { create } from 'zustand';
import type {
  GameSession,
  GameSnapshot,
  GameMove,
  GameMode,
  GameStatus,
  DrawMode,
  ScoringMode,
  Difficulty,
  TableauColumn,
  FoundationPile,
  StockPile,
  WastePile,
  MoveSource,
  MoveDestination,
  Hint,
} from '@/types';
import { createDeck, dealGame, createSnapshot, restoreSnapshot } from '@/engine';
import {
  isValidMove,
  executeMove,
  drawFromStock,
  checkWin,
} from '@/engine/moves/executor';
import {
  generateHints,
  getBestHint,
  canAutoComplete,
  generateAutoCompleteMoves,
} from '@/engine';
import { saveGame, clearGame, loadGame } from '@/engine/persistence/storage';
import {
  calculateCompletionBonus,
  calculateXP,
} from '@/engine/scoring/calculator';
import { getDailySeed } from '@/services/dailyChallenge';

type AutoCompleteStep = { source: MoveSource; destination: MoveDestination };

export interface GameStore {
  // Game state
  session: GameSession | null;
  tableau: TableauColumn[];
  foundations: FoundationPile[];
  stock: StockPile;
  waste: WastePile;
  score: number;
  moves: number;
  stockPasses: number;
  hintsUsed: number;
  undosUsed: number;
  faceDownRevealed: number;
  moveHistory: GameMove[];
  status: GameStatus;
  selectedSource: MoveSource | null;
  currentHint: Hint | null;
  autoCompleteMoves: AutoCompleteStep[];
  isAutoCompleting: boolean;
  lastMoveInvalid: boolean;
  gameMode: GameMode;
  drawMode: DrawMode;
  difficulty: Difficulty;

  // Actions
  startNewGame: (mode: GameMode, drawMode: DrawMode, difficulty?: Difficulty, seed?: string, stockPassLimit?: number) => void;
  startDailyChallenge: (seed: string, drawMode: DrawMode) => void;
  selectCard: (source: MoveSource) => void;
  moveToDestination: (destination: MoveDestination) => void;
  clearSelection: () => void;
  drawStock: () => void;
  undoMove: () => void;
  requestHint: () => Hint | null;
  clearHint: () => void;
  startAutoComplete: () => void;
  processAutoCompleteStep: () => boolean;
  cancelAutoComplete: () => void;
  flipTableauCard: (columnIndex: number) => void;
  pauseGame: () => void;
  resumeGame: () => void;
  resetGame: () => void;
  saveCurrentGame: () => void;
  loadSavedGame: () => boolean;
}

export const useGameStore = create<GameStore>((set, get) => ({
  session: null,
  tableau: [],
  foundations: [],
  stock: { cards: [] },
  waste: { cards: [] },
  score: 0,
  moves: 0,
  stockPasses: 0,
  hintsUsed: 0,
  undosUsed: 0,
  faceDownRevealed: 0,
  moveHistory: [],
  status: 'idle',
  selectedSource: null,
  currentHint: null,
  autoCompleteMoves: [],
  isAutoCompleting: false,
  lastMoveInvalid: false,
  gameMode: 'classic-draw-one',
  drawMode: 'draw-one',
  difficulty: 'easy',

  startNewGame: (mode, drawMode, difficulty = 'easy', seed, stockPassLimit = 0) => {
    const deck = createDeck();
    const deal = dealGame(deck, seed);

    set({
      tableau: deal.tableau,
      foundations: deal.foundations,
      stock: deal.stock,
      waste: deal.waste,
      score: 0,
      moves: 0,
      stockPasses: 0,
      hintsUsed: 0,
      undosUsed: 0,
      faceDownRevealed: 0,
      moveHistory: [],
      status: 'playing',
      selectedSource: null,
      currentHint: null,
      autoCompleteMoves: [],
      isAutoCompleting: false,
      lastMoveInvalid: false,
      gameMode: mode,
      drawMode,
      difficulty,
    });
  },

  startDailyChallenge: (seed, drawMode) => {
    get().startNewGame('daily-challenge', drawMode, 'medium', seed, 0);
  },

  selectCard: (source) => {
    const state = get();
    if (state.status !== 'playing') return;

    // Handle tap-to-move: if there's already a selected card, try to move it
    if (state.selectedSource) {
      if (source.type === 'stock') {
        get().drawStock();
        set({ selectedSource: null });
        return;
      }
      const dest: MoveDestination = { type: source.type as 'tableau' | 'foundation' | 'waste', index: source.index };
      get().moveToDestination(dest);
      return;
    }

    if (source.type === 'stock') {
      get().drawStock();
      return;
    }

    set({ selectedSource: source, currentHint: null });
  },

  moveToDestination: (destination) => {
    const state = get();
    if (state.status !== 'playing') return false;
    if (!state.selectedSource) return false;

    const source = state.selectedSource;

    if (!isValidMove(source, destination, state.tableau, state.foundations, state.waste)) {
      set({ lastMoveInvalid: true, selectedSource: null });
      setTimeout(() => set({ lastMoveInvalid: false }), 400);
      return false;
    }

    const result = executeMove(
      source,
      destination,
      state.tableau,
      state.foundations,
      state.stock,
      state.waste,
      state.score,
      state.moves,
      state.stockPasses,
      state.hintsUsed,
      state.undosUsed,
      state.faceDownRevealed,
      true,
    );

    set({
      tableau: result.tableau,
      foundations: result.foundations,
      stock: result.stock,
      waste: result.waste,
      score: result.score,
      moves: result.moves,
      stockPasses: result.stockPasses,
      faceDownRevealed: result.faceDownRevealed,
      moveHistory: [...state.moveHistory, result.move],
      selectedSource: null,
      currentHint: null,
    });

    // Check win
    if (checkWin(result.foundations)) {
      const finalScore = result.score + calculateCompletionBonus(
        state.session?.elapsedTime ?? 0,
        state.hintsUsed,
        state.undosUsed,
        state.drawMode,
      );
      set({
        status: 'won',
        score: finalScore,
      });
    }

    return true;
  },

  clearSelection: () => set({ selectedSource: null }),

  drawStock: () => {
    const state = get();
    if (state.status !== 'playing') return;

    const result = drawFromStock(
      state.stock,
      state.waste,
      state.drawMode,
      state.stockPasses,
      state.session?.stockPassLimit ?? 0,
    );

    set({
      stock: result.stock,
      waste: result.waste,
      stockPasses: result.stockPasses,
      selectedSource: null,
    });
  },

  undoMove: () => {
    const state = get();
    if (state.status !== 'playing') return;
    if (state.moveHistory.length === 0) return;

    const newHistory = [...state.moveHistory];
    const lastMove = newHistory.pop()!;
    const snapshot = lastMove.previousState;

    const restored = restoreSnapshot(snapshot);

    set({
      tableau: restored.tableau,
      foundations: restored.foundations,
      stock: restored.stock,
      waste: restored.waste,
      score: restored.score,
      moves: restored.moves,
      stockPasses: restored.stockPasses,
      undosUsed: state.undosUsed + 1,
      moveHistory: newHistory,
      selectedSource: null,
      currentHint: null,
      lastMoveInvalid: false,
    });
  },

  requestHint: () => {
    const state = get();
    const hints = generateHints(state.tableau, state.foundations, state.waste, state.stock);
    const best = hints.length > 0 ? hints[0] : null;

    if (best) {
      set({ currentHint: best, hintsUsed: state.hintsUsed + 1 });
    }

    return best;
  },

  clearHint: () => set({ currentHint: null }),

  startAutoComplete: () => {
    const state = get();
    const moves = generateAutoCompleteMoves(
      state.tableau,
      state.foundations,
      state.waste,
      state.stock,
    );
    set({ autoCompleteMoves: moves, isAutoCompleting: true });
  },

  processAutoCompleteStep: () => {
    const state = get();
    if (!state.isAutoCompleting || state.autoCompleteMoves.length === 0) {
      set({ isAutoCompleting: false });
      return false;
    }

    const [nextMove, ...remaining] = state.autoCompleteMoves;

    if (!isValidMove(nextMove.source, nextMove.destination, state.tableau, state.foundations, state.waste)) {
      set({ isAutoCompleting: false, autoCompleteMoves: [] });
      return false;
    }

    const result = executeMove(
      nextMove.source,
      nextMove.destination,
      state.tableau,
      state.foundations,
      state.stock,
      state.waste,
      state.score,
      state.moves,
      state.stockPasses,
      state.hintsUsed,
      state.undosUsed,
      state.faceDownRevealed,
      true,
    );

    set({
      tableau: result.tableau,
      foundations: result.foundations,
      stock: result.stock,
      waste: result.waste,
      score: result.score,
      moves: result.moves,
      autoCompleteMoves: remaining,
      moveHistory: [...state.moveHistory, result.move],
    });

    if (remaining.length === 0 || checkWin(result.foundations)) {
      const finalScore = state.score + calculateCompletionBonus(
        state.session?.elapsedTime ?? 0,
        state.hintsUsed,
        state.undosUsed,
        state.drawMode,
      );
      set({ status: 'won', score: finalScore, isAutoCompleting: false });
      return false;
    }

    return true;
  },

  cancelAutoComplete: () => set({ isAutoCompleting: false, autoCompleteMoves: [] }),

  flipTableauCard: (columnIndex) => {
    const state = get();
    if (state.status !== 'playing') return;

    const col = state.tableau[columnIndex];
    if (!col || col.cards.length === 0) return;

    const top = col.cards[col.cards.length - 1];
    if (top.faceUp) return;

    const newTableau = state.tableau.map((c, i) => {
      if (i !== columnIndex) return c;
      const cards = [...c.cards];
      cards[cards.length - 1] = { ...cards[cards.length - 1], faceUp: true };
      return { ...c, cards };
    });

    set({
      tableau: newTableau,
      faceDownRevealed: state.faceDownRevealed + 1,
    });
  },

  pauseGame: () => {
    set({ status: 'paused' });
    get().saveCurrentGame();
  },

  resumeGame: () => set({ status: 'playing' }),

  resetGame: () => {
    const state = get();
    get().startNewGame(state.gameMode, state.drawMode, state.difficulty);
  },

  saveCurrentGame: () => {
    const state = get();
    const snapshot = createSnapshot(
      state.tableau, state.foundations, state.stock, state.waste,
      state.score, state.moves, state.stockPasses, state.hintsUsed,
      state.undosUsed, state.faceDownRevealed,
    );

    const session: GameSession = {
      id: `session_${Date.now()}`,
      mode: state.gameMode,
      drawMode: state.drawMode,
      difficulty: state.difficulty,
      status: state.status,
      snapshot,
      moveHistory: state.moveHistory,
      startTime: Date.now(),
      elapsedTime: 0,
      pausedAt: state.status === 'paused' ? Date.now() : null,
      completedAt: null,
      stockPassLimit: 0,
      autoFlip: true,
      autoFoundation: true,
      scoringMode: 'standard',
    };

    saveGame(session);
  },

  loadSavedGame: () => {
    const saved = loadGame();
    if (!saved) return false;

    const snap = saved.snapshot;
    set({
      tableau: snap.tableau,
      foundations: snap.foundations,
      stock: snap.stock,
      waste: snap.waste,
      score: snap.score,
      moves: snap.moves,
      stockPasses: snap.stockPasses,
      hintsUsed: snap.hintsUsed,
      undosUsed: snap.undosUsed,
      faceDownRevealed: snap.faceDownRevealed,
      moveHistory: saved.moveHistory,
      status: 'playing',
      gameMode: saved.mode,
      drawMode: saved.drawMode,
      difficulty: saved.difficulty,
    });
    return true;
  },
}));
