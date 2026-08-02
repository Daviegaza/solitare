import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import styles from './OnboardingPage.module.css';

const SLIDES = [
  {
    title: 'Welcome to Solitaire Royale',
    subtitle: 'The classic card game, beautifully reimagined',
    icon: '🃏',
    description: 'Arrange cards in descending order, alternating between red and black suits.',
  },
  {
    title: 'Build Your Foundations',
    subtitle: 'From Ace to King',
    icon: '🏰',
    description: 'Move Aces to the foundation piles, then build up through Kings. Complete all four suits to win!',
  },
  {
    title: 'Smart Help When You Need It',
    subtitle: 'Hints, Undo & Auto-Complete',
    icon: '💡',
    description: 'Stuck? Use hints for guidance. Made a mistake? Undo your last move. Nearly done? Auto-complete will finish the game.',
  },
  {
    title: 'Daily Challenges & More',
    subtitle: 'A new puzzle every day',
    icon: '🏆',
    description: 'Come back daily for new challenges, earn rewards, unlock themes, and climb the leaderboard!',
  },
];

export const OnboardingPage: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (currentSlide < SLIDES.length - 1) {
      setCurrentSlide((s) => s + 1);
    } else {
      localStorage.setItem('solitaire_onboarded', 'true');
      navigate('/profile-setup');
    }
  };

  const handleSkip = () => {
    localStorage.setItem('solitaire_onboarded', 'true');
    navigate('/profile-setup');
  };

  return (
    <div className={styles.onboarding}>
      <button className={styles.skipBtn} onClick={handleSkip}>
        Skip
      </button>

      <div className={styles.slideContainer}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            className={styles.slide}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.3 }}
          >
            <div className={styles.slideIcon}>{SLIDES[currentSlide].icon}</div>
            <h2 className={styles.slideTitle}>{SLIDES[currentSlide].title}</h2>
            <p className={styles.slideSubtitle}>{SLIDES[currentSlide].subtitle}</p>
            <p className={styles.slideDesc}>{SLIDES[currentSlide].description}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className={styles.bottom}>
        <div className={styles.dots}>
          {SLIDES.map((_, i) => (
            <div
              key={i}
              className={`${styles.dot} ${i === currentSlide ? styles.dotActive : ''}`}
              onClick={() => setCurrentSlide(i)}
            />
          ))}
        </div>

        <button className={styles.nextBtn} onClick={handleNext}>
          {currentSlide === SLIDES.length - 1 ? (
            'Start Playing'
          ) : (
            <>
              Next
              <ChevronRight size={18} />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
