import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Play, Trophy, Gift, User } from 'lucide-react';
import styles from './BottomNav.module.css';

const NAV_ITEMS = [
  { path: '/lobby', label: 'Home', icon: Home },
  { path: '/modes', label: 'Play', icon: Play },
  { path: '/missions', label: 'Missions', icon: Trophy },
  { path: '/rewards', label: 'Rewards', icon: Gift },
  { path: '/profile', label: 'Profile', icon: User },
];

export const BottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Hide on game screen
  if (location.pathname === '/game') return null;

  return (
    <nav className={styles.nav}>
      {NAV_ITEMS.map((item) => {
        const isActive = location.pathname === item.path ||
          (item.path === '/lobby' && location.pathname === '/');
        const Icon = item.icon;

        return (
          <button
            key={item.path}
            className={`${styles.navItem} ${isActive ? styles.active : ''} ${item.path === '/modes' ? styles.playBtn : ''}`}
            onClick={() => navigate(item.path)}
            aria-label={item.label}
          >
            <div className={styles.iconWrapper}>
              <Icon size={item.path === '/modes' ? 22 : 20} />
            </div>
            <span className={styles.label}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
