import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { usePlayerStore } from '@/store';
import { AVATARS } from '@/data/shop';
import styles from './ProfileSetupPage.module.css';

const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'UK', name: 'United Kingdom' },
  { code: 'CA', name: 'Canada' },
  { code: 'AU', name: 'Australia' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'JP', name: 'Japan' },
  { code: 'KE', name: 'Kenya' },
  { code: 'NG', name: 'Nigeria' },
  { code: 'IN', name: 'India' },
  { code: 'BR', name: 'Brazil' },
  { code: 'ZA', name: 'South Africa' },
];

export const ProfileSetupPage: React.FC = () => {
  const navigate = useNavigate();
  const setProfile = usePlayerStore((s) => s.setProfile);

  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('👤');
  const [selectedCountry, setSelectedCountry] = useState('US');

  const handleStart = () => {
    setProfile({
      name: name.trim() || 'Player',
      avatar: selectedAvatar,
      country: selectedCountry,
      isGuest: !name.trim(),
    });
    localStorage.setItem('solitaire_setup_done', 'true');
    navigate('/lobby');
  };

  const handleGuest = () => {
    setProfile({
      name: 'Player',
      avatar: '👤',
      country: 'US',
      isGuest: true,
    });
    localStorage.setItem('solitaire_setup_done', 'true');
    navigate('/lobby');
  };

  return (
    <div className={styles.page}>
      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className={styles.title}>Create Your Profile</h1>

        <div className={styles.avatarPicker}>
          <label className={styles.label}>Choose Avatar</label>
          <div className={styles.avatarGrid}>
            {AVATARS.slice(0, 8).map((a) => (
              <button
                key={a.id}
                className={`${styles.avatarBtn} ${selectedAvatar === a.imageUrl ? styles.avatarSelected : ''}`}
                onClick={() => setSelectedAvatar(a.imageUrl)}
              >
                <span className={styles.avatarEmoji}>{a.imageUrl}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Player Name</label>
          <input
            className={styles.input}
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Country</label>
          <select
            className={styles.select}
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <button className={styles.startBtn} onClick={handleStart}>
          Start Playing
        </button>

        <button className={styles.guestBtn} onClick={handleGuest}>
          Continue as Guest
        </button>
      </motion.div>
    </div>
  );
};
