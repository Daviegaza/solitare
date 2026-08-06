import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  ChevronRight,
  Coins,
  Crown,
  Flame,
  Gem,
  Gift,
  Plus,
  Settings,
  Sparkles,
  Timer,
  Trophy,
} from 'lucide-react';
import { useGameStore, usePlayerStore } from '@/store';
import { useRewardStore } from '@/store/rewardStore';
import { hasSavedGame } from '@/engine/persistence/storage';
import type { DrawMode, GameMode } from '@/types';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './LobbyPage.module.css';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MILESTONES = [5, 10, 15, 20];

type ModeCard = {
  id: string;
  title: string;
  subtitle: string;
  tone: 'blue' | 'plum' | 'crimson' | 'amber';
  badge?: string;
  action: () => void;
};

export const LobbyPage: React.FC = () => {
  const navigate = useNavigate();
  const profile = usePlayerStore((state) => state.profile);
  const stats = usePlayerStore((state) => state.stats);
  const rewardStore = useRewardStore();
  const loadSavedGame = useGameStore((state) => state.loadSavedGame);
  const startNewGame = useGameStore((state) => state.startNewGame);
  const savedGameAvailable = hasSavedGame();
  const rewardAvailable = rewardStore.canClaim();

  const launchGame = (mode: GameMode, drawMode: DrawMode) => {
    startNewGame(mode, drawMode);
    navigate('/game');
  };

  const handleContinue = () => {
    if (loadSavedGame()) navigate('/game');
  };

  const xpGoal = Math.floor(100 * profile.level * (1 + (profile.level - 1) * 0.15));
  const xpPercent = profile.level >= 50 ? 100 : Math.min(100, (profile.xp / xpGoal) * 100);
  const dailyStreak = Math.max(stats.dailyStreak, 1);
  const winsTowardChest = Math.min(stats.gamesWon, 20);
  const challengeProgress = (winsTowardChest / 20) * 100;

  const modes: ModeCard[] = [
    {
      id: 'draw-one',
      title: 'Draw 1',
      subtitle: 'Classic & relaxed',
      tone: 'blue',
      action: () => launchGame('classic-draw-one', 'draw-one'),
    },
    {
      id: 'draw-three',
      title: 'Draw 3',
      subtitle: 'A sharper challenge',
      tone: 'plum',
      badge: 'PRO',
      action: () => launchGame('classic-draw-three', 'draw-three'),
    },
    {
      id: 'time-trial',
      title: 'Time Trial',
      subtitle: 'Play against the clock',
      tone: 'crimson',
      action: () => launchGame('time-trial', 'draw-one'),
    },
    {
      id: 'daily',
      title: 'Daily',
      subtitle: 'A fresh deal every day',
      tone: 'amber',
      badge: 'TODAY',
      action: () => navigate('/daily-challenge'),
    },
  ];

  return (
    <div className={styles.lobby}>
      <div className={styles.ambientGlow} aria-hidden="true" />
      <main className={styles.scrollArea}>
        <header className={styles.header}>
          <button className={styles.playerInfo} onClick={() => navigate('/profile')} aria-label="Open player profile">
            <span className={styles.avatar}><Crown size={27} strokeWidth={1.8} /></span>
            <span className={styles.playerText}>
              <strong className={styles.playerName}>{profile.name}</strong>
              <span className={styles.levelRow}>
                <span>Lv. {profile.level}</span>
                <span className={styles.xpBar} aria-label={`${Math.round(xpPercent)}% to next level`}>
                  <span className={styles.xpFill} style={{ width: `${xpPercent}%` }} />
                </span>
              </span>
            </span>
          </button>

          <div className={styles.headerActions}>
            <div className={styles.currencyPill} aria-label={`${profile.coins} coins`}>
              <span className={`${styles.currencyIcon} ${styles.coinIcon}`}><Coins size={17} /></span>
              <strong>{profile.coins.toLocaleString()}</strong>
              <button aria-label="Get more coins" onClick={() => navigate('/rewards')}><Plus size={16} /></button>
            </div>
            <div className={styles.currencyPill} aria-label={`${profile.gems} gems`}>
              <span className={`${styles.currencyIcon} ${styles.gemIcon}`}><Gem size={17} /></span>
              <strong>{profile.gems.toLocaleString()}</strong>
              <button aria-label="Get more gems" onClick={() => navigate('/rewards')}><Plus size={16} /></button>
            </div>
            <button className={styles.iconButton} onClick={() => navigate('/settings')} aria-label="Open settings">
              <Settings size={25} />
            </button>
          </div>
        </header>

        <section className={styles.brand} aria-labelledby="lobby-title">
          <div className={styles.crownRule} aria-hidden="true">
            <span />
            <Crown size={30} />
            <span />
          </div>
          <p>THE ROYAL CARD ROOM</p>
          <h1 id="lobby-title">SOLITAIRE</h1>
          <div className={styles.brandSubtitle}><span /> Classic card game <span /></div>
        </section>

        <motion.section
          className={styles.featureCard}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className={styles.featureVisual} aria-hidden="true">
            <div className={`${styles.showCard} ${styles.backCard}`}><span>♠</span></div>
            <div className={`${styles.showCard} ${styles.kingCard}`}>
              <span className={styles.cornerRank}>K<small>♠</small></span>
              <Crown size={40} />
              <span className={styles.royalMonogram}>R</span>
            </div>
          </div>
          <div className={styles.featureCopy}>
            <span className={styles.eyebrow}><Sparkles size={14} /> Featured table</span>
            <h2>Classic Solitaire</h2>
            <p>Draw one card at a time. Clear the table at your own pace.</p>
            <div className={styles.featureActions}>
              <button className={styles.playNow} onClick={() => launchGame('classic-draw-one', 'draw-one')}>
                <span>Play now</span><Crown size={22} />
              </button>
              {savedGameAvailable && (
                <button className={styles.continueButton} onClick={handleContinue}>Continue deal</button>
              )}
            </div>
          </div>
        </motion.section>

        <section className={styles.modeSection} aria-labelledby="choose-table">
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.eyebrow}>Choose your table</span>
              <h2 id="choose-table">Play your way</h2>
            </div>
            <button onClick={() => navigate('/modes')}>All modes <ChevronRight size={16} /></button>
          </div>

          <div className={styles.modeGrid}>
            {modes.map((mode, index) => (
              <motion.button
                key={mode.id}
                className={`${styles.modeCard} ${styles[mode.tone]}`}
                onClick={mode.action}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.07 * index }}
              >
                {mode.badge && <span className={styles.modeBadge}>{mode.badge}</span>}
                <span className={styles.miniDeck} aria-hidden="true">
                  <i /><i /><i className={styles.faceMini}>{mode.id === 'daily' ? <CalendarDays size={22} /> : mode.id === 'time-trial' ? <Timer size={22} /> : 'K'}</i>
                </span>
                <strong>{mode.title}</strong>
                <span>{mode.subtitle}</span>
                <em>Play <ChevronRight size={14} /></em>
              </motion.button>
            ))}
          </div>
        </section>

        <section className={styles.progressGrid}>
          <article className={styles.progressCard}>
            <div className={styles.progressTitle}>
              <span><Flame size={20} /> Daily streak</span>
              <strong>{dailyStreak} day{dailyStreak === 1 ? '' : 's'}</strong>
            </div>
            <div className={styles.weekRow}>
              {WEEKDAYS.map((day, index) => (
                <div key={`${day}-${index}`}>
                  <span>{day}</span>
                  <i className={index < dailyStreak ? styles.dayComplete : ''}>
                    {index < dailyStreak ? '✓' : index + 1}
                  </i>
                </div>
              ))}
            </div>
            {rewardAvailable ? (
              <button className={styles.cardNote} onClick={() => navigate('/rewards')}>
                <span className={`${styles.rewardChest} ${styles.rewardChestPulse}`}><Gift size={27} /></span>
                <p><strong>Your daily reward is ready.</strong><br />Tap to claim it.</p>
              </button>
            ) : (
              <div className={styles.cardNote}>
                <span className={styles.rewardChest}><Gift size={27} /></span>
                <p><strong>Keep the crown.</strong><br />Return tomorrow for a richer reward.</p>
              </div>
            )}
          </article>

          <article className={styles.progressCard}>
            <div className={styles.progressTitle}>
              <span><Trophy size={20} /> Challenge progress</span>
              <strong>{winsTowardChest}/20 wins</strong>
            </div>
            <div className={styles.trackWrap}>
              <div className={styles.track}><span style={{ width: `${challengeProgress}%` }} /></div>
              <div className={styles.milestones}>
                {MILESTONES.map((milestone) => (
                  <span key={milestone} className={winsTowardChest >= milestone ? styles.reached : ''}>
                    <i>{milestone === 20 ? '♛' : '◆'}</i>{milestone}
                  </span>
                ))}
              </div>
            </div>
            <button className={styles.challengeButton} onClick={() => navigate('/missions')}>
              View challenges <ChevronRight size={16} />
            </button>
          </article>
        </section>
      </main>
      <BottomNav />
    </div>
  );
};
