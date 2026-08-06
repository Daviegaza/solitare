import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Coins, Crown, Gem, Lightbulb, Menu, RotateCcw, Undo2 } from 'lucide-react';
import { useFreeCellStore, usePlayerStore, useInventoryStore, useMissionStore, useAchievementStore } from '@/store';
import { useGameTimer } from '@/hooks/useGameTimer';
import { useSound } from '@/hooks/useSound';
import { useHaptics } from '@/hooks/useHaptics';
import { FreeCellBoard } from '@/components/freecell/FreeCellBoard';
import { WinCelebration } from '@/components/game/WinCelebration';
import { BottomNav } from '@/components/common/BottomNav';
import { PauseModal } from '@/components/modals/PauseModal';
import { WinModal } from '@/components/modals/WinModal';
import gameStyles from './GamePage.module.css';
import toolbarStyles from '@/components/game/GameToolbar.module.css';

export const FreeCellPage: React.FC = () => {
  const navigate = useNavigate();
  const store = useFreeCellStore();
  const playerStore = usePlayerStore();
  const { status, score, moves, hintsUsed, moveHistory } = store;
  const timer = useGameTimer(status === 'playing');
  const sound = useSound();
  const haptics = useHaptics();
  const [showPause, setShowPause] = useState(false);
  const [showWin, setShowWin] = useState(false);
  const rewardedRef = useRef(false);
  const profile = usePlayerStore((s) => s.profile);
  const equippedTheme = useInventoryStore((s) => s.getEquippedTheme());

  useEffect(() => {
    if (status === 'idle') store.startNewGame();
    if (status === 'playing') rewardedRef.current = false;
  }, [status]);

  useEffect(() => {
    playerStore.recordDailyActivity();
  }, []);

  useEffect(() => {
    if (status !== 'won' || rewardedRef.current) return;
    rewardedRef.current = true;

    const elapsedSec = Math.floor(timer.elapsed / 1000);
    playerStore.recordWin('freecell', elapsedSec, moves, score);
    playerStore.addXP(100 + (hintsUsed === 0 ? 25 : 0));
    playerStore.addCoins(25);
    useMissionStore.getState().updateProgress('win_games', 1);
    useAchievementStore.getState().incrementProgress('first_win', 1);

    sound.playWin();
    haptics.success();
    setShowWin(true);
  }, [status]);

  const handlePause = useCallback(() => { store.pauseGame(); setShowPause(true); }, [store]);
  const handleResume = useCallback(() => { setShowPause(false); store.resumeGame(); }, [store]);
  const handleRestart = useCallback(() => { setShowPause(false); setShowWin(false); store.startNewGame(); }, [store]);
  const handleQuit = useCallback(() => { setShowPause(false); setShowWin(false); navigate('/lobby'); }, [navigate]);
  const handleReplay = useCallback(() => { setShowWin(false); store.startNewGame(); }, [store]);

  const handleUndo = () => { sound.playUndo(); haptics.medium(); store.undoMove(); };
  const handleHint = () => { sound.playHint(); haptics.light(); store.requestHint(); };
  const canUndo = moveHistory.length > 0 && status === 'playing';

  const tableStyle = equippedTheme
    ? ({ '--table-felt': equippedTheme.preview.felt } as React.CSSProperties)
    : undefined;

  return (
    <div className={gameStyles.gamePage} style={tableStyle}>
      <div className={gameStyles.tableGlow} aria-hidden="true" />

      <header className={toolbarStyles.gameHeader}>
        <div className={toolbarStyles.identityRow}>
          <button className={toolbarStyles.miniProfile} onClick={handleQuit} aria-label="Save game and return to lobby">
            <span><Crown size={19} /></span>
            <span className={toolbarStyles.profileCopy}><strong>{profile.name}</strong><small>Lv. {profile.level}</small></span>
          </button>
          <div className={toolbarStyles.miniCurrencies}>
            <span><Coins size={15} /> {profile.coins.toLocaleString()}</span>
            <span><Gem size={15} /> {profile.gems.toLocaleString()}</span>
            <button onClick={handlePause} aria-label="Open game menu"><Menu size={21} /></button>
          </div>
        </div>
        <div className={toolbarStyles.gameTitle}>
          <span aria-hidden="true" />
          <div><Crown size={22} /><h1>FreeCell</h1></div>
          <span aria-hidden="true" />
        </div>
        <div className={toolbarStyles.statsBar} aria-label="Current game statistics">
          <div><span className={toolbarStyles.moveIcon}>★</span><span><small>Score</small><strong>{score.toLocaleString()}</strong></span></div>
          <div><span className={toolbarStyles.moveIcon}>⏱</span><span><small>Time</small><strong>{timer.formatted}</strong></span></div>
          <div><span className={toolbarStyles.moveIcon}>↔</span><span><small>Moves</small><strong>{moves}</strong></span></div>
        </div>
      </header>

      <p className={gameStyles.moveGuide}>Tap a card, then tap its destination <span>·</span> All cards start face up</p>

      <FreeCellBoard />

      <div className={toolbarStyles.controlDock} aria-label="Game controls">
        <button onClick={handleUndo} disabled={!canUndo}>
          <span><Undo2 size={28} /></span><strong>Undo</strong><small>{canUndo ? 'Last move' : 'No moves yet'}</small>
        </button>
        <motion.button className={toolbarStyles.primaryControl} onClick={handleHint} disabled={status !== 'playing'} initial={{ scale: .94 }} animate={{ scale: 1 }}>
          <span><Lightbulb size={29} /></span><strong>Hint</strong><small>Find a move</small>
        </motion.button>
        <button onClick={handleRestart}>
          <span><RotateCcw size={28} /></span><strong>New deal</strong><small>Start fresh</small>
        </button>
      </div>

      <BottomNav />

      {showWin && <WinCelebration />}

      <AnimatePresence>
        {showPause && (
          <PauseModal
            onResume={handleResume}
            onRestart={handleRestart}
            onQuit={handleQuit}
            onHowToPlay={() => navigate('/how-to-play')}
          />
        )}
        {showWin && (
          <WinModal
            score={score}
            time={timer.formatted}
            moves={moves}
            bestScore={null}
            bestTime={null}
            xpEarned={100 + (hintsUsed === 0 ? 25 : 0)}
            coinsEarned={25}
            isNewBestScore={false}
            isNewBestTime={false}
            onReplay={handleReplay}
            onNewDeal={handleReplay}
            onQuit={handleQuit}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
