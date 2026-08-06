import { useCallback, useEffect, useRef, useState } from 'react';
import type { MoveDestination, MoveSource } from '@/types';

const DRAG_THRESHOLD_PX = 7;

export interface ActiveDrag {
  source: MoveSource;
  cardIds: string[];
  /** Pointer position (viewport coords) */
  x: number;
  y: number;
  /** Grab offset inside the pressed card */
  offsetX: number;
  offsetY: number;
  /** Size of the pressed card, so the ghost matches */
  width: number;
  height: number;
}

interface PendingPress {
  source: MoveSource;
  cardIds: string[];
  startX: number;
  startY: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
}

interface Options {
  /** Fired when the press ends without crossing the drag threshold. */
  onTap: (source: MoveSource) => void;
  /** Fired when a drag ends over a drop target (element with data-pile attributes). */
  onDrop: (source: MoveSource, destination: MoveDestination) => void;
  /** Fired when a drag ends over nothing droppable. */
  onDragCancel?: () => void;
  enabled?: boolean;
}

/** Press-and-drag with a movement threshold: short presses fall through to
 *  onTap so tap-to-move keeps working, longer moves become a real drag. */
export function useCardDrag({ onTap, onDrop, onDragCancel, enabled = true }: Options) {
  const [drag, setDrag] = useState<ActiveDrag | null>(null);
  const pendingRef = useRef<PendingPress | null>(null);
  const dragRef = useRef<ActiveDrag | null>(null);
  dragRef.current = drag;
  // Real browsers fire pointerup then click for the same gesture; this flag lets
  // the click fallback (below) know the tap/drop was already resolved by pointerup.
  const resolvedByPointerRef = useRef(false);

  const handlersRef = useRef({ onTap, onDrop, onDragCancel });
  handlersRef.current = { onTap, onDrop, onDragCancel };

  const endPress = useCallback(() => {
    pendingRef.current = null;
    setDrag(null);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (event: PointerEvent) => {
      const pending = pendingRef.current;
      if (!pending) return;

      if (!dragRef.current) {
        const dist = Math.hypot(event.clientX - pending.startX, event.clientY - pending.startY);
        if (dist < DRAG_THRESHOLD_PX) return;
        setDrag({
          source: pending.source,
          cardIds: pending.cardIds,
          x: event.clientX,
          y: event.clientY,
          offsetX: pending.offsetX,
          offsetY: pending.offsetY,
          width: pending.width,
          height: pending.height,
        });
        return;
      }

      setDrag((prev) => (prev ? { ...prev, x: event.clientX, y: event.clientY } : prev));
    };

    const handleUp = (event: PointerEvent) => {
      const pending = pendingRef.current;
      if (!pending) return;

      resolvedByPointerRef.current = true;

      const active = dragRef.current;
      if (!active) {
        endPress();
        handlersRef.current.onTap(pending.source);
        return;
      }

      const target = document.elementFromPoint(event.clientX, event.clientY);
      const pile = target?.closest('[data-pile-type]');
      endPress();

      if (pile) {
        const type = pile.getAttribute('data-pile-type') as MoveDestination['type'];
        const index = Number(pile.getAttribute('data-pile-index') ?? '0');
        if (type && !Number.isNaN(index)) {
          handlersRef.current.onDrop(active.source, { type, index });
          return;
        }
      }
      handlersRef.current.onDragCancel?.();
    };

    const handleCancel = () => {
      const wasDragging = Boolean(dragRef.current);
      endPress();
      if (wasDragging) handlersRef.current.onDragCancel?.();
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleCancel);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
    };
  }, [enabled, endPress]);

  /** Call from a card's onPointerDown to begin a potential tap or drag. */
  const startPress = useCallback(
    (event: React.PointerEvent, source: MoveSource, cardIds: string[]) => {
      if (!enabled) {
        return;
      }
      resolvedByPointerRef.current = false;
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      pendingRef.current = {
        source,
        cardIds,
        startX: event.clientX,
        startY: event.clientY,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
        width: rect.width,
        height: rect.height,
      };
    },
    [enabled],
  );

  /** Call from a card's onClick as a fallback for input methods (and test harnesses)
   *  that fire click without a matching pointerup — a no-op if pointerup already resolved it. */
  const resolveClick = useCallback((source: MoveSource) => {
    if (resolvedByPointerRef.current) {
      resolvedByPointerRef.current = false;
      return;
    }
    const pending = pendingRef.current;
    if (!pending || dragRef.current) return;
    endPress();
    handlersRef.current.onTap(source);
  }, [endPress]);

  return { drag, isDragging: drag !== null, startPress, resolveClick, cancelDrag: endPress };
}
