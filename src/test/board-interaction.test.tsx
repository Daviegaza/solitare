import React from 'react';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SolitaireBoard } from '@/components/game/SolitaireBoard';
import { useGameStore } from '@/store';

const originalWidth = window.innerWidth;
const originalHeight = window.innerHeight;

afterEach(() => {
  cleanup();
  useGameStore.getState().clearSelection();
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: originalWidth });
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: originalHeight });
});

describe('SolitaireBoard tap interactions', () => {
  it('keeps a tableau card selected after the pointer click completes', () => {
    useGameStore.getState().startNewGame('classic-draw-one', 'draw-one', 'easy', 'tap-regression');
    const { getAllByRole } = render(<SolitaireBoard />);
    const movableCards = getAllByRole('button').filter((element) => / of (hearts|diamonds|clubs|spades)/i.test(element.getAttribute('aria-label') ?? ''));

    expect(movableCards.length).toBeGreaterThan(0);
    fireEvent.pointerDown(movableCards[0]);
    fireEvent.click(movableCards[0]);

    expect(useGameStore.getState().selectedSource).not.toBeNull();
  });

  it('fits all seven tableau cards inside a 320px phone viewport', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 320 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 568 });
    useGameStore.getState().startNewGame('classic-draw-one', 'draw-one', 'easy', 'phone-fit');

    const { getAllByRole } = render(<SolitaireBoard />);
    const firstCard = getAllByRole('button').find((element) => / of (hearts|diamonds|clubs|spades)/i.test(element.getAttribute('aria-label') ?? ''));
    const cardWidth = Number.parseFloat((firstCard as HTMLElement).style.width);

    expect(cardWidth * 7 + 6 + 10).toBeLessThanOrEqual(320);
  });
});
