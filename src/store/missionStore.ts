import { create } from 'zustand';
import type { Mission } from '@/types';
import { MISSIONS } from '@/data/content';
import { loadFromStorage, saveToStorage } from '@/engine/persistence/storage';

const MISSION_KEY = 'solitaire_missions';

export interface MissionStore {
  missions: Mission[];

  updateProgress: (type: Mission['objective']['type'], amount: number) => void;
  claimReward: (missionId: string) => void;
  resetDaily: () => void;
  resetWeekly: () => void;
}

export const useMissionStore = create<MissionStore>((set, get) => ({
  missions: loadFromStorage(MISSION_KEY, MISSIONS),

  updateProgress: (type, amount) => {
    const missions = get().missions.map((m) => {
      if (m.objective.type === type && !m.completed) {
        const current = Math.min(m.objective.target, m.objective.current + amount);
        return {
          ...m,
          objective: { ...m.objective, current },
          completed: current >= m.objective.target,
        };
      }
      return m;
    });
    saveToStorage(MISSION_KEY, missions);
    set({ missions });
  },

  claimReward: (missionId) => {
    const missions = get().missions.map((m) =>
      m.id === missionId ? { ...m, claimed: true } : m
    );
    saveToStorage(MISSION_KEY, missions);
    set({ missions });
  },

  resetDaily: () => {
    const missions = get().missions.map((m) =>
      m.type === 'daily'
        ? { ...m, objective: { ...m.objective, current: 0 }, completed: false, claimed: false }
        : m
    );
    saveToStorage(MISSION_KEY, missions);
    set({ missions });
  },

  resetWeekly: () => {
    const missions = get().missions.map((m) =>
      m.type === 'weekly'
        ? { ...m, objective: { ...m.objective, current: 0 }, completed: false, claimed: false }
        : m
    );
    saveToStorage(MISSION_KEY, missions);
    set({ missions });
  },
}));
