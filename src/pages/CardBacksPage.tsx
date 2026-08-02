import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { useInventoryStore, usePlayerStore } from '@/store';
import { CARD_BACKS } from '@/data/shop';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './CardBacksPage.module.css';

export const CardBacksPage: React.FC = () => {
  const navigate = useNavigate();
  const { inventory, equipCardBack, purchaseCardBack } = useInventoryStore();
  const { profile, spendCoins, spendGems } = usePlayerStore();

  const handleAction = (card: typeof CARD_BACKS[0]) => {
    if (inventory.ownedCardBackIds.includes(card.id)) {
      equipCardBack(card.id);
      return;
    }
    if (card.price.coins > 0 && profile.coins >= card.price.coins) {
      spendCoins(card.price.coins);
      purchaseCardBack(card.id);
      equipCardBack(card.id);
    } else if (card.price.gems > 0 && profile.gems >= card.price.gems) {
      spendGems(card.price.gems);
      purchaseCardBack(card.id);
      equipCardBack(card.id);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
          <h1 className={styles.title}>Card Backs</h1>
        </div>

        <div className={styles.grid}>
          {CARD_BACKS.map((cb) => {
            const owned = inventory.ownedCardBackIds.includes(cb.id);
            const equipped = inventory.equippedCardBackId === cb.id;
            const canAfford = (cb.price.coins > 0 && profile.coins >= cb.price.coins) ||
              (cb.price.gems > 0 && profile.gems >= cb.price.gems) ||
              (cb.price.coins === 0 && cb.price.gems === 0);

            return (
              <div key={cb.id} className={`${styles.card} ${equipped ? styles.equipped : ''}`}>
                <div className={styles.cardBackPreview}>
                  <div className={styles.miniCard}>
                    <span className={styles.miniSuit}>♠♥</span>
                  </div>
                </div>
                <div className={styles.info}>
                  <div className={styles.nameRow}>
                    <span className={styles.cardName}>{cb.name}</span>
                    <span className={styles.rarity} data-rarity={cb.rarity}>{cb.rarity}</span>
                  </div>
                  <span className={styles.cardDesc}>{cb.description}</span>
                </div>
                <button
                  className={`${styles.actionBtn} ${equipped ? styles.equippedBtn : ''}`}
                  onClick={() => handleAction(cb)}
                  disabled={!owned && !canAfford}
                >
                  {equipped ? <Check size={16} /> :
                   owned ? 'Equip' :
                   cb.price.coins > 0 ? `🪙${cb.price.coins}` :
                   cb.price.gems > 0 ? `💎${cb.price.gems}` : 'Free'}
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
