import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Gift, Home, ShoppingCart, Spade } from 'lucide-react';
import styles from './BottomNav.module.css';

const NAV_ITEMS = [
  { path: '/lobby', label: 'Lobby', icon: Home },
  { path: '/modes', label: 'Play', icon: Spade },
  { path: '/rewards', label: 'Rewards', icon: Gift },
  { path: '/themes', label: 'Store', icon: ShoppingCart },
];

export const BottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className={styles.nav} aria-label="Primary navigation">
      {NAV_ITEMS.map((item) => {
        const isActive = location.pathname === item.path
          || (item.path === '/lobby' && location.pathname === '/')
          || (item.path === '/modes' && location.pathname === '/game');
        const Icon = item.icon;

        return (
          <button
            key={item.path}
            className={`${styles.navItem} ${isActive ? styles.active : ''}`}
            onClick={() => navigate(item.path)}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className={styles.iconWrapper}><Icon size={24} strokeWidth={1.9} /></span>
            <span className={styles.label}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
