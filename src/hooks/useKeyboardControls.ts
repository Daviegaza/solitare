import { useEffect } from 'react';
import type { GameStore } from '@/store/gameStore';

export function useKeyboardControls(gameStore: GameStore) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStore.status !== 'playing') return;

      switch (e.key.toLowerCase()) {
        case 'h':
          e.preventDefault();
          gameStore.requestHint();
          break;
        case 'u':
          e.preventDefault();
          gameStore.undoMove();
          break;
        case 'n':
          e.preventDefault();
          if (e.ctrlKey || e.metaKey) {
            gameStore.resetGame();
          }
          break;
        case 'a':
          e.preventDefault();
          if (e.ctrlKey || e.metaKey) {
            gameStore.startAutoComplete();
          }
          break;
        case 'escape':
          e.preventDefault();
          gameStore.pauseGame();
          break;
        case 'p':
          e.preventDefault();
          gameStore.pauseGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStore]);
}
