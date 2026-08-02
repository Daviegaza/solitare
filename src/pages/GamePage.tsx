import React, { useEffect, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store';
import { usePlayerStore } from '@/store';
import { useSettingsStore } from '@/store';
import { useGameTimer } from '@/hooks/useGameTimer';
import { useKeyboardControls } from '@/hooks/useKeyboardControls';
import { SolitaireBoard } from '@/components/game/SolitaireBoard';
import { GameToolbar } from '@/components/game/GameToolbar';
import { PauseModal } from '@/components/modals/PauseModal';
import { WinModal } from '@/components/modals/WinModal';
import styles from './GamePage.module.css';

export const GamePage: React.FC = () => {
  const navigate = useNavigate();
  const store = useGameStore();
  const playerStore = usePlayerStore();
  const { gameMode, drawMode, status, score, moves, hintsUsed, undosUsed } = store;

  const isRunning = status === 'playing';
  const timer = useGameTimer(isRunning);

  const [showPause, setShowPause] = useState(false);
  const [showWin, setShowWin] = useState(false);

  useKeyboardControls(store);

  // Start a new game if none is active
  useEffect(() => {
    if (status === 'idle') {
      store.startNewGame('classic-draw-one', 'draw-one');
    }
  }, [status, store]);

  // Track win state
  useEffect(() => {
    if (status === 'won') {
      const elapsedSec = Math.floor(timer.elapsed / 1000);
      const formattedTime = timer.formatted;

      // Record win
      playerStore.recordWin(
        gameMode,
        elapsedSec,
        moves,
        score,
      );

      // Calculate rewards
      const xpEarned = 100 + (hintsUsed === 0 ? 25 : 0) + (undosUsed === 0 ? 25 : 0);
      const coinsEarned = 25 + (drawMode === 'draw-three' ? 10 : 0);

      playerStore.addXP(xpEarned);
      playerStore.addCoins(coinsEarned);

      setShowWin(true);
    }
  }, [status]);

  const handlePause = useCallback(() => {
    store.pauseGame();
    setShowPause(true);
  }, [store]);

  const handleResume = useCallback(() => {
    setShowPause(false);
    store.resumeGame();
  }, [store]);

  const handleRestart = useCallback(() => {
    setShowPause(false);
    store.startNewGame(gameMode, drawMode);
  }, [store, gameMode, drawMode]);

  const handleQuit = useCallback(() => {
    setShowPause(false);
    setShowWin(false);
    store.saveCurrentGame();
    navigate('/lobby');
  }, [store, navigate]);

  const handleReplay = useCallback(() => {
    setShowWin(false);
    store.startNewGame(gameMode, drawMode);
  }, [store, gameMode, drawMode]);

  const handleNewDeal = useCallback(() => {
    setShowWin(false);
    store.startNewGame(gameMode, drawMode);
  }, [store, gameMode, drawMode]);

  const handleHowToPlay = useCallback(() => {
    navigate('/how-to-play');
  }, [navigate]);

  return (
    <div className={styles.gamePage}>
      <GameToolbar
        time={timer.formatted}
        onPause={handlePause}
        onNewGame={handleRestart}
      />

      <SolitaireBoard />

      {/* Auto-complete runner */}
      {store.isAutoCompleting && (
        <div className={styles.autoCompleteOverlay}>
          <span className={styles.autoCompleteText}>Auto-completing...</span>
        </div>
      )}

      <AnimatePresence>
        {showPause && (
          <PauseModal
            onResume={handleResume}
            onRestart={handleRestart}
            onQuit={handleQuit}
            onHowToPlay={handleHowToPlay}
          />
        )}

        {showWin && (
          <WinModal
            score={score}
            time={timer.formatted}
            moves={moves}
            bestScore={playerStore.stats.lowestMoves}
            bestTime={playerStore.stats.bestTime !== null
              ? `${Math.floor(playerStore.stats.bestTime / 60)}:${String(playerStore.stats.bestTime % 60).padStart(2, '0')}`
              : null}
            xpEarned={100 + (hintsUsed === 0 ? 25 : 0) + (undosUsed === 0 ? 25 : 0)}
            coinsEarned={25 + (drawMode === 'draw-three' ? 10 : 0)}
            isNewBestScore={playerStore.stats.lowestMoves === moves}
            isNewBestTime={playerStore.stats.bestTime === Math.floor(timer.elapsed / 1000)}
            onReplay={handleReplay}
            onNewDeal={handleNewDeal}
            onQuit={handleQuit}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
