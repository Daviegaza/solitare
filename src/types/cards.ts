export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';

export type Rank =
  | 'A'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K';

export type CardColor = 'red' | 'black';

export interface PlayingCard {
  id: string;
  suit: Suit;
  rank: Rank;
  value: number;
  color: CardColor;
  faceUp: boolean;
}

export interface Deck extends Array<PlayingCard> {}

export interface TableauColumn {
  id: string;
  cards: PlayingCard[];
}

export interface FoundationPile {
  id: string;
  suit: Suit | null;
  cards: PlayingCard[];
}

export interface StockPile {
  cards: PlayingCard[];
}

export interface WastePile {
  cards: PlayingCard[];
}

export type PileType = 'tableau' | 'foundation' | 'stock' | 'waste';

export interface MoveSource {
  type: PileType;
  index: number;
  cardIndex?: number;
}

export interface MoveDestination {
  type: PileType;
  index: number;
}

export interface GameMove {
  source: MoveSource;
  destination: MoveDestination;
  cards: PlayingCard[];
  wasFaceDown: boolean;
  previousState: GameSnapshot;
}

export interface GameSnapshot {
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
}

export type GameMode =
  | 'classic-draw-one'
  | 'classic-draw-three'
  | 'daily-challenge'
  | 'winning-deal'
  | 'time-trial'
  | 'relax'
  | 'vegas'
  | 'journey';

export type GameStatus = 'idle' | 'dealing' | 'playing' | 'paused' | 'won' | 'lost';

export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';

export type DrawMode = 'draw-one' | 'draw-three';

export interface GameSession {
  id: string;
  mode: GameMode;
  drawMode: DrawMode;
  difficulty: Difficulty;
  status: GameStatus;
  snapshot: GameSnapshot;
  moveHistory: GameMove[];
  startTime: number;
  elapsedTime: number;
  pausedAt: number | null;
  completedAt: number | null;
  seed?: string;
  stockPassLimit: number;
  autoFlip: boolean;
  autoFoundation: boolean;
  scoringMode: ScoringMode;
}

export type ScoringMode = 'standard' | 'vegas' | 'time-attack';

export interface Hint {
  source: MoveSource;
  destination: MoveDestination;
  priority: number;
  description: string;
  type: 'reveal' | 'foundation' | 'tableau' | 'waste' | 'stock' | 'recycle';
}

export interface DeckIntegrityReport {
  valid: boolean;
  totalCards: number;
  uniqueIds: boolean;
  allSuitsPresent: boolean;
  allRanksPresent: boolean;
  noDuplicates: boolean;
  cardsAccountedFor: boolean;
  errors: string[];
}
