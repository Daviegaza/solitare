import { create } from 'zustand';
import type { Mission } from '@/types';
import { MISSIONS } from '@/data/content';
import { loadFromStorage, saveToStorage } from '@/engine/persistence/storage';
import { getLocalDateStr } from '@/utils/date';

const MISSION_KEY = 'solitaire_missions';
const RESET_KEY = 'solitaire_mission_resets';

interface ResetMarkers {
  lastDailyReset: string | null;
  lastWeeklyReset: string | null;
}

/** ISO 8601 week identifier, e.g. "2026-W06", so resets land on the same weekday for everyone. */
function isoWeekId(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNum).padStart(2, '0')}`;
}

export interface MissionStore {
  missions: Mission[];

  updateProgress: (type: Mission['objective']['type'], amount: number) => void;
  claimReward: (missionId: string) => void;
  resetDaily: () => void;
  resetWeekly: () => void;
  /** Rolls daily/weekly missions over if the calendar day/week has changed since last checked.
   *  Idempotent — safe to call on every app mount. */
  checkResets: () => void;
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

  checkResets: () => {
    const now = new Date();
    const today = getLocalDateStr(now);
    const week = isoWeekId(now);
    const markers = loadFromStorage<ResetMarkers>(RESET_KEY, { lastDailyReset: null, lastWeeklyReset: null });

    if (markers.lastDailyReset !== today) {
      get().resetDaily();
      markers.lastDailyReset = today;
    }
    if (markers.lastWeeklyReset !== week) {
      get().resetWeekly();
      markers.lastWeeklyReset = week;
    }
    saveToStorage(RESET_KEY, markers);
  },
}));
