import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Lock } from 'lucide-react';
import { useGameStore, useJourneyStore } from '@/store';
import type { JourneyLevel } from '@/types';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './JourneyPage.module.css';

const REGION_EMOJIS: Record<string, string> = {
  garden: '🌿', ocean: '🌊', desert: '🏜️', royal: '👑',
  winter: '❄️', neon: '🌃', celestial: '✨',
};

export const JourneyPage: React.FC = () => {
  const navigate = useNavigate();
  const regions = useJourneyStore((s) => s.regions);
  const startJourneyLevel = useGameStore((s) => s.startJourneyLevel);

  const handleLevelClick = (level: JourneyLevel) => {
    if (!level.unlocked) return;
    startJourneyLevel(level);
    navigate('/game');
  };

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
          <h1 className={styles.title}>Journey</h1>
        </div>

        {regions.map((region) => (
          <div key={region.id} className={`${styles.region} ${!region.unlocked ? styles.lockedRegion : ''}`}>
            <div className={styles.regionHeader}>
              <span className={styles.regionEmoji}>{REGION_EMOJIS[region.theme] || '🗺️'}</span>
              <div>
                <h3 className={styles.regionName}>{region.name}</h3>
                <p className={styles.regionDesc}>{region.description}</p>
              </div>
              {!region.unlocked && <Lock size={16} className={styles.lockIcon} />}
              {region.completed && <span className={styles.completed}>✓</span>}
            </div>

            {region.unlocked && (
              <div className={styles.levelRow}>
                {region.levels.map((level) => (
                  <button
                    key={level.id}
                    type="button"
                    className={`${styles.levelDot} ${level.completed ? styles.completedDot : ''} ${level.unlocked && !level.completed ? styles.currentDot : ''}`}
                    onClick={() => handleLevelClick(level)}
                    disabled={!level.unlocked}
                    aria-label={`${level.name}, ${level.completed ? `completed with ${level.stars} stars` : level.unlocked ? 'play now' : 'locked'}`}
                  >
                    {level.completed ? (
                      <div className={styles.stars}>
                        {Array.from({ length: 3 }).map((_, i) => (
                          <Star
                            key={i}
                            size={8}
                            fill={i < level.stars ? '#ffd700' : 'none'}
                            color={i < level.stars ? '#ffd700' : 'rgba(255,255,255,0.2)'}
                          />
                        ))}
                      </div>
                    ) : level.unlocked ? (
                      <span className={styles.levelNum}>{level.levelNumber}</span>
                    ) : (
                      <Lock size={10} />
                    )}
                  </button>
                ))}
              </div>
            )}

            <div className={styles.regionReward}>
              🪙 {region.reward.coins} {region.reward.gems > 0 && `💎 ${region.reward.gems}`}
            </div>
          </div>
        ))}
      </div>
      <BottomNav />
    </div>
  );
};
