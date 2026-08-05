import React, { useCallback } from 'react';
import { useGameStore } from '@/store';
import { useResponsiveCards } from '@/hooks';
import { useSound } from '@/hooks/useSound';
import { useHaptics } from '@/hooks/useHaptics';
import { PlayingCard } from '@/components/cards/PlayingCard';
import { canMoveTableauToTableau, canMoveToFoundation } from '@/engine';
import type { MoveDestination, MoveSource } from '@/types';
import styles from './SolitaireBoard.module.css';

const FOUNDATION_SUITS = ['♥', '♦', '♣', '♠'];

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

  const handleTableauCardClick = useCallback((columnIndex: number, cardIndex: number, faceUp: boolean) => {
    if (status !== 'playing') return;
    if (!faceUp) {
      const column = tableau[columnIndex];
      if (cardIndex === column.cards.length - 1) {
        flipTableauCard(columnIndex);
        sound.playCardFlip();
        haptics.medium();
      }
      return;
    }

    if (selectedSource) {
      moveToDestination({ type: 'tableau', index: columnIndex });
      sound.playCardPlace();
      haptics.medium();
      return;
    }

    selectCard({ type: 'tableau', index: columnIndex, cardIndex });
    sound.playCardPickup();
    haptics.light();
  }, [status, tableau, selectedSource, selectCard, moveToDestination, flipTableauCard, sound, haptics]);

  const handleEmptyColumnClick = useCallback((columnIndex: number) => {
    if (!selectedSource || status !== 'playing') return;
    moveToDestination({ type: 'tableau', index: columnIndex });
    sound.playCardPlace();
    haptics.medium();
  }, [selectedSource, status, moveToDestination, sound, haptics]);

  const handleFoundationClick = useCallback((foundationIndex: number) => {
    if (status !== 'playing') return;
    if (selectedSource) {
      moveToDestination({ type: 'foundation', index: foundationIndex });
      sound.playFoundationPlace();
      haptics.medium();
      return;
    }

    if (foundations[foundationIndex].cards.length > 0) {
      selectCard({ type: 'foundation', index: foundationIndex });
      sound.playCardPickup();
      haptics.light();
    }
  }, [status, foundations, selectedSource, selectCard, moveToDestination, sound, haptics]);

  const handleWasteCardClick = useCallback(() => {
    if (status !== 'playing' || waste.cards.length === 0) return;
    if (selectedSource) {
      moveToDestination({ type: 'waste', index: 0 });
      return;
    }
    selectCard({ type: 'waste', index: 0 });
    sound.playCardPickup();
    haptics.light();
  }, [status, waste.cards.length, selectedSource, selectCard, moveToDestination, sound, haptics]);

  const isCardHinted = useCallback((pileType: string, pileIndex: number, cardIndex: number) => {
    if (!currentHint || currentHint.source.type !== pileType || currentHint.source.index !== pileIndex) return false;
    return currentHint.source.cardIndex === undefined || currentHint.source.cardIndex === cardIndex;
  }, [currentHint]);

  const moveCardToFoundation = useCallback((source: MoveSource, cardIndex: number) => {
    const card = source.type === 'tableau'
      ? tableau[source.index].cards[cardIndex]
      : waste.cards[waste.cards.length - 1];
    if (!card) return;
    const destinationIndex = foundations.findIndex((foundation) => canMoveToFoundation(card, foundation));
    if (destinationIndex < 0) return;
    clearSelection();
    window.setTimeout(() => {
      selectCard(source);
      window.setTimeout(() => moveToDestination({ type: 'foundation', index: destinationIndex }), 0);
    }, 0);
  }, [tableau, waste.cards, foundations, clearSelection, selectCard, moveToDestination]);

  return (
    <section className={styles.board} aria-label="Klondike Solitaire table" onClick={() => selectedSource && clearSelection()}>
      <div className={styles.topRow}>
        <div className={styles.stockWasteRow}>
          <div
            className={styles.pile}
            role="button"
            tabIndex={0}
            aria-label={stock.cards.length ? `Draw from stock, ${stock.cards.length} cards remaining` : 'Recycle the stock'}
            onClick={(event) => { event.stopPropagation(); handleStockClick(); }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handleStockClick(); }
            }}
          >
            {stock.cards.length > 0 ? (
              <div className={styles.stockCards} style={{ width: cardWidth, height: cardHeight }}>
                <PlayingCard card={{ ...stock.cards[stock.cards.length - 1], faceUp: false }} width={cardWidth} height={cardHeight} />
              </div>
            ) : (
              <div className={styles.emptyStock} style={{ width: cardWidth, height: cardHeight }}><span>↻</span></div>
            )}
            <span className={styles.srOnly}>Stock</span>
          </div>

          <div
            className={styles.pile}
            role="button"
            tabIndex={waste.cards.length ? 0 : -1}
            aria-label={waste.cards.length ? 'Select the top waste card' : 'Waste pile is empty'}
            onClick={(event) => { event.stopPropagation(); handleWasteCardClick(); }}
            onKeyDown={(event) => {
              if ((event.key === 'Enter' || event.key === ' ') && waste.cards.length) { event.preventDefault(); handleWasteCardClick(); }
            }}
          >
            {waste.cards.length > 0 ? (
              <PlayingCard
                card={waste.cards[waste.cards.length - 1]}
                width={cardWidth}
                height={cardHeight}
                selected={selectedSource?.type === 'waste'}
                hinted={isCardHinted('waste', 0, waste.cards.length - 1)}
                onDoubleClick={() => moveCardToFoundation({ type: 'waste', index: 0 }, waste.cards.length - 1)}
              />
            ) : (
              <div className={styles.emptyWaste} style={{ width: cardWidth, height: cardHeight }} />
            )}
            <span className={styles.srOnly}>Waste</span>
          </div>
        </div>

        <div className={styles.foundationRow}>
          {foundations.map((foundation, foundationIndex) => {
            const topCard = foundation.cards[foundation.cards.length - 1];
            return (
              <div
                key={foundation.id}
                className={styles.pile}
                role="button"
                tabIndex={0}
                aria-label={`Foundation ${foundationIndex + 1}, ${topCard ? `showing ${topCard.rank}` : 'empty'}`}
                onClick={(event) => { event.stopPropagation(); handleFoundationClick(foundationIndex); }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handleFoundationClick(foundationIndex); }
                }}
              >
                {topCard ? (
                  <PlayingCard
                    card={topCard}
                    width={cardWidth}
                    height={cardHeight}
                    selected={selectedSource?.type === 'foundation' && selectedSource.index === foundationIndex}
                    hinted={isCardHinted('foundation', foundationIndex, foundation.cards.length - 1)}
                  />
                ) : (
                  <div className={styles.emptyFoundation} style={{ width: cardWidth, height: cardHeight }}>
                    <strong>A</strong><span className={foundationIndex < 2 ? styles.redSuit : ''}>{FOUNDATION_SUITS[foundationIndex]}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.tableauRow}>
        {tableau.map((column, columnIndex) => {
          const faceDownCount = column.cards.filter((card) => !card.faceUp).length;
          const isValidTarget = Boolean(selectedSource?.type === 'tableau' && canMoveTableauToTableau(
            tableau[selectedSource.index],
            column,
            selectedSource.cardIndex ?? tableau[selectedSource.index].cards.length - 1,
          ));

          return (
            <div key={column.id} className={`${styles.tableauColumn} ${isValidTarget ? styles.validTarget : ''}`}>
              {column.cards.length === 0 ? (
                <button
                  className={styles.emptyColumn}
                  style={{ width: cardWidth, height: cardHeight }}
                  onClick={(event) => { event.stopPropagation(); handleEmptyColumnClick(columnIndex); }}
                  aria-label={`Empty tableau column ${columnIndex + 1}`}
                ><span>♔</span></button>
              ) : (
                <div className={styles.columnCards}>
                  {column.cards.map((card, cardIndex) => {
                    const selected = selectedSource?.type === 'tableau'
                      && selectedSource.index === columnIndex
                      && selectedSource.cardIndex !== undefined
                      && cardIndex >= selectedSource.cardIndex;
                    const offset = card.faceUp
                      ? faceDownCount * tableauOverlapFaceDown + (cardIndex - faceDownCount) * tableauOverlapFaceUp
                      : cardIndex * tableauOverlapFaceDown;

                    return (
                      <div key={card.id} className={styles.tableauCard} style={{ top: offset, zIndex: cardIndex }}>
                        <PlayingCard
                          card={card}
                          width={cardWidth}
                          height={cardHeight}
                          selected={selected}
                          hinted={isCardHinted('tableau', columnIndex, cardIndex)}
                          onPointerDown={(event) => {
                            event.stopPropagation();
                            handleTableauCardClick(columnIndex, cardIndex, card.faceUp);
                          }}
                          onDoubleClick={() => card.faceUp && moveCardToFoundation(
                            { type: 'tableau', index: columnIndex, cardIndex },
                            cardIndex,
                          )}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
