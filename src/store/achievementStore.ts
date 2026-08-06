import { create } from 'zustand';
import type { Achievement } from '@/types';
import { ACHIEVEMENTS } from '@/data/content';
import { loadFromStorage, saveToStorage } from '@/engine/persistence/storage';
import { usePlayerStore } from './playerStore';

const ACH_KEY = 'solitaire_achievements';

/** Achievements have no claim UI — grant the reward the instant one unlocks. */
function grantReward(achievement: Achievement): void {
  const player = usePlayerStore.getState();
  player.addCoins(achievement.reward.coins);
  if (achievement.reward.gems > 0) player.addGems(achievement.reward.gems);
  player.addXP(achievement.reward.xp);
}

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
    let justUnlocked: Achievement | null = null;
    const achievements = get().achievements.map((a) => {
      if (a.id !== id) return a;
      const newlyUnlocked = progress >= a.target && !a.unlocked;
      const updated = {
        ...a,
        progress: Math.min(a.target, progress),
        unlocked: a.unlocked || progress >= a.target,
        unlockedAt: newlyUnlocked ? Date.now() : a.unlockedAt,
      };
      if (newlyUnlocked) justUnlocked = updated;
      return updated;
    });
    saveToStorage(ACH_KEY, achievements);
    set({ achievements });
    if (justUnlocked) grantReward(justUnlocked);
  },

  incrementProgress: (id, amount = 1) => {
    let justUnlocked: Achievement | null = null;
    const achievements = get().achievements.map((a) => {
      if (a.id !== id || a.unlocked) return a;
      const progress = Math.min(a.target, a.progress + amount);
      const updated = {
        ...a,
        progress,
        unlocked: progress >= a.target,
        unlockedAt: progress >= a.target ? Date.now() : a.unlockedAt,
      };
      if (updated.unlocked) justUnlocked = updated;
      return updated;
    });
    saveToStorage(ACH_KEY, achievements);
    set({ achievements });
    if (justUnlocked) grantReward(justUnlocked);
  },

  unlockAchievement: (id) => {
    get().updateProgress(id, 999);
  },

  resetAchievements: () => {
    saveToStorage(ACH_KEY, ACHIEVEMENTS);
    set({ achievements: ACHIEVEMENTS });
  },
}));
