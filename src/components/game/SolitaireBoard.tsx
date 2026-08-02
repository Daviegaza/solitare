import React, { useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store';
import { useResponsiveCards } from '@/hooks';
import { useSound } from '@/hooks/useSound';
import { useHaptics } from '@/hooks/useHaptics';
import { PlayingCard } from '@/components/cards/PlayingCard';
import {
  getMovableSequence,
  isValidSequence,
  getTopCard,
  canMoveTableauToTableau,
  canMoveToFoundation,
} from '@/engine';
import type { MoveSource, MoveDestination } from '@/types';
import styles from './SolitaireBoard.module.css';

export const SolitaireBoard: React.FC = () => {
  const {
    tableau,
    foundations,
    stock,
    waste,
    selectedSource,
    currentHint,
    status,
    selectCard,
    moveToDestination,
    drawStock,
    clearSelection,
    flipTableauCard,
  } = useGameStore();

  const { cardWidth, cardHeight, tableauOverlapFaceDown, tableauOverlapFaceUp } = useResponsiveCards();
  const sound = useSound();
  const haptics = useHaptics();

  const handleStockClick = useCallback(() => {
    if (status !== 'playing') return;
    sound.playStockDraw();
    haptics.light();
    drawStock();
  }, [status, drawStock, sound, haptics]);

  const handleTableauCardClick = useCallback(
    (colIndex: number, cardIndex: number, cardFaceUp: boolean) => {
      if (status !== 'playing') return;

      if (!cardFaceUp) {
        // Tap face-down card to flip
        const col = tableau[colIndex];
        const topIdx = col.cards.length - 1;
        if (cardIndex === topIdx && !col.cards[topIdx].faceUp) {
          flipTableauCard(colIndex);
          sound.playCardFlip();
          haptics.medium();
          return;
        }
        return;
      }

      // If there's a selected card, try to move it here
      if (selectedSource) {
        const dest: MoveDestination = { type: 'tableau', index: colIndex };
        moveToDestination(dest);
        sound.playCardPlace();
        haptics.medium();
        return;
      }

      // Select this card / sequence
      const source: MoveSource = { type: 'tableau', index: colIndex, cardIndex };
      sound.playCardPickup();
      haptics.light();
      selectCard(source);
    },
    [status, tableau, selectedSource, selectCard, moveToDestination, flipTableauCard, sound, haptics]
  );

  const handleFoundationClick = useCallback(
    (fIndex: number) => {
      if (status !== 'playing') return;

      if (selectedSource) {
        const dest: MoveDestination = { type: 'foundation', index: fIndex };
        moveToDestination(dest);
        sound.playFoundationPlace();
        haptics.medium();
        return;
      }

      // Select foundation card (to move back to tableau)
      const f = foundations[fIndex];
      if (f.cards.length > 0) {
        const source: MoveSource = { type: 'foundation', index: fIndex };
        sound.playCardPickup();
        haptics.light();
        selectCard(source);
      }
    },
    [status, foundations, selectedSource, selectCard, moveToDestination, sound, haptics]
  );

  const handleWasteCardClick = useCallback(() => {
    if (status !== 'playing') return;
    if (waste.cards.length === 0) return;

    if (selectedSource) {
      const dest: MoveDestination = { type: 'waste', index: 0 };
      moveToDestination(dest);
      return;
    }

    const source: MoveSource = { type: 'waste', index: 0 };
    sound.playCardPickup();
    haptics.light();
    selectCard(source);
  }, [status, waste.cards.length, selectedSource, selectCard, moveToDestination, sound, haptics]);

  const handleBoardClick = useCallback(() => {
    if (selectedSource) {
      clearSelection();
    }
  }, [selectedSource, clearSelection]);

  // Is a card hinted?
  const isCardHinted = useCallback(
    (pileType: string, pileIndex: number, cardIndex: number): boolean => {
      if (!currentHint) return false;
      if (currentHint.source.type === pileType && currentHint.source.index === pileIndex) {
        if (currentHint.source.cardIndex === undefined || currentHint.source.cardIndex === cardIndex) {
          return true;
        }
      }
      return false;
    },
    [currentHint]
  );

  // Render stock pile
  const stockEl = (
    <div
      className={styles.pile}
      data-pile
      data-pile-type="stock"
      data-pile-index="0"
      onClick={handleStockClick}
    >
      {stock.cards.length > 0 ? (
        <div className={styles.stockCards}>
          {stock.cards.slice(-3).map((card, i) => (
            <div
              key={card.id}
              className={styles.stockCardWrapper}
              style={{
                position: 'absolute',
                top: i * 1,
                left: i * 1.5,
                zIndex: i,
              }}
            >
              <PlayingCard
                card={{ ...card, faceUp: false }}
                width={cardWidth}
                height={cardHeight}
              />
            </div>
          ))}
        </div>
      ) : (
        <div
          className={styles.emptyStock}
          style={{ width: cardWidth, height: cardHeight }}
          onClick={handleStockClick}
        >
          <span className={styles.emptyIcon}>↻</span>
        </div>
      )}
      <span className={styles.pileLabel}>Stock</span>
    </div>
  );

  // Render waste pile
  const wasteEl = (
    <div
      className={styles.pile}
      data-pile
      data-pile-type="waste"
      data-pile-index="0"
      onClick={handleWasteCardClick}
    >
      {waste.cards.length > 0 ? (
        <div className={styles.wasteCards}>
          {/* Show up to 3 waste cards */}
          {waste.cards.slice(-3).map((card, i) => {
            const actualIndex = waste.cards.length - 3 + i;
            return (
              <div
                key={card.id}
                style={{
                  position: 'absolute',
                  left: i * (cardWidth * 0.35),
                  zIndex: i,
                }}
              >
                <PlayingCard
                  card={card}
                  width={cardWidth}
                  height={cardHeight}
                  selected={selectedSource?.type === 'waste'}
                  hinted={isCardHinted('waste', 0, actualIndex)}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className={styles.emptyWaste}
          style={{ width: cardWidth, height: cardHeight }}
        >
          <span className={styles.emptyIcon}>∅</span>
        </div>
      )}
      <span className={styles.pileLabel}>Waste</span>
    </div>
  );

  // Render foundations
  const foundationEls = foundations.map((foundation, fIdx) => {
    const topCard = foundation.cards.length > 0
      ? foundation.cards[foundation.cards.length - 1]
      : null;

    return (
      <div
        key={foundation.id}
        className={styles.pile}
        data-pile
        data-pile-type="foundation"
        data-pile-index={fIdx}
        onClick={() => handleFoundationClick(fIdx)}
      >
        {topCard ? (
          <PlayingCard
            card={topCard}
            width={cardWidth}
            height={cardHeight}
            selected={selectedSource?.type === 'foundation' && selectedSource.index === fIdx}
            hinted={isCardHinted('foundation', fIdx, 0)}
          />
        ) : (
          <div
            className={styles.emptyFoundation}
            style={{ width: cardWidth, height: cardHeight }}
          >
            <span className={styles.suitPlaceholder}>
              {['♥', '♦', '♣', '♠'][fIdx]}
            </span>
          </div>
        )}
        <span className={styles.pileLabel}>
          {foundation.cards.length > 0
            ? `${foundation.cards[0].rank}${foundation.suit ? '↑' : ''}`
            : 'Ace'}
        </span>
      </div>
    );
  });

  // Render tableau columns
  const tableauEls = tableau.map((column, colIdx) => {
    const faceDownCount = column.cards.filter((c) => !c.faceUp).length;
    const faceUpCards = column.cards.filter((c) => c.faceUp);
    const topCard = getTopCard(column);

    // Calculate if this column is a valid drop target for the selected sequence
    const isValidTarget = selectedSource && selectedSource.type === 'tableau'
      ? canMoveTableauToTableau(
          tableau[selectedSource.index],
          column,
          selectedSource.cardIndex ?? (tableau[selectedSource.index].cards.length - 1)
        )
      : false;

    return (
      <div
        key={column.id}
        className={`${styles.tableauColumn} ${isValidTarget ? styles.validTarget : ''}`}
        data-pile
        data-pile-type="tableau"
        data-pile-index={colIdx}
      >
        {column.cards.length === 0 ? (
          <div
            className={styles.emptyColumn}
            style={{ width: cardWidth, height: cardHeight }}
            data-pile
            data-pile-type="tableau"
            data-pile-index={colIdx}
          >
            <span className={styles.emptyIcon}>♚</span>
          </div>
        ) : (
          <div className={styles.columnCards} style={{ position: 'relative' }}>
            {column.cards.map((card, cardIdx) => {
              const isSelectable = card.faceUp;
              const isInSelectedSequence =
                selectedSource?.type === 'tableau' &&
                selectedSource.index === colIdx &&
                selectedSource.cardIndex !== undefined &&
                cardIdx >= selectedSource.cardIndex;

              const offset = card.faceUp
                ? (cardIdx - faceDownCount) * tableauOverlapFaceUp
                : cardIdx * tableauOverlapFaceDown;

              return (
                <div
                  key={card.id}
                  style={{ position: 'relative' }}
                >
                  <div style={{ position: 'absolute', top: offset, left: 0 }}>
                    <PlayingCard
                      card={card}
                      width={cardWidth}
                      height={cardHeight}
                      selected={isInSelectedSequence}
                      hinted={isCardHinted('tableau', colIdx, cardIdx)}
                      onPointerDown={(e) => handleTableauCardClick(colIdx, cardIdx, card.faceUp)}
                      onDoubleClick={() => {
                        if (card.faceUp) {
                          // Double-tap: try auto-move to foundation
                          const source: MoveSource = {
                            type: 'tableau',
                            index: colIdx,
                            cardIndex: cardIdx,
                          };
                          const destIdx = foundations.findIndex((f) =>
                            canMoveToFoundation(card, f)
                          );
                          if (destIdx >= 0) {
                            selectCard(source);
                            setTimeout(() => {
                              moveToDestination({ type: 'foundation', index: destIdx });
                            }, 0);
                          }
                        }
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  });

  return (
    <div className={styles.board} onClick={handleBoardClick}>
      {/* Top row: Stock, Waste, Foundations */}
      <div className={styles.topRow}>
        <div className={styles.stockWasteRow}>
          {stockEl}
          {wasteEl}
        </div>
        <div className={styles.foundationRow}>
          {foundationEls}
        </div>
      </div>

      {/* Tableau */}
      <div className={styles.tableauRow}>
        {tableauEls}
      </div>
    </div>
  );
};
