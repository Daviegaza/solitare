import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Calendar, Zap, Map, TrendingUp } from 'lucide-react';
import { usePlayerStore, useGameStore } from '@/store';
import { useRewardStore } from '@/store/rewardStore';
import { hasSavedGame } from '@/engine/persistence/storage';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './LobbyPage.module.css';

export const LobbyPage: React.FC = () => {
  const navigate = useNavigate();
  const profile = usePlayerStore((s) => s.profile);
  const stats = usePlayerStore((s) => s.stats);
  const rewardStore = useRewardStore();
  const loadSavedGame = useGameStore((s) => s.loadSavedGame);

  const savedGameAvailable = hasSavedGame();

  // Check daily reward on mount
  useEffect(() => {
    if (rewardStore.canClaim()) {
      const reward = rewardStore.claimToday();
      if (reward) {
        if (reward.reward.coins) usePlayerStore.getState().addCoins(reward.reward.coins);
        if (reward.reward.gems) usePlayerStore.getState().addGems(reward.reward.gems);
      }
    }
  }, []);

  const handleNewGame = (drawMode: 'draw-one' | 'draw-three') => {
    const store = useGameStore.getState();
    const mode = drawMode === 'draw-one' ? 'classic-draw-one' : 'classic-draw-three';
    store.startNewGame(mode, drawMode);
    navigate('/game');
  };

  const handleContinue = () => {
    if (loadSavedGame()) {
      navigate('/game');
    }
  };

  const xpPercent = profile.level < 50
    ? Math.min(100, Math.floor((profile.xp / (100 * profile.level * (1 + (profile.level - 1) * 0.15))) * 100))
    : 100;

  return (
    <div className={styles.lobby}>
      <div className={styles.scrollArea}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.playerInfo}>
            <span className={styles.avatar}>{profile.avatar}</span>
            <div>
              <h2 className={styles.playerName}>{profile.name}</h2>
              <div className={styles.levelRow}>
                <span className={styles.level}>Lvl {profile.level}</span>
                <div className={styles.xpBar}>
                  <div className={styles.xpFill} style={{ width: `${xpPercent}%` }} />
                </div>
              </div>
            </div>
          </div>
          <div className={styles.currencyRow}>
            <span className={styles.currency}>🪙 {profile.coins.toLocaleString()}</span>
            <span className={styles.currency}>💎 {profile.gems}</span>
          </div>
        </div>

        {/* Continue Game */}
        {savedGameAvailable && (
          <motion.button
            className={styles.continueBtn}
            onClick={handleContinue}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Play size={18} />
            <span>Continue Game</span>
          </motion.button>
        )}

        {/* Quick Play */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Quick Play</h3>
          <div className={styles.quickPlayGrid}>
            <button className={styles.quickPlayCard} onClick={() => handleNewGame('draw-one')}>
              <span className={styles.qpIcon}>📖</span>
              <span className={styles.qpTitle}>Draw One</span>
              <span className={styles.qpSub}>Classic • Easy</span>
            </button>
            <button className={styles.quickPlayCard} onClick={() => handleNewGame('draw-three')}>
              <span className={styles.qpIcon}>📚</span>
              <span className={styles.qpTitle}>Draw Three</span>
              <span className={styles.qpSub}>Classic • Hard</span>
            </button>
          </div>
        </div>

        {/* Game Modes */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Game Modes</h3>
          <div className={styles.modeList}>
            <button className={styles.modeCard} onClick={() => navigate('/daily-challenge')}>
              <Calendar size={22} />
              <div className={styles.modeInfo}>
                <span className={styles.modeName}>Daily Challenge</span>
                <span className={styles.modeDesc}>New puzzle every day</span>
              </div>
              {stats.dailyChallengesCompleted > 0 && (
                <span className={styles.modeStat}>✓ Today</span>
              )}
            </button>
            <button className={styles.modeCard} onClick={() => navigate('/game')}>
              <Zap size={22} />
              <div className={styles.modeInfo}>
                <span className={styles.modeName}>Time Trial</span>
                <span className={styles.modeDesc}>Race against the clock</span>
              </div>
            </button>
            <button className={styles.modeCard} onClick={() => navigate('/journey')}>
              <Map size={22} />
              <div className={styles.modeInfo}>
                <span className={styles.modeName}>Journey</span>
                <span className={styles.modeDesc}>Level-based adventure</span>
              </div>
            </button>
          </div>
        </div>

        {/* Stats Preview */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Your Stats</h3>
          <div className={styles.statsGrid}>
            <div className={styles.statItem}>
              <span className={styles.statVal}>{stats.gamesWon}</span>
              <span className={styles.statLbl}>Wins</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statVal}>{stats.winRate}%</span>
              <span className={styles.statLbl}>Win Rate</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statVal}>{stats.bestStreak}</span>
              <span className={styles.statLbl}>Best Streak</span>
            </div>
          </div>

          <button className={styles.viewAllBtn} onClick={() => navigate('/statistics')}>
            <TrendingUp size={14} />
            <span>View All Stats</span>
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};
