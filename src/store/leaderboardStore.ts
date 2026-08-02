import { create } from 'zustand';
import type { LeaderboardEntry } from '@/types';

function generateMockLeaderboard(): LeaderboardEntry[] {
  const names = [
    'AceMaster', 'CardKing', 'SolitaireQueen', 'DeckWizard', 'RoyalFlush',
    'QuickDraw', 'FoundationPro', 'TableauTiger', 'StockPileSam', 'WildCard99',
    'LuckyCharm', 'DiamondDiva', 'ClubKnight', 'HeartHero', 'SpadeShadow',
    'VegasPro', 'DailyGrinder', 'SpeedDemon', 'ZenPlayer', 'CardShark',
  ];

  const countries = ['US', 'UK', 'CA', 'AU', 'DE', 'FR', 'JP', 'BR', 'IN', 'KE', 'NG', 'ZA'];
  const avatars = ['👤', '🦈', '🐱', '🦉', '🦁', '🐉', '🔥', '👑', '⭐', '💎'];

  return names.map((name, i) => ({
    rank: i + 1,
    playerId: `mock_${i}`,
    playerName: name,
    avatar: avatars[i % avatars.length],
    country: countries[i % countries.length],
    level: Math.floor(Math.random() * 30) + 1,
    score: 10000 - i * 300 + Math.floor(Math.random() * 200),
    value: 10000 - i * 300 + Math.floor(Math.random() * 200),
    trend: i < 3 ? 'up' : i > 15 ? 'down' : 'same',
  }));
}

export interface LeaderboardStore {
  entries: LeaderboardEntry[];
  generateEntries: () => void;
}

export const useLeaderboardStore = create<LeaderboardStore>((set) => ({
  entries: generateMockLeaderboard(),

  generateEntries: () => {
    set({ entries: generateMockLeaderboard() });
  },
}));
