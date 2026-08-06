import { create } from 'zustand';
import type { PlayerProfile, PlayerStats, WinRecord } from '@/types';
import { loadFromStorage, saveToStorage } from '@/engine/persistence/storage';
import { getLocalDateStr } from '@/utils/date';

const PLAYER_KEY = 'solitaire_player';
const STATS_KEY = 'solitaire_stats';

function defaultProfile(): PlayerProfile {
  return {
    id: `player_${Date.now()}`,
    name: 'Player',
    avatar: '👤',
    country: 'US',
    level: 1,
    xp: 0,
    coins: 100,
    gems: 5,
    createdAt: Date.now(),
    lastLoginAt: Date.now(),
    isGuest: true,
  };
}

function defaultStats(): PlayerStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    winRate: 0,
    currentStreak: 0,
    bestStreak: 0,
    bestTime: null,
    averageTime: 0,
    bestScore: null,
    lowestMoves: null,
    averageMoves: 0,
    drawOneWins: 0,
    drawThreeWins: 0,
    dailyChallengesCompleted: 0,
    totalHintsUsed: 0,
    totalUndosUsed: 0,
    totalCardsMoved: 0,
    totalScore: 0,
    winHistory: [],
    scoreHistory: [],
    dailyStreak: 0,
    lastPlayedDate: null,
  };
}

/** Days between two YYYY-MM-DD date strings. */
function daysBetween(a: string, b: string): number {
  const msPerDay = 86_400_000;
  return Math.round((Date.parse(b) - Date.parse(a)) / msPerDay);
}

export interface PlayerStore {
  profile: PlayerProfile;
  stats: PlayerStats;

  setProfile: (profile: Partial<PlayerProfile>) => void;
  addXP: (amount: number) => void;
  addCoins: (amount: number) => void;
  addGems: (amount: number) => void;
  recordWin: (mode: string, time: number, moves: number, score: number) => {
    newBestScore: boolean;
    newBestTime: boolean;
    newLowestMoves: boolean;
  };
  recordGame: (won: boolean, mode: string, time: number, moves: number, score: number) => void;
  /** Forgiving daily-play streak: counts a calendar day as kept the moment the
   *  player opens a game, win or lose. Idempotent — safe to call on every mount. */
  recordDailyActivity: () => number;
  spendCoins: (amount: number) => boolean;
  spendGems: (amount: number) => boolean;
  resetProfile: () => void;
  loadFromStorage: () => void;
}

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  profile: loadFromStorage(PLAYER_KEY, defaultProfile()),
  stats: loadFromStorage(STATS_KEY, defaultStats()),

  setProfile: (partial) => {
    const profile = { ...get().profile, ...partial };
    saveToStorage(PLAYER_KEY, profile);
    set({ profile });
  },

  addXP: (amount) => {
    const state = get();
    let { xp, level, coins } = state.profile;
    xp += amount;

    // Level up check
    const thresholds = Array.from({ length: 50 }, (_, i) =>
      Math.floor(100 * (i + 1) * (1 + i * 0.15))
    );
    while (level < thresholds.length && xp >= thresholds[level - 1]) {
      xp -= thresholds[level - 1];
      level++;
      coins += 30; // Level up coin reward
    }

    const profile = { ...state.profile, xp, level, coins, lastLoginAt: Date.now() };
    saveToStorage(PLAYER_KEY, profile);
    set({ profile });
  },

  addCoins: (amount) => {
    const state = get();
    const profile = { ...state.profile, coins: state.profile.coins + amount };
    saveToStorage(PLAYER_KEY, profile);
    set({ profile });
  },

  addGems: (amount) => {
    const state = get();
    const profile = { ...state.profile, gems: state.profile.gems + amount };
    saveToStorage(PLAYER_KEY, profile);
    set({ profile });
  },

  recordWin: (mode, time, moves, score) => {
    const state = get();
    const stats = { ...state.stats };
    const prevBestScore = stats.bestScore ?? null;
    const newBestScore = prevBestScore === null || score > prevBestScore;
    const newBestTime = stats.bestTime === null || time < stats.bestTime;
    const newLowestMoves = stats.lowestMoves === null || moves < stats.lowestMoves;
    stats.gamesPlayed++;
    stats.gamesWon++;
    stats.winRate = Math.round((stats.gamesWon / stats.gamesPlayed) * 100);
    stats.currentStreak++;
    stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
    stats.bestTime = stats.bestTime === null ? time : Math.min(stats.bestTime, time);
    stats.averageTime = Math.round(
      (stats.averageTime * (stats.gamesWon - 1) + time) / stats.gamesWon
    );
    stats.bestScore = prevBestScore === null ? score : Math.max(prevBestScore, score);
    stats.lowestMoves = stats.lowestMoves === null ? moves : Math.min(stats.lowestMoves, moves);
    stats.averageMoves = Math.round(
      (stats.averageMoves * (stats.gamesWon - 1) + moves) / stats.gamesWon
    );
    stats.totalScore += score;

    const today = getLocalDateStr();
    stats.winHistory.push({ date: today, mode, time, moves, score });
    stats.scoreHistory.push({ date: today, score, mode });

    if (mode.includes('draw-three')) stats.drawThreeWins++;
    else if (mode.includes('draw-one') || mode === 'classic-draw-one') stats.drawOneWins++;
    if (mode === 'daily-challenge') stats.dailyChallengesCompleted++;

    saveToStorage(STATS_KEY, stats);
    set({ stats });
    return { newBestScore, newBestTime, newLowestMoves };
  },

  recordGame: (won, mode, time, moves, score) => {
    const state = get();
    const stats = { ...state.stats };
    stats.gamesPlayed++;
    if (!won) stats.currentStreak = 0;
    stats.winRate = Math.round((stats.gamesWon / stats.gamesPlayed) * 100);
    stats.totalScore += score;

    saveToStorage(STATS_KEY, stats);
    set({ stats });
  },

  recordDailyActivity: () => {
    const state = get();
    const today = getLocalDateStr();
    const { lastPlayedDate, dailyStreak } = state.stats;

    if (lastPlayedDate === today) return dailyStreak;

    const gap = lastPlayedDate ? daysBetween(lastPlayedDate, today) : null;
    const newStreak = gap === 1 ? dailyStreak + 1 : 1;

    const stats = { ...state.stats, dailyStreak: newStreak, lastPlayedDate: today };
    saveToStorage(STATS_KEY, stats);
    set({ stats });
    return newStreak;
  },

  spendCoins: (amount) => {
    const state = get();
    if (state.profile.coins < amount) return false;
    const profile = { ...state.profile, coins: state.profile.coins - amount };
    saveToStorage(PLAYER_KEY, profile);
    set({ profile });
    return true;
  },

  spendGems: (amount) => {
    const state = get();
    if (state.profile.gems < amount) return false;
    const profile = { ...state.profile, gems: state.profile.gems - amount };
    saveToStorage(PLAYER_KEY, profile);
    set({ profile });
    return true;
  },

  resetProfile: () => {
    const profile = defaultProfile();
    const stats = defaultStats();
    saveToStorage(PLAYER_KEY, profile);
    saveToStorage(STATS_KEY, stats);
    set({ profile, stats });
  },

  loadFromStorage: () => {
    set({
      profile: loadFromStorage(PLAYER_KEY, defaultProfile()),
      stats: loadFromStorage(STATS_KEY, defaultStats()),
    });
  },
}));
