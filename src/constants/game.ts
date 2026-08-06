import type { Rank, Suit } from '@/types';

export const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

export const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export const RANK_VALUES: Record<Rank, number> = {
  A: 1,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  J: 11,
  Q: 12,
  K: 13,
};

export const RANK_ORDER: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export const SUIT_SYMBOLS: Record<Suit, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

export const SUIT_COLORS: Record<Suit, 'red' | 'black'> = {
  hearts: 'red',
  diamonds: 'red',
  clubs: 'black',
  spades: 'black',
};

/** Display-only palette for the four-color deck accessibility option — never
 *  used for move validation, which always keys off the two-color SUIT_COLORS above. */
export const FOUR_COLOR_SUIT_HEX: Record<Suit, string> = {
  hearts: '#b4261d',
  diamonds: '#1c6fd6',
  clubs: '#171714',
  spades: '#1f7a3d',
};

export const SCORING = {
  WASTE_TO_TABLEAU: 5,
  WASTE_TO_FOUNDATION: 10,
  TABLEAU_TO_FOUNDATION: 10,
  REVEAL_FACE_DOWN: 5,
  FOUNDATION_TO_TABLEAU: -15,
  STOCK_RECYCLE_PENALTY: -100,
  TIME_BONUS_PER_SECOND: 2,
  COMPLETION_BONUS: 100,
  NO_HINT_BONUS: 50,
  NO_UNDO_BONUS: 25,
  DRAW_THREE_MULTIPLIER: 1.5,
  VEGAS_ENTRY_FEE: 52,
  VEGAS_CARD_REWARD: 5,
};

export const XP_REWARDS = {
  WIN: 100,
  DAILY_CHALLENGE: 150,
  DRAW_THREE_WIN: 125,
  TIME_BONUS_BASE: 50,
  NO_HINT_BONUS: 25,
  NO_UNDO_BONUS: 25,
  WIN_STREAK_MULTIPLIER: 0.1,
};

export const LEVEL_THRESHOLDS: number[] = Array.from({ length: 50 }, (_, i) =>
  Math.floor(100 * (i + 1) * (1 + i * 0.15))
);

export const COIN_REWARDS = {
  WIN: 25,
  DAILY_CHALLENGE: 50,
  DRAW_THREE_WIN: 35,
  MISSION_SMALL: 20,
  MISSION_MEDIUM: 50,
  MISSION_LARGE: 100,
  ACHIEVEMENT: 50,
  DAILY_LOGIN_BASE: 10,
  LEVEL_UP: 30,
};

export const GEM_REWARDS = {
  LEVEL_UP: 1,
  ACHIEVEMENT_SILVER: 2,
  ACHIEVEMENT_GOLD: 5,
  ACHIEVEMENT_DIAMOND: 10,
  ACHIEVEMENT_LEGENDARY: 25,
  JOURNEY_REGION: 5,
  WEEKLY_MISSION: 3,
  SEVEN_DAY_STREAK: 10,
};
