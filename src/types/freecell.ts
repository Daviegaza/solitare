import type { PlayingCard, FoundationPile } from './cards';

export interface FreeCellColumn {
  id: string;
  cards: PlayingCard[];
}

export type FreeCellSlot = PlayingCard | null;

export type FreeCellPileType = 'tableau' | 'freecell' | 'foundation';

export interface FreeCellMoveSource {
  type: FreeCellPileType;
  index: number;
  cardIndex?: number;
}

export interface FreeCellMoveDestination {
  type: FreeCellPileType;
  index: number;
}

export interface FreeCellSnapshot {
  tableau: FreeCellColumn[];
  freeCells: FreeCellSlot[];
  foundations: FoundationPile[];
  score: number;
  moves: number;
}

export interface FreeCellMove {
  source: FreeCellMoveSource;
  destination: FreeCellMoveDestination;
  cards: PlayingCard[];
  previousState: FreeCellSnapshot;
}

export interface FreeCellHint {
  source: FreeCellMoveSource;
  destination: FreeCellMoveDestination;
  priority: number;
  description: string;
}

export type FreeCellStatus = 'idle' | 'playing' | 'paused' | 'won';
