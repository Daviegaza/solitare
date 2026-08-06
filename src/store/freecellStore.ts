import { create } from 'zustand';
import type { FoundationPile } from '@/types';
import type {
  FreeCellColumn,
  FreeCellSlot,
  FreeCellMove,
  FreeCellMoveSource,
  FreeCellMoveDestination,
  FreeCellStatus,
  FreeCellHint,
} from '@/types/freecell';
import { createDeck } from '@/engine/deck/create';
import { dealFreeCellGame, isValidMove, executeMove, restoreSnapshot, checkWin, generateHints } from '@/engine/freecell';

export interface FreeCellStore {
  tableau: FreeCellColumn[];
  freeCells: FreeCellSlot[];
  foundations: FoundationPile[];
  score: number;
  moves: number;
  hintsUsed: number;
  undosUsed: number;
  moveHistory: FreeCellMove[];
  status: FreeCellStatus;
  selectedSource: FreeCellMoveSource | null;
  currentHint: FreeCellHint | null;
  lastMoveInvalid: boolean;

  startNewGame: (seed?: string) => void;
  selectCard: (source: FreeCellMoveSource) => void;
  moveToDestination: (destination: FreeCellMoveDestination) => boolean;
  clearSelection: () => void;
  undoMove: () => void;
  requestHint: () => FreeCellHint | null;
  clearHint: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
}

export const useFreeCellStore = create<FreeCellStore>((set, get) => ({
  tableau: [],
  freeCells: [null, null, null, null],
  foundations: [],
  score: 0,
  moves: 0,
  hintsUsed: 0,
  undosUsed: 0,
  moveHistory: [],
  status: 'idle',
  selectedSource: null,
  currentHint: null,
  lastMoveInvalid: false,

  startNewGame: (seed) => {
    const deal = dealFreeCellGame(createDeck(), seed);
    set({
      tableau: deal.tableau,
      freeCells: deal.freeCells,
      foundations: deal.foundations,
      score: 0,
      moves: 0,
      hintsUsed: 0,
      undosUsed: 0,
      moveHistory: [],
      status: 'playing',
      selectedSource: null,
      currentHint: null,
      lastMoveInvalid: false,
    });
  },

  selectCard: (source) => {
    const state = get();
    if (state.status !== 'playing') return;

    if (state.selectedSource) {
      const dest: FreeCellMoveDestination = { type: source.type, index: source.index };
      get().moveToDestination(dest);
      return;
    }

    set({ selectedSource: source, currentHint: null });
  },

  moveToDestination: (destination) => {
    const state = get();
    if (state.status !== 'playing' || !state.selectedSource) return false;

    const source = state.selectedSource;
    if (!isValidMove(source, destination, state.tableau, state.freeCells, state.foundations)) {
      set({ lastMoveInvalid: true, selectedSource: null });
      setTimeout(() => set({ lastMoveInvalid: false }), 400);
      return false;
    }

    const result = executeMove(source, destination, state.tableau, state.freeCells, state.foundations, state.score, state.moves);

    set({
      tableau: result.tableau,
      freeCells: result.freeCells,
      foundations: result.foundations,
      score: result.score,
      moves: result.moves,
      moveHistory: [...state.moveHistory, result.move],
      selectedSource: null,
      currentHint: null,
    });

    if (checkWin(result.foundations)) {
      set({ status: 'won', score: result.score + 200 });
    }

    return true;
  },

  clearSelection: () => set({ selectedSource: null }),

  undoMove: () => {
    const state = get();
    if (state.status !== 'playing' || state.moveHistory.length === 0) return;

    const newHistory = [...state.moveHistory];
    const lastMove = newHistory.pop()!;
    const restored = restoreSnapshot(lastMove.previousState);

    set({
      tableau: restored.tableau,
      freeCells: restored.freeCells,
      foundations: restored.foundations,
      score: restored.score,
      moves: restored.moves,
      undosUsed: state.undosUsed + 1,
      moveHistory: newHistory,
      selectedSource: null,
      currentHint: null,
      lastMoveInvalid: false,
    });
  },

  requestHint: () => {
    const state = get();
    const hints = generateHints(state.tableau, state.freeCells, state.foundations);
    const best = hints.length > 0 ? hints[0] : null;
    if (best) set({ currentHint: best, hintsUsed: state.hintsUsed + 1 });
    return best;
  },

  clearHint: () => set({ currentHint: null }),

  pauseGame: () => set({ status: 'paused' }),
  resumeGame: () => set({ status: 'playing' }),
}));
