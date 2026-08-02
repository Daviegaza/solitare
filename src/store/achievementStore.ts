import { create } from 'zustand';
import type { Achievement } from '@/types';
import { ACHIEVEMENTS } from '@/data/content';
import { loadFromStorage, saveToStorage } from '@/engine/persistence/storage';

const ACH_KEY = 'solitaire_achievements';

export interface AchievementStore {
  achievements: Achievement[];

  updateProgress: (id: string, progress: number) => void;
  incrementProgress: (id: string, amount?: number) => void;
  unlockAchievement: (id: string) => void;
  resetAchievements: () => void;
}

export const useAchievementStore = create<AchievementStore>((set, get) => ({
  achievements: loadFromStorage(ACH_KEY, ACHIEVEMENTS),

  updateProgress: (id, progress) => {
    const achievements = get().achievements.map((a) =>
      a.id === id
        ? {
            ...a,
            progress: Math.min(a.target, progress),
            unlocked: progress >= a.target,
            unlockedAt: progress >= a.target && !a.unlocked ? Date.now() : a.unlockedAt,
          }
        : a
    );
    saveToStorage(ACH_KEY, achievements);
    set({ achievements });
  },

  incrementProgress: (id, amount = 1) => {
    const achievements = get().achievements.map((a) => {
      if (a.id !== id || a.unlocked) return a;
      const progress = Math.min(a.target, a.progress + amount);
      return {
        ...a,
        progress,
        unlocked: progress >= a.target,
        unlockedAt: progress >= a.target ? Date.now() : a.unlockedAt,
      };
    });
    saveToStorage(ACH_KEY, achievements);
    set({ achievements });
  },

  unlockAchievement: (id) => {
    get().updateProgress(id, 999);
  },

  resetAchievements: () => {
    saveToStorage(ACH_KEY, ACHIEVEMENTS);
    set({ achievements: ACHIEVEMENTS });
  },
}));
