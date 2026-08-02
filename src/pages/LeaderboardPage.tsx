import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useLeaderboardStore } from '@/store';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './LeaderboardPage.module.css';

export const LeaderboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { entries } = useLeaderboardStore();

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
          <h1 className={styles.title}>Leaderboard</h1>
        </div>

        {/* Top 3 Podium */}
        <div className={styles.podium}>
          {[1, 0, 2].map((idx) => {
            const entry = entries[idx];
            if (!entry) return null;
            return (
              <div key={entry.playerId} className={`${styles.podiumSpot} ${idx === 0 ? styles.first : ''}`}>
                <span className={styles.podiumAvatar}>{entry.avatar}</span>
                <span className={styles.podiumName}>{entry.playerName}</span>
                <span className={styles.podiumScore}>{entry.score.toLocaleString()}</span>
                <span className={styles.podiumRank}>#{entry.rank}</span>
              </div>
            );
          })}
        </div>

        {/* Rankings */}
        <div className={styles.rankings}>
          {entries.slice(3).map((entry) => {
            const TrendIcon = entry.trend === 'up' ? TrendingUp : entry.trend === 'down' ? TrendingDown : Minus;
            const trendColor = entry.trend === 'up' ? '#4ade80' : entry.trend === 'down' ? '#ff6b6b' : 'rgba(255,255,255,0.3)';

            return (
              <div key={entry.playerId} className={styles.rankRow}>
                <span className={styles.rankNum}>#{entry.rank}</span>
                <span className={styles.rankAvatar}>{entry.avatar}</span>
                <div className={styles.rankInfo}>
                  <span className={styles.rankName}>{entry.playerName}</span>
                  <span className={styles.rankCountry}>{entry.country} • Lvl {entry.level}</span>
                </div>
                <div className={styles.rankScore}>
                  <span>{entry.score.toLocaleString()}</span>
                  <TrendIcon size={12} color={trendColor} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};
