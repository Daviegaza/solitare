import React from 'react';
import { motion } from 'framer-motion';
import {
  Clock3,
  Coins,
  Crown,
  Gem,
  Lightbulb,
  Menu,
  RotateCcw,
  Sparkles,
  Star,
  Undo2,
} from 'lucide-react';
import { useGameStore, usePlayerStore, useSettingsStore } from '@/store';
import { useSound } from '@/hooks/useSound';
import { useHaptics } from '@/hooks/useHaptics';
import { canAutoComplete } from '@/engine';
import styles from './GameToolbar.module.css';

interface HeaderProps {
  time: string;
  timeUrgent?: boolean;
  onPause: () => void;
  onQuit: () => void;
}

interface ControlsProps {
  onNewGame: () => void;
}

const MODE_NAMES: Record<string, string> = {
  'classic-draw-one': 'Classic Solitaire',
  'classic-draw-three': 'Draw Three',
  'daily-challenge': 'Daily Challenge',
  'time-trial': 'Time Trial',
  relax: 'Relaxed Solitaire',
  vegas: 'Vegas Solitaire',
  journey: 'Royal Journey',
  'winning-deal': 'Winning Deal',
};

export const GameHeader: React.FC<HeaderProps> = ({ time, timeUrgent = false, onPause, onQuit }) => {
  const { score, moves, gameMode } = useGameStore();
  const profile = usePlayerStore((state) => state.profile);
  const leftHanded = useSettingsStore((s) => s.settings.game.leftHanded);

  return (
    <header className={styles.gameHeader}>
      <div className={`${styles.identityRow} ${leftHanded ? styles.leftHanded : ''}`}>
        <button className={styles.miniProfile} onClick={onQuit} aria-label="Save game and return to lobby">
          <span><Crown size={19} /></span>
          <span className={styles.profileCopy}><strong>{profile.name}</strong><small>Lv. {profile.level}</small></span>
        </button>
        <div className={styles.miniCurrencies}>
          <span><Coins size={15} /> {profile.coins.toLocaleString()}</span>
          <span><Gem size={15} /> {profile.gems.toLocaleString()}</span>
          <button onClick={onPause} aria-label="Open game menu"><Menu size={21} /></button>
        </div>
      </div>

      <div className={styles.gameTitle}>
        <span aria-hidden="true" />
        <div><Crown size={22} /><h1>{MODE_NAMES[gameMode] ?? 'Solitaire Royale'}</h1></div>
        <span aria-hidden="true" />
      </div>

      <div className={styles.statsBar} aria-label="Current game statistics">
        <div><Star size={24} /><span><small>Score</small><strong>{score.toLocaleString()}</strong></span></div>
        <div className={timeUrgent ? styles.timeUrgent : undefined}><Clock3 size={24} /><span><small>Time</small><strong>{time}</strong></span></div>
        <div><span className={styles.moveIcon}>↔</span><span><small>Moves</small><strong>{moves}</strong></span></div>
      </div>
    </header>
  );
};

export const GameControls: React.FC<ControlsProps> = ({ onNewGame }) => {
  const {
    tableau,
    foundations,
    stock,
    waste,
    status,
    undoMove,
    requestHint,
    startAutoComplete,
    moveHistory,
  } = useGameStore();
  const sound = useSound();
  const haptics = useHaptics();
  const leftHanded = useSettingsStore((s) => s.settings.game.leftHanded);

  const canUndo = moveHistory.length > 0 && status === 'playing';
  const canHint = status === 'playing';
  const showAutoComplete = canAutoComplete(tableau, foundations, waste, stock) && status === 'playing';

  const handleUndo = () => {
    sound.playUndo();
    haptics.medium();
    undoMove();
  };

  const handleHint = () => {
    sound.playHint();
    haptics.light();
    requestHint();
  };

  const handleAutoComplete = () => {
    sound.playButtonTap();
    haptics.success();
    startAutoComplete();
  };

  return (
    <div className={styles.controlDock} aria-label="Game controls" style={leftHanded ? { flexDirection: 'row-reverse' } : undefined}>
      <button onClick={handleUndo} disabled={!canUndo}>
        <span><Undo2 size={28} /></span><strong>Undo</strong><small>{canUndo ? 'Last move' : 'No moves yet'}</small>
      </button>
      {showAutoComplete ? (
        <motion.button className={styles.primaryControl} onClick={handleAutoComplete} initial={{ scale: .94 }} animate={{ scale: 1 }}>
          <span><Sparkles size={29} /></span><strong>Finish</strong><small>Auto-complete</small>
        </motion.button>
      ) : (
        <button className={styles.primaryControl} onClick={handleHint} disabled={!canHint}>
          <span><Lightbulb size={29} /></span><strong>Hint</strong><small>Find a move</small>
        </button>
      )}
      <button onClick={onNewGame}>
        <span><RotateCcw size={28} /></span><strong>New deal</strong><small>Start fresh</small>
      </button>
    </div>
  );
};
