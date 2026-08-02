import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, Award, TrendingUp, ShoppingBag } from 'lucide-react';
import { usePlayerStore } from '@/store';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './ProfilePage.module.css';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, stats } = usePlayerStore();

  const xpPercent = profile.level < 50
    ? Math.min(100, Math.floor((profile.xp / (100 * profile.level * (1 + (profile.level - 1) * 0.15))) * 100))
    : 100;

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        {/* Profile Header */}
        <div className={styles.profileHeader}>
          <div className={styles.avatarLarge}>{profile.avatar}</div>
          <h2 className={styles.name}>{profile.name}</h2>
          <div className={styles.levelBadge}>Level {profile.level}</div>
          <div className={styles.xpBar}>
            <div className={styles.xpFill} style={{ width: `${xpPercent}%` }} />
          </div>
          <div className={styles.currencies}>
            <span>🪙 {profile.coins.toLocaleString()}</span>
            <span>💎 {profile.gems}</span>
          </div>
        </div>

        {/* Quick Links */}
        <div className={styles.linkGrid}>
          <button className={styles.linkCard} onClick={() => navigate('/statistics')}>
            <TrendingUp size={18} />
            <span>Statistics</span>
          </button>
          <button className={styles.linkCard} onClick={() => navigate('/achievements')}>
            <Award size={18} />
            <span>Achievements</span>
          </button>
          <button className={styles.linkCard} onClick={() => navigate('/themes')}>
            <ShoppingBag size={18} />
            <span>Themes</span>
          </button>
          <button className={styles.linkCard} onClick={() => navigate('/settings')}>
            <Settings size={18} />
            <span>Settings</span>
          </button>
        </div>

        {/* Stats Preview */}
        <div className={styles.statsSection}>
          <h3 className={styles.sectionTitle}>Quick Stats</h3>
          <div className={styles.statRow}>
            <span>Games Played</span>
            <strong>{stats.gamesPlayed}</strong>
          </div>
          <div className={styles.statRow}>
            <span>Games Won</span>
            <strong>{stats.gamesWon}</strong>
          </div>
          <div className={styles.statRow}>
            <span>Win Rate</span>
            <strong>{stats.winRate}%</strong>
          </div>
          <div className={styles.statRow}>
            <span>Best Time</span>
            <strong>{stats.bestTime !== null ? `${Math.floor(stats.bestTime / 60)}:${String(stats.bestTime % 60).padStart(2, '0')}` : '--:--'}</strong>
          </div>
          <div className={styles.statRow}>
            <span>Best Streak</span>
            <strong>{stats.bestStreak}</strong>
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  );
};
