import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useGameStore, usePlayerStore, useJourneyStore, useInventoryStore } from '@/store';
import { useGameTimer } from '@/hooks/useGameTimer';
import { useKeyboardControls } from '@/hooks/useKeyboardControls';
import { useSound } from '@/hooks/useSound';
import { useHaptics } from '@/hooks/useHaptics';
import { calculateXP } from '@/engine/scoring/calculator';
import { applyWinProgress } from '@/engine/progress/applyWinProgress';
import { evaluateChallengeObjective } from '@/engine/progress/evaluateChallenge';
import { generateDailyChallenge, getTodayStr } from '@/services/dailyChallenge';
import { SolitaireBoard } from '@/components/game/SolitaireBoard';
import { GameControls, GameHeader } from '@/components/game/GameToolbar';
import { WinCelebration } from '@/components/game/WinCelebration';
import { BottomNav } from '@/components/common/BottomNav';
import { PauseModal } from '@/components/modals/PauseModal';
import { WinModal } from '@/components/modals/WinModal';
import { LoseModal } from '@/components/modals/LoseModal';
import styles from './GamePage.module.css';

const AUTO_COMPLETE_STEP_MS = 140;

interface WinRewards {
  xp: number;
  coins: number;
  newBestScore: boolean;
  newBestTime: boolean;
}

