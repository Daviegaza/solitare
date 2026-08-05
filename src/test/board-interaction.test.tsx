import React from 'react';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SolitaireBoard } from '@/components/game/SolitaireBoard';
import { useGameStore } from '@/store';

afterEach(() => {
  cleanup();
  useGameStore.getState().clearSelection();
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
});
