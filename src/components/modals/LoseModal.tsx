import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Frown, Home, RotateCcw } from 'lucide-react';
import styles from './Modal.module.css';

interface Props {
  reason: 'stuck' | 'time-up';
  moves: number;
  onRetry: () => void;
  onQuit: () => void;
}

const COPY: Record<Props['reason'], { title: string; body: string }> = {
  stuck: {
    title: 'No moves left',
    body: "Every card is stuck in place — this deal can't be finished from here.",
  },
  'time-up': {
    title: "Time's up",
    body: 'The clock ran out before you could clear the table.',
  },
};

export const LoseModal: React.FC<Props> = ({ reason, moves, onRetry, onQuit }) => {
  const copy = COPY[reason];
  return (
    <motion.div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lose-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className={styles.modal}
        initial={{ scale: .8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: .8, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 20 }}
      >
        <div className={styles.loseIcon}>
          {reason === 'time-up' ? <Clock size={44} /> : <Frown size={44} />}
        </div>
        <h2 className={styles.title} id="lose-title">{copy.title}</h2>
        <p className={styles.loseBody}>{copy.body}</p>
        <p className={styles.loseMoves}>{moves} move{moves === 1 ? '' : 's'} played</p>

        <div className={styles.actions}>
          <button className={styles.primaryBtn} onClick={onRetry}>
            <RotateCcw size={18} />
            <span>New deal</span>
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
