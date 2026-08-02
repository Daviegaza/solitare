import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import styles from './SplashPage.module.css';

export const SplashPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      // Check if user has completed onboarding
      const onboarded = localStorage.getItem('solitaire_onboarded');
      if (onboarded === 'true') {
        navigate('/lobby');
      } else {
        navigate('/onboarding');
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className={styles.splash}>
      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <motion.div
          className={styles.logo}
          animate={{ rotate: [0, -5, 5, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          🃏
        </motion.div>
        <h1 className={styles.title}>Solitaire Royale</h1>
        <p className={styles.tagline}>Your daily escape awaits</p>

        <div className={styles.loader}>
          <motion.div
            className={styles.loaderBar}
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 1.8, ease: 'easeInOut' }}
          />
        </div>
      </motion.div>

      <div className={styles.cardsBg}>
        {['♥', '♦', '♠', '♣'].map((suit, i) => (
          <motion.span
            key={suit}
            className={styles.floatingSuit}
            initial={{ opacity: 0, y: 100, rotate: 0 }}
            animate={{
              opacity: [0.1, 0.3, 0.1],
              y: -20,
              rotate: 360,
            }}
            transition={{
              duration: 8,
              delay: i * 0.5,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{
              left: `${20 + i * 20}%`,
              color: i < 2 ? '#dc2626' : '#1a1a3a',
            }}
          >
            {suit}
          </motion.span>
        ))}
      </div>
    </div>
  );
};
