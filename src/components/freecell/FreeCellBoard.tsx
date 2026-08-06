import React, { useCallback } from 'react';
import { useFreeCellStore, useInventoryStore } from '@/store';
import { useResponsiveCards } from '@/hooks';
import { useSound } from '@/hooks/useSound';
import { useHaptics } from '@/hooks/useHaptics';
import { PlayingCard } from '@/components/cards/PlayingCard';
import { canPlaceOnTableau, canMoveToFoundation, maxMovableCount } from '@/engine/freecell';
import type { FreeCellMoveSource } from '@/types/freecell';
import styles from './FreeCellBoard.module.css';

const FOUNDATION_SUITS = ['♥', '♦', '♣', '♠'];

export const FreeCellBoard: React.FC = () => {
  const {
    tableau,
    freeCells,
    foundations,
    selectedSource,
    currentHint,
    status,
    selectCard,
    moveToDestination,
    clearSelection,
  } = useFreeCellStore();
  const responsive = useResponsiveCards();
  // useResponsiveCards sizes for Klondike's 7 columns; FreeCell needs 8, so
  // shrink proportionally to keep every column on-screen without overflow.
  const cardWidth = Math.floor(responsive.cardWidth * 7 / 8);
  const cardHeight = Math.floor(responsive.cardHeight * 7 / 8);
  const tableauOverlapFaceUp = Math.floor(responsive.tableauOverlapFaceUp * 7 / 8);
  const equippedCardBack = useInventoryStore((s) => s.getEquippedCardBack());
  const sound = useSound();
  const haptics = useHaptics();

  const handleTap = useCallback((source: FreeCellMoveSource) => {
    if (status !== 'playing') return;
    if (selectedSource) {
      if (selectedSource.type === source.type && selectedSource.index === source.index) {
        clearSelection();
        return;
      }
      const moved = moveToDestination({ type: source.type, index: source.index });
      if (moved) {
        sound.playCardPlace();
        haptics.medium();
      } else {
        sound.playInvalidMove();
        haptics.error();
      }
      return;
    }
    selectCard(source);
    sound.playCardPickup();
    haptics.light();
  }, [status, selectedSource, moveToDestination, selectCard, clearSelection, sound, haptics]);

  const isHinted = useCallback((type: string, index: number, cardIndex?: number) => {
    if (!currentHint || currentHint.source.type !== type || currentHint.source.index !== index) return false;
    return currentHint.source.cardIndex === undefined || currentHint.source.cardIndex === cardIndex;
  }, [currentHint]);

  const isHintTarget = useCallback((type: string, index: number) => {
    return Boolean(currentHint && currentHint.destination.type === type && currentHint.destination.index === index);
  }, [currentHint]);

  const activeCard = selectedSource
    ? selectedSource.type === 'tableau'
      ? tableau[selectedSource.index]?.cards[selectedSource.cardIndex ?? tableau[selectedSource.index].cards.length - 1]
      : selectedSource.type === 'freecell'
        ? freeCells[selectedSource.index]
        : foundations[selectedSource.index]?.cards[foundations[selectedSource.index].cards.length - 1]
    : null;

  return (
    <section className={styles.board} aria-label="FreeCell table">
      <div className={styles.topRow}>
        <div className={styles.freeCellRow}>
          {freeCells.map((card, index) => (
            <div
              key={`fc-${index}`}
              className={`${styles.pile} ${isHintTarget('freecell', index) ? styles.hintTarget : ''}`}
              role="button"
              tabIndex={0}
              aria-label={card ? `Free cell ${index + 1}, ${card.rank} of ${card.suit}` : `Free cell ${index + 1}, empty`}
              onClick={() => handleTap({ type: 'freecell', index })}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleTap({ type: 'freecell', index }); } }}
            >
              {card ? (
                <PlayingCard
                  card={card}
                  width={cardWidth}
                  height={cardHeight}
                  selected={selectedSource?.type === 'freecell' && selectedSource.index === index}
                  hinted={isHinted('freecell', index)}
                  backPattern={equippedCardBack?.pattern}
                  animateLayout={false}
                />
              ) : (
                <div className={styles.emptySlot} style={{ width: cardWidth, height: cardHeight }} />
              )}
            </div>
          ))}
        </div>

        <div className={styles.foundationRow}>
          {foundations.map((foundation, index) => {
            const topCard = foundation.cards[foundation.cards.length - 1];
            const validTarget = Boolean(activeCard && canMoveToFoundation(activeCard, foundation));
            return (
              <div
                key={foundation.id}
                className={`${styles.pile} ${validTarget ? styles.validPile : ''} ${isHintTarget('foundation', index) ? styles.hintTarget : ''}`}
                role="button"
                tabIndex={0}
                aria-label={`Foundation ${index + 1}, ${topCard ? `showing ${topCard.rank}` : 'empty'}`}
                onClick={() => handleTap({ type: 'foundation', index })}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleTap({ type: 'foundation', index }); } }}
              >
                {topCard ? (
                  <PlayingCard
                    card={topCard}
                    width={cardWidth}
                    height={cardHeight}
                    selected={selectedSource?.type === 'foundation' && selectedSource.index === index}
                    animateLayout={false}
                  />
                ) : (
                  <div className={styles.emptyFoundation} style={{ width: cardWidth, height: cardHeight }}>
                    <strong>A</strong><span className={index < 2 ? styles.redSuit : ''}>{FOUNDATION_SUITS[index]}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.tableauRow}>
        {tableau.map((column, columnIndex) => {
          const isValidTarget = Boolean(
            selectedSource?.type === 'tableau'
            && selectedSource.index !== columnIndex
            && (() => {
              const srcCol = tableau[selectedSource.index];
              const cardIndex = selectedSource.cardIndex ?? srcCol.cards.length - 1;
              const head = srcCol.cards[cardIndex];
              if (!head) return false;
              const destCol = tableau[columnIndex];
              if (!canPlaceOnTableau(head, destCol)) return false;
              const count = srcCol.cards.length - cardIndex;
              const limit = maxMovableCount(freeCells, tableau, destCol.cards.length === 0 ? columnIndex : null);
              return count <= limit;
            })(),
          );

          return (
            <div
              key={column.id}
              className={`${styles.tableauColumn} ${isValidTarget ? styles.validTarget : ''} ${isHintTarget('tableau', columnIndex) ? styles.hintTarget : ''}`}
            >
              {column.cards.length === 0 ? (
                <button
                  className={styles.emptyColumn}
                  style={{ width: cardWidth, height: cardHeight }}
                  onClick={() => handleTap({ type: 'tableau', index: columnIndex })}
                  aria-label={`Empty column ${columnIndex + 1}`}
                />
              ) : (
                <div className={styles.columnCards}>
                  {column.cards.map((card, cardIndex) => (
                    <div
                      key={card.id}
                      className={styles.tableauCard}
                      style={{ top: cardIndex * tableauOverlapFaceUp, zIndex: cardIndex }}
                    >
                      <PlayingCard
                        card={card}
                        width={cardWidth}
                        height={cardHeight}
                        selected={Boolean(
                          selectedSource?.type === 'tableau'
                          && selectedSource.index === columnIndex
                          && selectedSource.cardIndex !== undefined
                          && cardIndex >= selectedSource.cardIndex,
                        )}
                        hinted={isHinted('tableau', columnIndex, cardIndex)}
                        animateLayout={false}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          handleTap({ type: 'tableau', index: columnIndex, cardIndex });
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
