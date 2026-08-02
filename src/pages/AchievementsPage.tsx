import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAchievementStore } from '@/store';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './AchievementsPage.module.css';

const RARITY_COLORS: Record<string, string> = {
  bronze: '#cd7f32', silver: '#c0c0c0', gold: '#ffd700', diamond: '#b9f2ff', legendary: '#ff6bff',
};

export const AchievementsPage: React.FC = () => {
  const navigate = useNavigate();
  const achievements = useAchievementStore((s) => s.achievements);

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
          </button>
          <h1 className={styles.title}>Achievements</h1>
        </div>

        <div className={styles.grid}>
          {achievements.map((a) => (
            <div key={a.id} className={`${styles.card} ${a.unlocked ? styles.unlocked : ''}`}>
              <span className={styles.achIcon}>{a.icon}</span>
              <div className={styles.achInfo}>
                <span className={styles.achName}>{a.name}</span>
                <span className={styles.achDesc}>{a.description}</span>
                <div className={styles.achProgress}>
                  <div
                    className={styles.achProgressFill}
                    style={{ width: `${Math.min(100, (a.progress / a.target) * 100)}%` }}
                  />
                </div>
                <span className={styles.achCount}>{a.progress}/{a.target}</span>
              </div>
              <span
                className={styles.rarityBadge}
                style={{ borderColor: RARITY_COLORS[a.rarity], color: RARITY_COLORS[a.rarity] }}
              >
                {a.rarity}
              </span>
            </div>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};
