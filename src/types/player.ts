export interface PlayerProfile {
  id: string;
  name: string;
  avatar: string;
  country: string;
  level: number;
  xp: number;
  coins: number;
  gems: number;
  createdAt: number;
  lastLoginAt: number;
  isGuest: boolean;
}

export interface PlayerStats {
  gamesPlayed: number;
  gamesWon: number;
  winRate: number;
  currentStreak: number;
  bestStreak: number;
  bestTime: number | null;
  averageTime: number;
  bestScore: number | null;
  lowestMoves: number | null;
  averageMoves: number;
  drawOneWins: number;
  drawThreeWins: number;
  dailyChallengesCompleted: number;
  totalHintsUsed: number;
  totalUndosUsed: number;
  totalCardsMoved: number;
  totalScore: number;
  winHistory: WinRecord[];
  scoreHistory: ScoreRecord[];
  dailyStreak: number;
  lastPlayedDate: string | null;
}

export interface WinRecord {
  date: string;
  mode: string;
  time: number;
  moves: number;
  score: number;
}

export interface ScoreRecord {
  date: string;
  score: number;
  mode: string;
}

export type AvatarId = string;

export type CountryCode = string;
