import React, { memo } from 'react';
import { motion } from 'framer-motion';
import type { PlayingCard as PlayingCardType } from '@/types';
import { SUIT_SYMBOLS } from '@/constants/game';
import styles from './PlayingCard.module.css';

interface Props {
  card: PlayingCardType;
  width: number;
  height: number;
  selected?: boolean;
  hinted?: boolean;
  disabled?: boolean;
  stackOffset?: number;
  onPointerDown?: (e: React.PointerEvent) => void;
  onDoubleClick?: () => void;
  style?: React.CSSProperties;
}

export const PlayingCard = memo(function PlayingCard({
  card,
  width,
  height,
  selected = false,
  hinted = false,
  disabled = false,
  stackOffset = 0,
  onPointerDown,
  onDoubleClick,
  style,
}: Props) {
  const isRed = card.color === 'red';
  const symbol = SUIT_SYMBOLS[card.suit];

  if (!card.faceUp) {
    return (
      <motion.div
        className={`${styles.card} ${styles.faceDown} ${selected ? styles.selected : ''} ${hinted ? styles.hinted : ''}`}
        style={{
          width,
          height,
          marginTop: stackOffset,
          ...style,
        }}
        onPointerDown={onPointerDown}
        layout={false}
      >
        <div className={styles.cardBack}>
          <div className={styles.cardBackPattern}>
            <span className={styles.cardBackSymbol}>♠♥</span>
            <span className={styles.cardBackSymbol}>♦♣</span>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`${styles.card} ${styles.faceUp} ${isRed ? styles.red : styles.black} ${selected ? styles.selected : ''} ${hinted ? styles.hinted : ''} ${disabled ? styles.disabled : ''}`}
      style={{
        width,
        height,
        marginTop: stackOffset,
        ...style,
      }}
      onPointerDown={onPointerDown}
      onDoubleClick={onDoubleClick}
      layout={false}
      aria-label={`${card.rank} of ${card.suit}, face up`}
    >
      <div className={styles.cardContent}>
        <div className={styles.rankTop}>
          <span>{card.rank}</span>
          <span className={styles.suitTop}>{symbol}</span>
        </div>
        <div className={styles.centerSuit}>
          {card.rank === 'A' && <span className={styles.largeSuit}>{symbol}</span>}
          {card.rank === 'K' && <span className={styles.largeSuit}>♚</span>}
          {card.rank === 'Q' && <span className={styles.largeSuit}>♛</span>}
          {card.rank === 'J' && <span className={styles.largeSuit}>♝</span>}
        </div>
        <div className={styles.rankBottom}>
          <span className={styles.suitBottom}>{symbol}</span>
          <span>{card.rank}</span>
        </div>
      </div>
    </motion.div>
  );
});
