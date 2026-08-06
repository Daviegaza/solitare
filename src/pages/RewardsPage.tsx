import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Gift, Check } from 'lucide-react';
import { useRewardStore } from '@/store/rewardStore';
import { usePlayerStore } from '@/store';
import { getLocalDateStr } from '@/utils/date';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './RewardsPage.module.css';

export const RewardsPage: React.FC = () => {
  const navigate = useNavigate();
  const { rewards, currentDay, canClaim, claimToday, lastClaimedAt } = useRewardStore();
  const { addCoins, addGems } = usePlayerStore();

  const handleClaim = () => {
    const reward = claimToday();
    if (reward) {
      if (reward.reward.coins) addCoins(reward.reward.coins);
      if (reward.reward.gems) addGems(reward.reward.gems);
    }
  };

  const today = getLocalDateStr();
  const claimedToday = lastClaimedAt === today;

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <h1 className={styles.title}>Daily Rewards</h1>
        <p className={styles.subtitle}>Come back every day for free rewards!</p>

        <div className={styles.rewardGrid}>
          {rewards.map((reward) => {
            const isCurrent = reward.day === currentDay;
            const isClaimed = reward.claimed || reward.day < currentDay;

            return (
              <div
                key={reward.day}
                className={`${styles.rewardCard} ${isCurrent && !claimedToday ? styles.current : ''} ${isClaimed ? styles.claimed : ''}`}
              >
                <span className={styles.day}>Day {reward.day}</span>
                <div className={styles.rewardContent}>
                  {reward.reward.coins && <span>🪙 +{reward.reward.coins}</span>}
                  {reward.reward.gems && <span>💎 +{reward.reward.gems}</span>}
                  {reward.reward.item && <span>🎁 {reward.reward.item}</span>}
                </div>
                {isClaimed ? (
                  <Check size={16} className={styles.checkIcon} />
                ) : isCurrent && !claimedToday ? (
                  <button className={styles.claimBtn} onClick={handleClaim}>
                    Claim
                  </button>
                ) : (
                  <span className={styles.locked}>🔒</span>
                )}
              </div>
            );
          })}
        </div>

        {claimedToday && (
          <p className={styles.comeBackMsg}>Come back tomorrow for your next reward!</p>
        )}
      </div>
      <BottomNav />
    </div>
  );
};