export const GamePage: React.FC = () => {
  const navigate = useNavigate();
  const store = useGameStore();
  const playerStore = usePlayerStore();
  const { gameMode, drawMode, status, score, moves, hintsUsed, undosUsed, isAutoCompleting, timeRemainingSec, lossReason, vegasFeePaid, vegasEarnings } = store;
  const timer = useGameTimer(status === 'playing');
  const sound = useSound();
  const haptics = useHaptics();
  const [showPause, setShowPause] = useState(false);
  const [winRewards, setWinRewards] = useState<WinRewards | null>(null);
  const rewardedRef = useRef(false);
  const lostHandledRef = useRef(false);

  useKeyboardControls(store);

  useEffect(() => {
    if (status === 'idle') store.startNewGame('classic-draw-one', 'draw-one');
    if (status === 'playing') {
      rewardedRef.current = false;
      lostHandledRef.current = false;
    }
  }, [status]);

  useEffect(() => {
    playerStore.recordDailyActivity();
  }, []);

  // Time Trial countdown.
  useEffect(() => {
    if (gameMode !== 'time-trial' || status !== 'playing') return;
    const interval = window.setInterval(() => useGameStore.getState().tickTimer(), 1000);
    return () => window.clearInterval(interval);
  }, [gameMode, status]);

  useEffect(() => {
    if (status !== 'lost' || lostHandledRef.current) return;
    lostHandledRef.current = true;
    const elapsedSec = Math.floor(timer.elapsed / 1000);
    playerStore.recordGame(false, gameMode, elapsedSec, moves, score);
    sound.playInvalidMove();
    haptics.error();
  }, [status]);

  // Drive auto-complete: play one move per tick so cards visibly fly home.
  useEffect(() => {
    if (!isAutoCompleting) return;
    const interval = window.setInterval(() => {
      const hasMore = useGameStore.getState().processAutoCompleteStep();
      sound.playFoundationPlace();
      if (!hasMore) window.clearInterval(interval);
    }, AUTO_COMPLETE_STEP_MS);
    return () => window.clearInterval(interval);
  }, [isAutoCompleting]);

  useEffect(() => {
    if (status !== 'won' || rewardedRef.current) return;
    rewardedRef.current = true;

    const state = useGameStore.getState();
    const elapsedSec = Math.floor(timer.elapsed / 1000);
    const isDaily = gameMode === 'daily-challenge';

    const records = playerStore.recordWin(gameMode, elapsedSec, moves, state.score);
    const streak = usePlayerStore.getState().stats.currentStreak;
    const xp = calculateXP(elapsedSec, hintsUsed, undosUsed, drawMode, isDaily, streak);
    const coins = 25 + (drawMode === 'draw-three' ? 10 : 0) + (isDaily ? 15 : 0);

    applyWinProgress({
      gameMode,
      drawMode,
      elapsedSec,
      hintsUsed,
      undosUsed,
      dailyStreak: usePlayerStore.getState().stats.dailyStreak,
    });

    const levelBefore = usePlayerStore.getState().profile.level;
    playerStore.addXP(xp);
    playerStore.addCoins(coins);

    if (gameMode === 'daily-challenge') {
      const challenge = generateDailyChallenge(getTodayStr());
      const objectiveMet = evaluateChallengeObjective(challenge.objective, {
        moves, hintsUsed, undosUsed, elapsedSec, score: state.score, drawMode,
      });
      if (objectiveMet) {
        playerStore.addCoins(challenge.reward.coins);
        if (challenge.reward.gems > 0) playerStore.addGems(challenge.reward.gems);
        playerStore.addXP(challenge.reward.xp);
      }
    }

    if (gameMode === 'journey' && state.activeJourneyLevelId) {
      const journey = useJourneyStore.getState();
      const level = journey.regions.flatMap((r) => r.levels).find((l) => l.id === state.activeJourneyLevelId);
      const wasAlreadyCompleted = level?.completed ?? false;
      const stars = 1 + (hintsUsed === 0 ? 1 : 0) + (undosUsed === 0 ? 1 : 0);
      journey.completeLevel(state.activeJourneyLevelId, stars, state.score, elapsedSec);
      if (level && !wasAlreadyCompleted) {
        playerStore.addXP(level.reward.xp);
        playerStore.addCoins(level.reward.coins);
        if (level.reward.gems > 0) playerStore.addGems(level.reward.gems);
      }
    }

    const leveledUp = usePlayerStore.getState().profile.level > levelBefore;

    sound.playWin();
    haptics.success();
    if (leveledUp) window.setTimeout(() => sound.playLevelUp(), 900);

    setWinRewards({
      xp,
      coins,
      newBestScore: records.newBestScore,
      newBestTime: records.newBestTime,
    });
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
    setWinRewards(null);
    store.startNewGame(gameMode, drawMode);
  }, [store, gameMode, drawMode]);

  const handleQuit = useCallback(() => {
    setShowPause(false);
    setWinRewards(null);
    if (status === 'playing' || status === 'paused') store.saveCurrentGame();
    navigate('/lobby');
  }, [store, status, navigate]);

  const handleReplay = useCallback(() => {
    setWinRewards(null);
    store.startNewGame(gameMode, drawMode);
  }, [store, gameMode, drawMode]);

  const bestTime = playerStore.stats.bestTime;
  const equippedTheme = useInventoryStore((s) => s.getEquippedTheme());
  const tableStyle = equippedTheme
    ? ({ '--table-felt': equippedTheme.preview.felt } as React.CSSProperties)
    : undefined;

  const isTimeTrial = gameMode === 'time-trial';
  const countdown = timeRemainingSec !== null
    ? `${Math.floor(timeRemainingSec / 60)}:${String(timeRemainingSec % 60).padStart(2, '0')}`
    : timer.formatted;
  const vegasNet = vegasEarnings - vegasFeePaid;

  return (
    <div className={styles.gamePage} style={tableStyle}>
      <div className={styles.tableGlow} aria-hidden="true" />
      <GameHeader
        time={isTimeTrial ? countdown : timer.formatted}
        timeUrgent={isTimeTrial && (timeRemainingSec ?? 0) <= 30}
        onPause={handlePause}
        onQuit={handleQuit}
      />
      {gameMode === 'vegas' ? (
        <p className={styles.moveGuide}>
          Buy-in <span>−{vegasFeePaid}</span> · Earned <span>+{vegasEarnings}</span> · Net <span>{vegasNet >= 0 ? '+' : ''}{vegasNet}</span>
        </p>
      ) : (
        <p className={styles.moveGuide}>Tap or drag a card to move it <span>·</span> Double-tap to send it home</p>
      )}
      <SolitaireBoard />
      <GameControls onNewGame={handleRestart} />
      <BottomNav />

      {isAutoCompleting && (
        <div className={styles.autoCompleteBanner} role="status">
          <span className={styles.autoCompleteText}>Finishing the deal…</span>
        </div>
      )}

      {winRewards && <WinCelebration />}

      <AnimatePresence>
        {showPause && (
          <PauseModal
            onResume={handleResume}
            onRestart={handleRestart}
            onQuit={handleQuit}
            onHowToPlay={() => navigate('/how-to-play')}
          />
        )}
        {winRewards && (
          <WinModal
            score={score}
            time={timer.formatted}
            moves={moves}
            bestScore={playerStore.stats.bestScore}
            bestTime={bestTime !== null
              ? `${Math.floor(bestTime / 60)}:${String(bestTime % 60).padStart(2, '0')}`
              : null}
            xpEarned={winRewards.xp}
            coinsEarned={winRewards.coins}
            isNewBestScore={winRewards.newBestScore}
            isNewBestTime={winRewards.newBestTime}
            onReplay={handleReplay}
            onNewDeal={handleReplay}
            onQuit={handleQuit}
          />
        )}
        {status === 'lost' && lossReason && (
          <LoseModal
            reason={lossReason}
            moves={moves}
            onRetry={handleReplay}
            onQuit={handleQuit}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
