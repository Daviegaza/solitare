import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Trophy, Calendar as CalendarIcon } from 'lucide-react';
import { useGameStore, usePlayerStore } from '@/store';
import { generateDailyChallenge, getTodayStr, getTimeUntilNextChallenge } from '@/services/dailyChallenge';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './DailyChallengePage.module.css';

export const DailyChallengePage: React.FC = () => {
  const navigate = useNavigate();
  const startGame = useGameStore((s) => s.startNewGame);
  const winHistory = usePlayerStore((s) => s.stats.winHistory);
  const today = getTodayStr();
  const challenge = useMemo(() => generateDailyChallenge(today), [today]);
  const [timeLeft, setTimeLeft] = useState(getTimeUntilNextChallenge());

  // Update countdown
  React.useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeUntilNextChallenge());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  // Generate month calendar days, marking which ones already have a recorded daily-challenge win
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const todayDay = now.getDate();
  const completedDates = useMemo(
    () => new Set(winHistory.filter((w) => w.mode === 'daily-challenge').map((w) => w.date)),
    [winHistory],
  );
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => {
    const dateStr = `${monthPrefix}-${String(i + 1).padStart(2, '0')}`;
    return {
      day: i + 1,
      isToday: i + 1 === todayDay,
      isPast: i + 1 < todayDay,
      isFuture: i + 1 > todayDay,
      isCompleted: completedDates.has(dateStr),
    };
  });

  const handlePlay = () => {
    startGame('daily-challenge', challenge.drawMode, challenge.difficulty, challenge.seed, challenge.stockPassLimit);
    navigate('/game');
  };

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
          </button>
          <h1 className={styles.title}>Daily Challenge</h1>
        </div>

        {/* Today's Challenge Card */}
        <div className={styles.todayCard}>
          <div className={styles.todayHeader}>
            <CalendarIcon size={18} />
            <span>{today}</span>
          </div>
          <h2 className={styles.challengeTitle}>{challenge.title}</h2>
          <p className={styles.challengeDesc}>{challenge.description}</p>

          <div className={styles.challengeDetails}>
            <span className={styles.detail}>Difficulty: <strong>{challenge.difficulty}</strong></span>
            <span className={styles.detail}>Mode: <strong>{challenge.drawMode === 'draw-one' ? 'Draw One' : 'Draw Three'}</strong></span>
          </div>

          <div className={styles.rewardPreview}>
            <span>🏆 +{challenge.reward.coins} coins</span>
            {challenge.reward.gems > 0 && <span>💎 +{challenge.reward.gems} gems</span>}
            <span>⭐ +{challenge.reward.xp} XP</span>
          </div>

          <button className={styles.playBtn} onClick={handlePlay}>
            <Play size={18} />
            <span>Play Today's Challenge</span>
          </button>

          <div className={styles.countdown}>
            <span>Next challenge in: </span>
            <strong>{String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</strong>
          </div>
        </div>

        {/* Monthly Calendar */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>This Month</h3>
          <div className={styles.calendar}>
            {calendarDays.map((d) => (
              <div
                key={d.day}
                className={`${styles.calDay} ${d.isToday ? styles.calToday : ''} ${d.isPast ? styles.calPast : ''} ${d.isCompleted ? styles.calCompleted : ''}`}
                aria-label={d.isCompleted ? `Day ${d.day}, challenge completed` : `Day ${d.day}`}
              >
                {d.isCompleted ? <Trophy size={12} /> : d.day}
              </div>
            ))}
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  );
};
