import type { Difficulty } from './cards';

export interface DailyChallenge {
  id: string;
  date: string;
  seed: string;
  difficulty: Difficulty;
  title: string;
  description: string;
  objective: ChallengeObjective;
  reward: Reward;
  drawMode: 'draw-one' | 'draw-three';
  stockPassLimit: number;
}

export interface ChallengeObjective {
  type: ChallengeType;
  target?: number;
  current: number;
}

export type ChallengeType =
  | 'win'
  | 'win_under_time'
  | 'win_under_moves'
  | 'win_no_hints'
  | 'win_no_undo'
  | 'win_draw_three'
  | 'reveal_all'
  | 'build_full_foundation'
  | 'clear_column'
  | 'reach_score';

export interface DailyChallengeRecord {
  challengeId: string;
  date: string;
  completed: boolean;
  completedAt: number | null;
  time: number | null;
  moves: number | null;
  score: number | null;
  hintsUsed: number;
  undosUsed: number;
}

export interface Mission {
  id: string;
  type: 'daily' | 'weekly' | 'career' | 'event';
  title: string;
  description: string;
  icon: string;
  objective: MissionObjective;
  reward: Reward;
  expiresAt: number | null;
  completed: boolean;
  claimed: boolean;
}

export interface MissionObjective {
  type: MissionType;
  target: number;
  current: number;
}

export type MissionType =
  | 'win_games'
  | 'reveal_cards'
  | 'move_to_foundation'
  | 'win_no_hints'
  | 'complete_draw_three'
  | 'finish_under_time'
  | 'finish_under_moves'
  | 'win_streak'
  | 'complete_daily_challenge'
  | 'build_all_foundations'
  | 'move_aces'
  | 'clear_columns';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: AchievementRarity;
  progress: number;
  target: number;
  unlocked: boolean;
  unlockedAt: number | null;
  reward: Reward;
}

export type AchievementRarity = 'bronze' | 'silver' | 'gold' | 'diamond' | 'legendary';

export interface Reward {
  coins: number;
  gems: number;
  xp: number;
  item?: string;
}

export interface JourneyRegion {
  id: string;
  name: string;
  description: string;
  theme: string;
  levels: JourneyLevel[];
  unlocked: boolean;
  completed: boolean;
  reward: Reward;
}

export interface JourneyLevel {
  id: string;
  regionId: string;
  levelNumber: number;
  name: string;
  difficulty: Difficulty;
  drawMode: 'draw-one' | 'draw-three';
  seed: string;
  objective: ChallengeObjective;
  reward: Reward;
  stars: number;
  unlocked: boolean;
  completed: boolean;
  bestScore: number | null;
  bestTime: number | null;
}
