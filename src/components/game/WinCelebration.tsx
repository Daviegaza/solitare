import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useSettingsStore } from '@/store';
import styles from './WinCelebration.module.css';

const PIECE_COUNT = 64;
const SYMBOLS = ['♠', '♥', '♦', '♣', '★', '♛'];
const COLORS = ['#ffd85a', '#e0ae34', '#fff3c4', '#b4261d', '#f8f5ef', '#8df26a'];

interface Piece {
  left: number;
  delay: number;
  duration: number;
  drift: number;
  spin: number;
  size: number;
  symbol: string | null;
  color: string;
}

function buildPieces(): Piece[] {
  return Array.from({ length: PIECE_COUNT }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 1.4,
    duration: 2.6 + Math.random() * 2,
    drift: (Math.random() - 0.5) * 160,
    spin: (Math.random() - 0.5) * 720,
    size: 8 + Math.random() * 12,
    symbol: i % 3 === 0 ? SYMBOLS[i % SYMBOLS.length] : null,
    color: COLORS[i % COLORS.length],
  }));
}

/** Full-screen confetti rain shown behind the win modal. */
export const WinCelebration: React.FC = () => {
  const reducedMotion = useSettingsStore((s) => s.settings.accessibility.reducedMotion);
  const pieces = useMemo(buildPieces, []);

  if (reducedMotion) return null;

  return (
    <div className={styles.celebration} aria-hidden="true">
      {pieces.map((piece, index) => (
        <motion.span
          key={index}
          className={styles.piece}
          style={{
            left: `${piece.left}%`,
            color: piece.color,
            fontSize: piece.symbol ? piece.size + 4 : undefined,
            width: piece.symbol ? undefined : piece.size,
            height: piece.symbol ? undefined : piece.size * 0.6,
            background: piece.symbol ? 'transparent' : piece.color,
          }}
          initial={{ y: '-6vh', x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: '110vh', x: piece.drift, rotate: piece.spin, opacity: [1, 1, 0.85, 0] }}
          transition={{
            duration: piece.duration,
            delay: piece.delay,
            repeat: Infinity,
            repeatDelay: 0.4,
            ease: 'linear',
          }}
        >
          {piece.symbol}
        </motion.span>
      ))}
    </div>
  );
};
