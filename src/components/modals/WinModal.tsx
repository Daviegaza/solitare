import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Clock, Hash, Star, RotateCcw, Home } from 'lucide-react';
import styles from './Modal.module.css';

interface Props {
  score: number;
  time: string;
  moves: number;
  bestScore: number | null;
  bestTime: string | null;
  xpEarned: number;
  coinsEarned: number;
  isNewBestScore: boolean;
  isNewBestTime: boolean;
  onReplay: () => void;
  onNewDeal: () => void;
  onQuit: () => void;
}

export const WinModal: React.FC<Props> = ({
  score,
  time,
  moves,
  bestScore,
  bestTime,
  xpEarned,
  coinsEarned,
  isNewBestScore,
  isNewBestTime,
  onReplay,
  onNewDeal,
  onQuit,
}) => {
  return (
    <motion.div
      className={styles.overlay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className={`${styles.modal} ${styles.winModal}`}
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 20 }}
      >
        <div className={styles.winIcon}>
          <Trophy size={48} />
        </div>

        <h2 className={styles.winTitle}>You Win!</h2>

        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <Hash size={16} />
            <span className={styles.statNumber}>{score}</span>
            <span className={styles.statName}>Score</span>
            {isNewBestScore && <span className={styles.newBest}>NEW BEST!</span>}
          </div>
          <div className={styles.statCard}>
            <Clock size={16} />
            <span className={styles.statNumber}>{time}</span>
            <span className={styles.statName}>Time</span>
            {isNewBestTime && <span className={styles.newBest}>NEW BEST!</span>}
          </div>
          <div className={styles.statCard}>
            <span className={styles.statNumber}>{moves}</span>
            <span className={styles.statName}>Moves</span>
          </div>
        </div>

        <div className={styles.rewardsRow}>
          <div className={styles.rewardBadge}>
            <Star size={14} />
            <span>+{xpEarned} XP</span>
          </div>
          <div className={styles.rewardBadge}>
            <span>🪙</span>
            <span>+{coinsEarned} Coins</span>
          </div>
        </div>

        <div className={styles.actions}>
          <button className={styles.primaryBtn} onClick={onReplay}>
            <RotateCcw size={18} />
            <span>Replay</span>
          </button>
          <button className={styles.secondaryBtn} onClick={onNewDeal}>
            <span>New Deal</span>
          </button>
          <button className={styles.secondaryBtn} onClick={onQuit}>
            <Home size={18} />
            <span>Lobby</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
