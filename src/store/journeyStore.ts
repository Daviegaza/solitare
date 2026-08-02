import { create } from 'zustand';
import type { JourneyRegion, JourneyLevel } from '@/types';
import { JOURNEY_REGIONS } from '@/data/content';
import { loadFromStorage, saveToStorage } from '@/engine/persistence/storage';

const JOURNEY_KEY = 'solitaire_journey';

export interface JourneyStore {
  regions: JourneyRegion[];

  completeLevel: (levelId: string, stars: number, score: number, time: number) => void;
  unlockRegion: (regionId: string) => void;
  resetJourney: () => void;
}

export const useJourneyStore = create<JourneyStore>((set, get) => ({
  regions: loadFromStorage(JOURNEY_KEY, JOURNEY_REGIONS),

  completeLevel: (levelId, stars, score, time) => {
    const regions = get().regions.map((region) => {
      const levels = region.levels.map((level) => {
        if (level.id !== levelId) return level;

        const newStars = Math.max(level.stars, stars);
        const wasAlreadyCompleted = level.completed;

        return {
          ...level,
          stars: newStars,
          completed: true,
          bestScore: level.bestScore === null ? score : Math.max(level.bestScore, score),
          bestTime: level.bestTime === null ? time : Math.min(level.bestTime, time),
        };
      });

      // Unlock next level in region if needed
      const completedLevel = levels.find((l) => l.id === levelId);
      if (completedLevel && !completedLevel.completed) {
        const completedIndex = levels.findIndex((l) => l.id === levelId);
        if (completedIndex < levels.length - 1) {
          levels[completedIndex + 1] = { ...levels[completedIndex + 1], unlocked: true };
        }
      }

      // Check if region is completed
      const allCompleted = levels.every((l) => l.completed);
      const regionCompleted = allCompleted && !region.completed;

      return { ...region, levels, completed: allCompleted };
    });

    // Unlock next region if current one is completed
    const regionsUpdated = regions.map((region, idx) => {
      if (region.completed && idx < regions.length - 1 && !regions[idx + 1].unlocked) {
        const nextRegion = regions[idx + 1];
        // Also unlock the first level of the next region
        const nextLevels = nextRegion.levels.map((l, li) =>
          li === 0 ? { ...l, unlocked: true } : l
        );
        return { ...nextRegion, unlocked: true, levels: nextLevels };
      }
      return region;
    });

    // Rebuild with modifications
    const finalRegions = regionsUpdated.map((region, idx) => {
      if (idx > 0 && regions[idx - 1].completed && !region.unlocked) {
        const levels = region.levels.map((l, li) =>
          li === 0 ? { ...l, unlocked: true } : l
        );
        return { ...region, unlocked: true, levels };
      }
      return region;
    });

    saveToStorage(JOURNEY_KEY, finalRegions);
    set({ regions: finalRegions });
  },

  unlockRegion: (regionId) => {
    const regions = get().regions.map((r) =>
      r.id === regionId
        ? {
            ...r,
            unlocked: true,
            levels: r.levels.map((l, i) => (i === 0 ? { ...l, unlocked: true } : l)),
          }
        : r
    );
    saveToStorage(JOURNEY_KEY, regions);
    set({ regions });
  },

  resetJourney: () => {
    saveToStorage(JOURNEY_KEY, JOURNEY_REGIONS);
    set({ regions: JOURNEY_REGIONS });
  },
}));
