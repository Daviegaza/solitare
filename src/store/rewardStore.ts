import { create } from 'zustand';
import type { DailyRewardDay } from '@/types';
import { loadFromStorage, saveToStorage } from '@/engine/persistence/storage';
import { getLocalDateStr } from '@/utils/date';

const REWARD_KEY = 'solitaire_daily_rewards';

function generateRewards(): DailyRewardDay[] {
  return [
    { day: 1, reward: { coins: 10 }, claimed: false },
    { day: 2, reward: { coins: 15 }, claimed: false },
    { day: 3, reward: { coins: 20 }, claimed: false },
    { day: 4, reward: { coins: 25, gems: 1 }, claimed: false },
    { day: 5, reward: { coins: 30 }, claimed: false },
    { day: 6, reward: { coins: 40, gems: 1 }, claimed: false },
    { day: 7, reward: { coins: 50, gems: 3 }, claimed: false },
  ];
}

export interface RewardStore {
  rewards: DailyRewardDay[];
  currentDay: number;
  lastClaimedAt: string | null;

  claimToday: () => DailyRewardDay | null;
  canClaim: () => boolean;
  resetRewards: () => void;
}

export const useRewardStore = create<RewardStore>((set, get) => {
  const saved = loadFromStorage(REWARD_KEY, {
    rewards: generateRewards(),
    currentDay: 1,
    lastClaimedAt: null,
  });

  return {
    rewards: saved.rewards,
    currentDay: saved.currentDay,
    lastClaimedAt: saved.lastClaimedAt,

    claimToday: () => {
      const state = get();
      const today = getLocalDateStr();

      if (state.lastClaimedAt === today) return null;

      const reward = state.rewards[state.currentDay - 1];
      if (!reward) return null;

      const newRewards = state.rewards.map((r) =>
        r.day === state.currentDay ? { ...r, claimed: true } : r
      );
      const newDay = state.currentDay >= 7 ? 1 : state.currentDay + 1;

      const data = { rewards: newRewards, currentDay: newDay, lastClaimedAt: today };
      saveToStorage(REWARD_KEY, data);
      set(data);

      return reward;
    },

    canClaim: () => {
      const state = get();
      const today = getLocalDateStr();
      return state.lastClaimedAt !== today;
    },

    resetRewards: () => {
      const data = { rewards: generateRewards(), currentDay: 1, lastClaimedAt: null };
      saveToStorage(REWARD_KEY, data);
      set(data);
    },
  };
});
