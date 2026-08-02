import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { useInventoryStore, usePlayerStore } from '@/store';
import { THEMES } from '@/data/shop';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './ThemesPage.module.css';

export const ThemesPage: React.FC = () => {
  const navigate = useNavigate();
  const { inventory, equipTheme, purchaseTheme } = useInventoryStore();
  const { profile, spendCoins, spendGems } = usePlayerStore();

  const handleAction = (theme: typeof THEMES[0]) => {
    if (inventory.ownedThemeIds.includes(theme.id)) {
      equipTheme(theme.id);
      return;
    }
    // Try purchasing
    if (theme.price.coins > 0 && profile.coins >= theme.price.coins) {
      spendCoins(theme.price.coins);
      purchaseTheme(theme.id);
      equipTheme(theme.id);
    } else if (theme.price.gems > 0 && profile.gems >= theme.price.gems) {
      spendGems(theme.price.gems);
      purchaseTheme(theme.id);
      equipTheme(theme.id);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
          <h1 className={styles.title}>Table Themes</h1>
        </div>

        <div className={styles.grid}>
          {THEMES.map((theme) => {
            const owned = inventory.ownedThemeIds.includes(theme.id);
            const equipped = inventory.equippedThemeId === theme.id;
            const canAfford = (theme.price.coins > 0 && profile.coins >= theme.price.coins) ||
              (theme.price.gems > 0 && profile.gems >= theme.price.gems) ||
              (theme.price.coins === 0 && theme.price.gems === 0);

            return (
              <div key={theme.id} className={`${styles.card} ${equipped ? styles.equipped : ''}`}>
                <div
                  className={styles.preview}
                  style={{ background: theme.preview.felt }}
                >
                  <div className={styles.previewChip} style={{ background: theme.preview.buttonBg, color: theme.preview.buttonText }}>
                    {theme.name}
                  </div>
                </div>
                <div className={styles.info}>
                  <span className={styles.themeName}>{theme.name}</span>
                  <span className={styles.themeDesc}>{theme.description}</span>
                </div>
                <button
                  className={`${styles.actionBtn} ${equipped ? styles.equippedBtn : ''}`}
                  onClick={() => handleAction(theme)}
                  disabled={!owned && !canAfford}
                >
                  {equipped ? <Check size={16} /> :
                   owned ? 'Equip' :
                   theme.price.coins > 0 ? `🪙${theme.price.coins}` :
                   theme.price.gems > 0 ? `💎${theme.price.gems}` : 'Free'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};
