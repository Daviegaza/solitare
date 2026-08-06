import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Clock, Calendar, Coffee, Map, ShieldCheck, DollarSign, LayoutGrid } from 'lucide-react';
import { useGameStore } from '@/store';
import { SCORING } from '@/constants/game';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './ModesPage.module.css';

interface ModeInfo {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  icon: React.ReactNode;
  drawMode: 'draw-one' | 'draw-three';
  action: () => void;
}

export const ModesPage: React.FC = () => {
  const navigate = useNavigate();
  const startGame = useGameStore((s) => s.startNewGame);

  const modes: ModeInfo[] = [
    {
      id: 'draw-one',
      title: 'Classic Draw One',
      description: 'Standard Klondike Solitaire. Draw one card at a time.',
      difficulty: 'Easy',
      icon: <Play size={22} />,
      drawMode: 'draw-one',
      action: () => {
        startGame('classic-draw-one', 'draw-one');
        navigate('/game');
      },
    },
    {
      id: 'draw-three',
      title: 'Classic Draw Three',
      description: 'Harder mode. Draw three cards at a time.',
      difficulty: 'Hard',
      icon: <Play size={22} />,
      drawMode: 'draw-three',
      action: () => {
        startGame('classic-draw-three', 'draw-three');
        navigate('/game');
      },
    },
    {
      id: 'daily',
      title: 'Daily Challenge',
      description: 'A new seeded puzzle every day. Same deal for everyone.',
      difficulty: 'Varies',
      icon: <Calendar size={22} />,
      drawMode: 'draw-one',
      action: () => navigate('/daily-challenge'),
    },
    {
      id: 'time-trial',
      title: 'Time Trial',
      description: 'Race against the clock. Speed bonuses for fast wins.',
      difficulty: 'Medium',
      icon: <Clock size={22} />,
      drawMode: 'draw-one',
      action: () => {
        startGame('time-trial', 'draw-one');
        navigate('/game');
      },
    },
    {
      id: 'relax',
      title: 'Relax Mode',
      description: 'No clock, no pressure. A calm table for a slow game.',
      difficulty: 'Easy',
      icon: <Coffee size={22} />,
      drawMode: 'draw-one',
      action: () => {
        startGame('relax', 'draw-one');
        navigate('/game');
      },
    },
    {
      id: 'vegas',
      title: 'Vegas Solitaire',
      description: `${SCORING.VEGAS_ENTRY_FEE} coins to play. Earn ${SCORING.VEGAS_CARD_REWARD} per card banked to the foundations.`,
      difficulty: 'Hard',
      icon: <DollarSign size={22} />,
      drawMode: 'draw-three',
      action: () => {
        startGame('vegas', 'draw-three');
        navigate('/game');
      },
    },
    {
      id: 'journey',
      title: 'Journey Mode',
      description: 'Travel through themed regions. 70+ levels to conquer.',
      difficulty: 'Progressive',
      icon: <Map size={22} />,
      drawMode: 'draw-one',
      action: () => navigate('/journey'),
    },
    {
      id: 'freecell',
      title: 'FreeCell',
      description: 'All 52 cards dealt face up. Use 4 free cells to work them free.',
      difficulty: 'Strategic',
      icon: <LayoutGrid size={22} />,
      drawMode: 'draw-one',
      action: () => navigate('/freecell'),
    },
    {
      id: 'winning-deal',
      title: 'Winning Deal',
      description: 'Solver-verified: every deal here is provably winnable.',
      difficulty: 'Guaranteed',
      icon: <ShieldCheck size={22} />,
      drawMode: 'draw-one',
      action: () => {
        startGame('winning-deal', 'draw-one');
        navigate('/game');
      },
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <h1 className={styles.title}>Game Modes</h1>
        <p className={styles.subtitle}>Choose how you want to play</p>

        <div className={styles.grid}>
          {modes.map((mode, i) => (
            <motion.button
              key={mode.id}
              className={styles.card}
              onClick={mode.action}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <div className={styles.cardIcon}>
                {mode.icon}
              </div>
              <div className={styles.cardContent}>
                <span className={styles.cardTitle}>{mode.title}</span>
                <span className={styles.cardDesc}>{mode.description}</span>
                <span className={styles.cardDiff}>{mode.difficulty}</span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};
