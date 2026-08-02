import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Gift, Clock } from 'lucide-react';
import { useMissionStore } from '@/store';
import { usePlayerStore } from '@/store';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './MissionsPage.module.css';

const TYPE_LABELS: Record<string, string> = {
  daily: 'Daily', weekly: 'Weekly', career: 'Career', event: 'Event',
};

export const MissionsPage: React.FC = () => {
  const navigate = useNavigate();
  const missions = useMissionStore((s) => s.missions);
  const claimReward = useMissionStore((s) => s.claimReward);
  const addCoins = usePlayerStore((s) => s.addCoins);
  const addGems = usePlayerStore((s) => s.addGems);
  const addXP = usePlayerStore((s) => s.addXP);

  const handleClaim = (mission: typeof missions[0]) => {
    claimReward(mission.id);
    addCoins(mission.reward.coins);
    if (mission.reward.gems > 0) addGems(mission.reward.gems);
    addXP(mission.reward.xp);
  };

  const sorted = [...missions].sort((a, b) => {
    if (a.completed && !a.claimed) return -1;
    if (b.completed && !b.claimed) return 1;
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return 0;
  });

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
          </button>
          <h1 className={styles.title}>Missions</h1>
        </div>

        {['daily', 'weekly', 'career'].map((type) => {
          const typeMissions = sorted.filter((m) => m.type === type);
          if (typeMissions.length === 0) return null;

          return (
            <div key={type} className={styles.section}>
              <h3 className={styles.sectionTitle}>
                {TYPE_LABELS[type] || type}
              </h3>
              {typeMissions.map((m) => (
                <div key={m.id} className={`${styles.missionCard} ${m.completed ? styles.completed : ''}`}>
                  <span className={styles.missionIcon}>{m.icon}</span>
                  <div className={styles.missionInfo}>
                    <span className={styles.missionTitle}>{m.title}</span>
                    <span className={styles.missionDesc}>{m.description}</span>
                    <div className={styles.progressBar}>
                      <div
                        className={styles.progressFill}
                        style={{ width: `${Math.min(100, (m.objective.current / m.objective.target) * 100)}%` }}
                      />
                    </div>
                    <span className={styles.progressText}>
                      {m.objective.current}/{m.objective.target}
                    </span>
                  </div>
                  <div className={styles.missionReward}>
                    {m.completed && !m.claimed ? (
                      <button className={styles.claimBtn} onClick={() => handleClaim(m)}>
                        <Gift size={14} />
                      </button>
                    ) : m.claimed ? (
                      <span className={styles.claimed}>✓</span>
                    ) : (
                      <span className={styles.rewardText}>
                        +{m.reward.coins}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <BottomNav />
    </div>
  );
};
