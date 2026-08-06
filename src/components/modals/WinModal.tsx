import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Coins, Hash, Home, RotateCcw, Star, Trophy } from 'lucide-react';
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
}) => (
  <motion.div
    className={styles.overlay}
    role="dialog"
    aria-modal="true"
    aria-labelledby="win-title"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
  >
    <motion.div
      className={`${styles.modal} ${styles.winModal}`}
      initial={{ scale: .8, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: .8, opacity: 0, y: 20 }}
      transition={{ type: 'spring', damping: 20 }}
    >
      <div className={styles.winIcon}><Trophy size={48} /></div>
      <h2 className={styles.winTitle} id="win-title">Royal finish</h2>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <Hash size={16} /><span className={styles.statNumber}>{score}</span><span className={styles.statName}>Score</span>
          {isNewBestScore && <span className={styles.newBest}>NEW BEST</span>}
        </div>
        <div className={styles.statCard}>
          <Clock size={16} /><span className={styles.statNumber}>{time}</span><span className={styles.statName}>Time</span>
          {isNewBestTime && <span className={styles.newBest}>NEW BEST</span>}
        </div>
        <div className={styles.statCard}>
          <Star size={16} /><span className={styles.statNumber}>{moves}</span><span className={styles.statName}>Moves</span>
        </div>
      </div>

      {(bestScore !== null || bestTime !== null) && (
        <p className={styles.bestLine}>
          {bestScore !== null && <span>Best score {bestScore.toLocaleString()}</span>}
          {bestScore !== null && bestTime !== null && <span aria-hidden="true"> · </span>}
          {bestTime !== null && <span>Best time {bestTime}</span>}
        </p>
      )}

      <div className={styles.rewardsRow}>
        <div className={styles.rewardBadge}><Star size={14} /><span>+{xpEarned} XP</span></div>
        <div className={styles.rewardBadge}><Coins size={14} /><span>+{coinsEarned} Coins</span></div>
      </div>

      <div className={styles.actions}>
        <button className={styles.primaryBtn} onClick={onReplay}><RotateCcw size={18} /><span>Replay</span></button>
        <button className={styles.secondaryBtn} onClick={onNewDeal}>New deal</button>
        <button className={styles.secondaryBtn} onClick={onQuit}><Home size={18} /><span>Lobby</span></button>
      </div>
    </motion.div>
  </motion.div>
);
