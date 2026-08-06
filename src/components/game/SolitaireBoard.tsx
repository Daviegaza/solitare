import React, { useCallback } from 'react';
import { useGameStore, useInventoryStore, useSettingsStore } from '@/store';
import { useResponsiveCards } from '@/hooks';
import { useCardDrag } from '@/hooks/useCardDrag';
import { useSound } from '@/hooks/useSound';
import { useHaptics } from '@/hooks/useHaptics';
import { PlayingCard } from '@/components/cards/PlayingCard';
import { canMoveTableauToTableau, canMoveToFoundation } from '@/engine';
import type { MoveDestination, MoveSource, PlayingCard as PlayingCardType } from '@/types';
import styles from './SolitaireBoard.module.css';

const FOUNDATION_SUITS = ['♥', '♦', '♣', '♠'];
const WASTE_FAN_OFFSET_RATIO = 0.38;

export const SolitaireBoard: React.FC = () => {
  const {
    tableau,
    foundations,
    stock,
    waste,
    drawMode,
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
  const equippedCardBack = useInventoryStore((s) => s.getEquippedCardBack());
  const backPattern = equippedCardBack?.pattern;
  const tapToMove = useSettingsStore((s) => s.settings.game.tapToMove);
  const doubleTapFoundation = useSettingsStore((s) => s.settings.game.doubleTapFoundation);
  const sound = useSound();
  const haptics = useHaptics();

  const handleStockClick = useCallback(() => {
    if (status !== 'playing') return;
    sound.playStockDraw();
    haptics.light();
    drawStock();
  }, [status, drawStock, sound, haptics]);

  const handleTableauCardTap = useCallback((columnIndex: number, cardIndex: number, faceUp: boolean, allowSelect: boolean) => {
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
    if (!allowSelect) return;

    if (selectedSource) {
      const moved = moveToDestination({ type: 'tableau', index: columnIndex });
      if (moved) {
        sound.playCardPlace();
        haptics.medium();
      } else {
        sound.playInvalidMove();
        haptics.error();
      }
      return;
    }

    selectCard({ type: 'tableau', index: columnIndex, cardIndex });
    sound.playCardPickup();
    haptics.light();
  }, [status, tableau, selectedSource, selectCard, moveToDestination, flipTableauCard, sound, haptics]);

  const handleEmptyColumnClick = useCallback((columnIndex: number) => {
    if (!selectedSource || status !== 'playing') return;
    const moved = moveToDestination({ type: 'tableau', index: columnIndex });
    if (moved) {
      sound.playCardPlace();
      haptics.medium();
    } else {
      sound.playInvalidMove();
      haptics.error();
    }
  }, [selectedSource, status, moveToDestination, sound, haptics]);

  const handleFoundationTap = useCallback((foundationIndex: number, allowSelect: boolean) => {
    if (status !== 'playing') return;
    if (selectedSource) {
      const moved = moveToDestination({ type: 'foundation', index: foundationIndex });
      if (moved) {
        sound.playFoundationPlace();
        haptics.medium();
      } else {
        sound.playInvalidMove();
        haptics.error();
      }
      return;
    }

    if (allowSelect && foundations[foundationIndex].cards.length > 0) {
      selectCard({ type: 'foundation', index: foundationIndex });
      sound.playCardPickup();
      haptics.light();
    }
  }, [status, foundations, selectedSource, selectCard, moveToDestination, sound, haptics]);

  const handleWasteTap = useCallback((allowSelect: boolean) => {
    if (status !== 'playing' || waste.cards.length === 0) return;
    if (selectedSource) {
      clearSelection();
      return;
    }
    if (!allowSelect) return;
    selectCard({ type: 'waste', index: 0 });
    sound.playCardPickup();
    haptics.light();
  }, [status, waste.cards.length, selectedSource, selectCard, clearSelection, sound, haptics]);

  const handleTap = useCallback((source: MoveSource, allowSelect = true) => {
    if (source.type === 'tableau') {
      const card = tableau[source.index]?.cards[source.cardIndex ?? 0];
      handleTableauCardTap(source.index, source.cardIndex ?? 0, card?.faceUp ?? false, allowSelect);
    } else if (source.type === 'waste') {
      handleWasteTap(allowSelect);
    } else if (source.type === 'foundation') {
      handleFoundationTap(source.index, allowSelect);
    }
  }, [tableau, handleTableauCardTap, handleWasteTap, handleFoundationTap]);

  const handlePointerTap = useCallback((source: MoveSource) => {
    handleTap(source, tapToMove);
  }, [handleTap, tapToMove]);

  const handleDrop = useCallback((source: MoveSource, destination: MoveDestination) => {
    if (status !== 'playing') return;
    if (destination.type === source.type && destination.index === source.index) {
      clearSelection();
      return;
    }
    clearSelection();
    selectCard(source);
    const moved = moveToDestination(destination);
    if (moved) {
      if (destination.type === 'foundation') sound.playFoundationPlace();
      else sound.playCardPlace();
      haptics.medium();
    } else {
      sound.playInvalidMove();
      haptics.error();
    }
  }, [status, clearSelection, selectCard, moveToDestination, sound, haptics]);

  const { drag, startPress, resolveClick } = useCardDrag({
    onTap: handlePointerTap,
    onDrop: handleDrop,
    onDragCancel: clearSelection,
    enabled: status === 'playing',
  });

  const handleCardPress = useCallback((event: React.PointerEvent, source: MoveSource, cardIds: string[]) => {
    event.stopPropagation();
    // Keyboard activation arrives through the same handler — treat it as a tap.
    if (event.type !== 'pointerdown') {
      handleTap(source);
      return;
    }
    // Face-down cards can't be dragged — a press just flips the top one.
    if (source.type === 'tableau') {
      const card = tableau[source.index]?.cards[source.cardIndex ?? 0];
      if (card && !card.faceUp) {
        handleTap(source);
        return;
      }
    }
    startPress(event, source, cardIds);
  }, [startPress, handleTap, tableau]);

  const isCardHinted = useCallback((pileType: string, pileIndex: number, cardIndex: number) => {
    if (!currentHint || currentHint.source.type !== pileType || currentHint.source.index !== pileIndex) return false;
    return currentHint.source.cardIndex === undefined || currentHint.source.cardIndex === cardIndex;
  }, [currentHint]);

  const isHintTarget = useCallback((pileType: string, pileIndex: number) => {
    return Boolean(currentHint
      && currentHint.destination.type === pileType
      && currentHint.destination.index === pileIndex);
  }, [currentHint]);

  const moveCardToFoundation = useCallback((source: MoveSource, cardIndex: number) => {
    const card = source.type === 'tableau'
      ? tableau[source.index].cards[cardIndex]
      : waste.cards[waste.cards.length - 1];
    if (!card) return;
    // Only the top tableau card can fly home on double-tap
    if (source.type === 'tableau' && cardIndex !== tableau[source.index].cards.length - 1) return;
    const destinationIndex = foundations.findIndex((foundation) => canMoveToFoundation(card, foundation));
    if (destinationIndex < 0) return;
    clearSelection();
    selectCard(source);
    const moved = moveToDestination({ type: 'foundation', index: destinationIndex });
    if (moved) {
      sound.playFoundationPlace();
      haptics.medium();
    }
  }, [tableau, waste.cards, foundations, clearSelection, selectCard, moveToDestination, sound, haptics]);

  // The moving source while dragging (or tap-selected) — used to preview valid targets.
  const activeSource = drag?.source ?? selectedSource;
  const activeCard: PlayingCardType | null = activeSource
    ? activeSource.type === 'tableau'
      ? tableau[activeSource.index]?.cards[activeSource.cardIndex ?? tableau[activeSource.index].cards.length - 1] ?? null
      : activeSource.type === 'waste'
        ? waste.cards[waste.cards.length - 1] ?? null
        : foundations[activeSource.index]?.cards[foundations[activeSource.index].cards.length - 1] ?? null
    : null;

  const isDraggedCard = useCallback(
    (cardId: string) => Boolean(drag && drag.cardIds.includes(cardId)),
    [drag],
  );

  const draggedCards: PlayingCardType[] = drag
    ? drag.source.type === 'tableau'
      ? tableau[drag.source.index]?.cards.slice(drag.source.cardIndex ?? 0) ?? []
      : drag.source.type === 'waste'
        ? waste.cards.slice(-1)
        : foundations[drag.source.index]?.cards.slice(-1) ?? []
    : [];

  const wasteFanSize = drawMode === 'draw-three' ? 3 : 1;
  const wasteFan = waste.cards.slice(-wasteFanSize);
  const wasteFanOffset = Math.floor(cardWidth * WASTE_FAN_OFFSET_RATIO);
  const wasteWidth = cardWidth + (Math.max(wasteFan.length, 1) - 1) * wasteFanOffset;

  return (
    <section className={styles.board} aria-label="Klondike Solitaire table">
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
                <PlayingCard card={{ ...stock.cards[stock.cards.length - 1], faceUp: false }} width={cardWidth} height={cardHeight} animateLayout={false} backPattern={backPattern} />
              </div>
            ) : (
              <div className={styles.emptyStock} style={{ width: cardWidth, height: cardHeight }}><span>↻</span></div>
            )}
            <span className={styles.srOnly}>Stock</span>
          </div>

          <div
            className={styles.pile}
            style={{ width: wasteWidth, height: cardHeight }}
            role="button"
            tabIndex={waste.cards.length ? 0 : -1}
            aria-label={waste.cards.length ? 'Select the top waste card' : 'Waste pile is empty'}
            onKeyDown={(event) => {
              if ((event.key === 'Enter' || event.key === ' ') && waste.cards.length) { event.preventDefault(); handleWasteTap(true); }
            }}
          >
            {wasteFan.length > 0 ? (
              <div className={styles.wasteFan} style={{ width: wasteWidth, height: cardHeight }}>
                {wasteFan.map((card, fanIndex) => {
                  const isTop = fanIndex === wasteFan.length - 1;
                  return (
                    <PlayingCard
                      key={card.id}
                      card={card}
                      width={cardWidth}
                      height={cardHeight}
                      selected={isTop && selectedSource?.type === 'waste'}
                      hinted={isTop && isCardHinted('waste', 0, waste.cards.length - 1)}
                      disabled={!isTop}
                      onPointerDown={isTop
                        ? (event) => handleCardPress(event, { type: 'waste', index: 0 }, [card.id])
                        : undefined}
                      onClick={isTop
                        ? () => resolveClick({ type: 'waste', index: 0 })
                        : undefined}
                      onDoubleClick={isTop && doubleTapFoundation
                        ? () => moveCardToFoundation({ type: 'waste', index: 0 }, waste.cards.length - 1)
                        : undefined}
                      style={{
                        position: 'absolute',
                        left: fanIndex * wasteFanOffset,
                        top: 0,
                        zIndex: fanIndex,
                        visibility: isDraggedCard(card.id) ? 'hidden' : undefined,
                      }}
                    />
                  );
                })}
              </div>
            ) : (
              <div className={styles.emptyWaste} style={{ width: cardWidth, height: cardHeight }} />
            )}
            <span className={styles.srOnly}>Waste</span>
          </div>
        </div>

        <div className={styles.foundationRow}>
          {foundations.map((foundation, foundationIndex) => {
            const topCard = foundation.cards[foundation.cards.length - 1];
            const validFoundationTarget = Boolean(
              activeCard
              && activeSource
              && !(activeSource.type === 'foundation' && activeSource.index === foundationIndex)
              && canMoveToFoundation(activeCard, foundation),
            );
            return (
              <div
                key={foundation.id}
                className={`${styles.pile} ${validFoundationTarget ? styles.validPile : ''} ${isHintTarget('foundation', foundationIndex) ? styles.hintTarget : ''}`}
                data-pile-type="foundation"
                data-pile-index={foundationIndex}
                role="button"
                tabIndex={0}
                aria-label={`Foundation ${foundationIndex + 1}, ${topCard ? `showing ${topCard.rank}` : 'empty'}`}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handleFoundationTap(foundationIndex, true); }
                }}
              >
                {topCard ? (
                  <PlayingCard
                    card={topCard}
                    width={cardWidth}
                    height={cardHeight}
                    selected={selectedSource?.type === 'foundation' && selectedSource.index === foundationIndex}
                    hinted={isCardHinted('foundation', foundationIndex, foundation.cards.length - 1)}
                    onPointerDown={(event) => handleCardPress(event, { type: 'foundation', index: foundationIndex }, [topCard.id])}
                    onClick={() => resolveClick({ type: 'foundation', index: foundationIndex })}
                    style={{ visibility: isDraggedCard(topCard.id) ? 'hidden' : undefined }}
                  />
                ) : (
                  <div
                    className={styles.emptyFoundation}
                    style={{ width: cardWidth, height: cardHeight }}
                    onClick={(event) => { event.stopPropagation(); handleFoundationTap(foundationIndex, true); }}
                  >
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
          const isValidTarget = Boolean(
            activeSource?.type === 'tableau'
            && activeSource.index !== columnIndex
            && canMoveTableauToTableau(
              tableau[activeSource.index],
              column,
              activeSource.cardIndex ?? tableau[activeSource.index].cards.length - 1,
            ),
          );

          return (
            <div
              key={column.id}
              className={`${styles.tableauColumn} ${isValidTarget ? styles.validTarget : ''} ${isHintTarget('tableau', columnIndex) ? styles.hintTarget : ''}`}
              data-pile-type="tableau"
              data-pile-index={columnIndex}
            >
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
                    const draggableIds = card.faceUp
                      ? column.cards.slice(cardIndex).map((c) => c.id)
                      : [card.id];

                    return (
                      <div
                        key={card.id}
                        className={styles.tableauCard}
                        style={{ top: offset, zIndex: cardIndex, visibility: isDraggedCard(card.id) ? 'hidden' : undefined }}
                      >
                        <PlayingCard
                          card={card}
                          width={cardWidth}
                          height={cardHeight}
                          selected={selected}
                          hinted={isCardHinted('tableau', columnIndex, cardIndex)}
                          backPattern={backPattern}
                          onPointerDown={(event) => handleCardPress(
                            event,
                            { type: 'tableau', index: columnIndex, cardIndex },
                            draggableIds,
                          )}
                          onClick={() => resolveClick({ type: 'tableau', index: columnIndex, cardIndex })}
                          onDoubleClick={() => card.faceUp && doubleTapFoundation && moveCardToFoundation(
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

      {drag && draggedCards.length > 0 && (
        <div
          className={styles.dragLayer}
          style={{ left: drag.x - drag.offsetX, top: drag.y - drag.offsetY }}
          aria-hidden="true"
        >
          {draggedCards.map((card, index) => (
            <PlayingCard
              key={card.id}
              card={card}
              width={drag.width}
              height={drag.height}
              animateLayout={false}
              disabled
              style={{ position: 'absolute', left: 0, top: index * tableauOverlapFaceUp }}
            />
          ))}
        </div>
      )}
    </section>
  );
};
