import React from 'react';
import { motion } from 'framer-motion';
import { Undo2, Lightbulb, Pause, Zap, RotateCcw } from 'lucide-react';
import { useGameStore } from '@/store';
import { useSound } from '@/hooks/useSound';
import { useHaptics } from '@/hooks/useHaptics';
import { canAutoComplete } from '@/engine';
import styles from './GameToolbar.module.css';

interface Props {
  time: string;
  onPause: () => void;
  onNewGame: () => void;
}

export const GameToolbar: React.FC<Props> = ({ time, onPause, onNewGame }) => {
  const {
    score,
    moves,
    tableau,
    foundations,
    stock,
    waste,
    status,
    undoMove,
    requestHint,
    startAutoComplete,
    moveHistory,
  } = useGameStore();

  const sound = useSound();
  const haptics = useHaptics();

  const canUndo = moveHistory.length > 0 && status === 'playing';
  const canHint = status === 'playing';
  const showAutoComplete = canAutoComplete(tableau, foundations, waste, stock) && status === 'playing';

  const handleUndo = () => {
    sound.playUndo();
    haptics.medium();
    undoMove();
  };

  const handleHint = () => {
    sound.playHint();
    haptics.light();
    requestHint();
  };

  const handleAutoComplete = () => {
    sound.playButtonTap();
    haptics.success();
    startAutoComplete();
  };

  return (
    <div className={styles.toolbar}>
      <div className={styles.statsGroup}>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>Score</span>
          <span className={styles.statValue}>{score}</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>Time</span>
          <span className={styles.statValue}>{time}</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>Moves</span>
          <span className={styles.statValue}>{moves}</span>
        </div>
      </div>

      <div className={styles.actions}>
        {showAutoComplete && (
          <motion.button
            className={`${styles.actionBtn} ${styles.autoCompleteBtn}`}
            onClick={handleAutoComplete}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            aria-label="Auto-complete"
          >
            <Zap size={18} />
          </motion.button>
        )}

        <button
          className={`${styles.actionBtn} ${!canHint ? styles.disabled : ''}`}
          onClick={handleHint}
          disabled={!canHint}
          aria-label="Hint"
        >
          <Lightbulb size={18} />
        </button>

        <button
          className={`${styles.actionBtn} ${!canUndo ? styles.disabled : ''}`}
          onClick={handleUndo}
          disabled={!canUndo}
          aria-label="Undo"
        >
          <Undo2 size={18} />
        </button>

        <button
          className={styles.actionBtn}
          onClick={onNewGame}
          aria-label="New game"
        >
          <RotateCcw size={18} />
        </button>

        <button
          className={`${styles.actionBtn} ${styles.pauseBtn}`}
          onClick={onPause}
          aria-label="Pause"
        >
          <Pause size={18} />
        </button>
      </div>
    </div>
  );
};
