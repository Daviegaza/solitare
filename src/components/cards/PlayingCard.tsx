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
  onPointerDown?: (event: React.PointerEvent) => void;
  onDoubleClick?: () => void;
  style?: React.CSSProperties;
}

const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  2: [[50, 20], [50, 80]],
  3: [[50, 18], [50, 50], [50, 82]],
  4: [[28, 22], [72, 22], [28, 78], [72, 78]],
  5: [[28, 20], [72, 20], [50, 50], [28, 80], [72, 80]],
  6: [[28, 19], [72, 19], [28, 50], [72, 50], [28, 81], [72, 81]],
  7: [[28, 16], [72, 16], [50, 36], [28, 50], [72, 50], [28, 84], [72, 84]],
  8: [[28, 15], [72, 15], [50, 34], [28, 43], [72, 43], [50, 66], [28, 85], [72, 85]],
  9: [[27, 16], [73, 16], [27, 40], [73, 40], [50, 50], [27, 60], [73, 60], [27, 84], [73, 84]],
  10: [[27, 13], [73, 13], [50, 28], [27, 38], [73, 38], [27, 62], [73, 62], [50, 72], [27, 87], [73, 87]],
};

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
  const symbol = SUIT_SYMBOLS[card.suit];
  const isCourt = card.rank === 'J' || card.rank === 'Q' || card.rank === 'K';
  const numericRank = Number(card.rank);
  const pips = Number.isNaN(numericRank) ? [] : PIP_POSITIONS[numericRank] ?? [];
  const classes = `${styles.card} ${card.faceUp ? styles.faceUp : styles.faceDown} ${card.color === 'red' ? styles.red : styles.black} ${selected ? styles.selected : ''} ${hinted ? styles.hinted : ''} ${disabled ? styles.disabled : ''}`;
  const label = card.faceUp ? `${card.rank} of ${card.suit}` : 'Face-down card';

  const keyboardActivate = (event: React.KeyboardEvent) => {
    if (!onPointerDown || disabled || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    onPointerDown(event as unknown as React.PointerEvent);
  };

  return (
    <motion.div
      className={classes}
      style={{ width, height, marginTop: stackOffset, ...style }}
      onPointerDown={disabled ? undefined : onPointerDown}
      onDoubleClick={disabled ? undefined : onDoubleClick}
      onKeyDown={keyboardActivate}
      layout={false}
      role={onPointerDown ? 'button' : 'img'}
      tabIndex={onPointerDown && !disabled ? 0 : -1}
      aria-label={label}
      aria-pressed={onPointerDown ? selected : undefined}
    >
      {!card.faceUp ? (
        <div className={styles.cardBack} aria-hidden="true">
          <div className={styles.backFrame}>
            <span>♠</span>
            <i>R</i>
            <small>♣</small>
          </div>
        </div>
      ) : (
        <div className={styles.cardContent}>
          <div className={styles.cornerTop}><strong>{card.rank}</strong><span>{symbol}</span></div>

          <div className={styles.cardCenter} aria-hidden="true">
            {card.rank === 'A' && <span className={styles.aceSuit}>{symbol}</span>}
            {isCourt && (
              <div className={styles.courtFigure}>
                <span className={styles.courtCrown}>♛</span>
                <strong>{card.rank}</strong>
                <small>{symbol}</small>
              </div>
            )}
            {pips.map(([left, top], index) => (
              <span
                key={`${left}-${top}-${index}`}
                className={`${styles.pip} ${top > 52 ? styles.flippedPip : ''}`}
                style={{ left: `${left}%`, top: `${top}%` }}
              >{symbol}</span>
            ))}
          </div>

          <div className={styles.cornerBottom}><strong>{card.rank}</strong><span>{symbol}</span></div>
        </div>
      )}
    </motion.div>
  );
});
