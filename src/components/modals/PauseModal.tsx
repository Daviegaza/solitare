import React from 'react';
import { motion } from 'framer-motion';
import { Play, RotateCcw, Home, Volume2, HelpCircle } from 'lucide-react';
import styles from './Modal.module.css';

interface Props {
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
  onHowToPlay: () => void;
}

export const PauseModal: React.FC<Props> = ({
  onResume,
  onRestart,
  onQuit,
  onHowToPlay,
}) => {
  return (
    <motion.div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className={styles.modal}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
      >
        <h2 className={styles.title} id="pause-title">Table paused</h2>

        <div className={styles.actions}>
          <button className={styles.primaryBtn} onClick={onResume}>
            <Play size={18} />
            <span>Resume</span>
          </button>

          <button className={styles.secondaryBtn} onClick={onRestart}>
            <RotateCcw size={18} />
            <span>Restart</span>
          </button>

          <button className={styles.secondaryBtn} onClick={onHowToPlay}>
            <HelpCircle size={18} />
            <span>How to Play</span>
          </button>

          <button className={`${styles.secondaryBtn} ${styles.dangerBtn}`} onClick={onQuit}>
            <Home size={18} />
            <span>Quit to Lobby</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
