export interface LeaderboardEntry {
  rank: number;
  playerId: string;
  playerName: string;
  avatar: string;
  country: string;
  level: number;
  score: number;
  value: number;
  trend?: 'up' | 'down' | 'same';
}

export interface LeaderboardCategory {
  id: string;
  title: string;
  type: 'global' | 'country' | 'friends' | 'weekly' | 'fastest' | 'lowest_moves' | 'daily' | 'streak';
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'reward' | 'challenge' | 'achievement' | 'mission' | 'social' | 'system';
  read: boolean;
  createdAt: number;
  data?: Record<string, unknown>;
}
