import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePlayerStore } from '@/store';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './StatisticsPage.module.css';

export const StatisticsPage: React.FC = () => {
  const navigate = useNavigate();
  const stats = usePlayerStore((s) => s.stats);

  const formatTime = (sec: number | null) => {
    if (sec === null) return '--:--';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const statItems = [
    { label: 'Games Played', value: stats.gamesPlayed },
    { label: 'Games Won', value: stats.gamesWon },
    { label: 'Win Rate', value: `${stats.winRate}%` },
    { label: 'Current Streak', value: stats.currentStreak },
    { label: 'Best Streak', value: stats.bestStreak },
    { label: 'Best Time', value: formatTime(stats.bestTime) },
    { label: 'Avg Time', value: formatTime(stats.averageTime) },
    { label: 'Lowest Moves', value: stats.lowestMoves ?? '--' },
    { label: 'Avg Moves', value: stats.averageMoves || '--' },
    { label: 'Draw One Wins', value: stats.drawOneWins },
    { label: 'Draw Three Wins', value: stats.drawThreeWins },
    { label: 'Daily Challenges', value: stats.dailyChallengesCompleted },
    { label: 'Total Hints Used', value: stats.totalHintsUsed },
    { label: 'Total Undos Used', value: stats.totalUndosUsed },
    { label: 'Total Score', value: stats.totalScore.toLocaleString() },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
          </button>
          <h1 className={styles.title}>Statistics</h1>
        </div>

        <div className={styles.statsList}>
          {statItems.map((item) => (
            <div key={item.label} className={styles.statRow}>
              <span className={styles.statLabel}>{item.label}</span>
              <span className={styles.statValue}>{String(item.value)}</span>
            </div>
          ))}
        </div>

        {/* Score chart - simple bar listing recent wins */}
        {stats.winHistory.length > 0 && (
          <div className={styles.chartSection}>
            <h3 className={styles.chartTitle}>Recent Wins</h3>
            <div className={styles.barChart}>
              {stats.winHistory.slice(-10).map((w, i) => (
                <div key={i} className={styles.barCol}>
                  <div
                    className={styles.bar}
                    style={{ height: `${Math.min(100, (w.score / 500) * 100)}%` }}
                  />
                  <span className={styles.barLabel}>{w.date.slice(5)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
};
