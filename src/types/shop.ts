export interface ThemeItem {
  id: string;
  name: string;
  description: string;
  price: { coins: number; gems: number };
  unlockLevel: number;
  owned: boolean;
  equipped: boolean;
  preview: ThemePreview;
  unlockedByAchievement?: string;
}

export interface ThemePreview {
  background: string;
  felt: string;
  accent: string;
  border: string;
  buttonBg: string;
  buttonText: string;
  textPrimary: string;
  textSecondary: string;
  foundationBg: string;
  emptyColumnBg: string;
}

export interface CardBackItem {
  id: string;
  name: string;
  description: string;
  rarity: CardBackRarity;
  price: { coins: number; gems: number };
  unlockLevel: number;
  owned: boolean;
  equipped: boolean;
  pattern: string;
  unlockedByAchievement?: string;
}

export type CardBackRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface CardFaceStyle {
  id: string;
  name: string;
  description: string;
  price: { coins: number; gems: number };
  owned: boolean;
  equipped: boolean;
  type: 'classic' | 'large-print' | 'minimal' | 'modern' | 'high-contrast';
}

export interface AvatarItem {
  id: string;
  name: string;
  imageUrl: string;
  price: { coins: number; gems: number };
  owned: boolean;
  equipped: boolean;
}

export interface DailyRewardDay {
  day: number;
  reward: { coins?: number; gems?: number; item?: string };
  claimed: boolean;
}

export interface ShopItem {
  id: string;
  category: 'theme' | 'card-back' | 'card-face' | 'avatar' | 'effect';
  item: ThemeItem | CardBackItem | CardFaceStyle | AvatarItem;
}
