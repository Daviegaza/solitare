import { useRef, useCallback, useState } from 'react';
import type { MoveSource, PileType } from '@/types';

interface DragState {
  isDragging: boolean;
  source: MoveSource | null;
  cards: string[];
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  offsetX: number;
  offsetY: number;
}

interface UseCardDragOptions {
  onMoveStart?: (source: MoveSource) => void;
  onMoveEnd?: (source: MoveSource, targetPile: PileType, targetIndex: number) => void;
  enabled?: boolean;
}

export function useCardDrag(options: UseCardDragOptions = {}) {
  const { onMoveStart, onMoveEnd, enabled = true } = options;
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    source: null,
    cards: [],
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    offsetX: 0,
    offsetY: 0,
  });
  const dragRef = useRef<DragState>(dragState);
  dragRef.current = dragState;

  const handlePointerDown = useCallback(
    (e: React.PointerEvent, source: MoveSource, cardIds: string[]) => {
      if (!enabled) return;
      e.preventDefault();
      e.stopPropagation();

      const rect = (e.target as HTMLElement).getBoundingClientRect();
      const newState: DragState = {
        isDragging: true,
        source,
        cards: cardIds,
        startX: e.clientX,
        startY: e.clientY,
        currentX: e.clientX,
        currentY: e.clientY,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
      };
      setDragState(newState);

      onMoveStart?.(source);

      // Set pointer capture on the target element
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    },
    [enabled, onMoveStart]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragRef.current.isDragging) return;
      setDragState((prev) => ({
        ...prev,
        currentX: e.clientX,
        currentY: e.clientY,
      }));
    },
    []
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!dragRef.current.isDragging) return;

      const state = dragRef.current;

      // Determine drop target by element at pointer position
      const targetEl = document.elementFromPoint(state.currentX, state.currentY);
      if (targetEl) {
        const pile = targetEl.closest('[data-pile]');
        if (pile) {
          const pileType = pile.getAttribute('data-pile-type') as PileType;
          const pileIndex = parseInt(pile.getAttribute('data-pile-index') || '0', 10);
          if (pileType && !isNaN(pileIndex) && state.source) {
            onMoveEnd?.(state.source, pileType, pileIndex);
          }
        }
      }

      setDragState({
        isDragging: false,
        source: null,
        cards: [],
        startX: 0,
        startY: 0,
        currentX: 0,
        currentY: 0,
        offsetX: 0,
        offsetY: 0,
      });
    },
    [onMoveEnd]
  );

  const cancelDrag = useCallback(() => {
    setDragState({
      isDragging: false,
      source: null,
      cards: [],
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
      offsetX: 0,
      offsetY: 0,
    });
  }, []);

  return {
    dragState,
    isDragging: dragState.isDragging,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    cancelDrag,
  };
}
