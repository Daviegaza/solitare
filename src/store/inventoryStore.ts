import { create } from 'zustand';
import type { ThemeItem, CardBackItem, CardFaceStyle, AvatarItem } from '@/types';
import { THEMES, CARD_BACKS, CARD_FACES, AVATARS } from '@/data/shop';
import { loadFromStorage, saveToStorage } from '@/engine/persistence/storage';

const INV_KEY = 'solitaire_inventory';

interface InventoryData {
  ownedThemeIds: string[];
  equippedThemeId: string;
  ownedCardBackIds: string[];
  equippedCardBackId: string;
  ownedCardFaceIds: string[];
  equippedCardFaceId: string;
  ownedAvatarIds: string[];
  equippedAvatarId: string;
}

function defaultInventory(): InventoryData {
  return {
    ownedThemeIds: ['classic_green'],
    equippedThemeId: 'classic_green',
    ownedCardBackIds: ['classic_red'],
    equippedCardBackId: 'classic_red',
    ownedCardFaceIds: ['classic'],
    equippedCardFaceId: 'classic',
    ownedAvatarIds: ['default_1'],
    equippedAvatarId: 'default_1',
  };
}

export interface InventoryStore {
  inventory: InventoryData;
  themes: ThemeItem[];
  cardBacks: CardBackItem[];
  cardFaces: CardFaceStyle[];
  avatars: AvatarItem[];

  getEquippedTheme: () => ThemeItem | undefined;
  getEquippedCardBack: () => CardBackItem | undefined;
  getEquippedCardFace: () => CardFaceStyle | undefined;
  getEquippedAvatar: () => AvatarItem | undefined;

  equipTheme: (id: string) => void;
  equipCardBack: (id: string) => void;
  equipCardFace: (id: string) => void;
  equipAvatar: (id: string) => void;

  purchaseTheme: (id: string) => boolean;
  purchaseCardBack: (id: string) => boolean;
  purchaseCardFace: (id: string) => boolean;
  purchaseAvatar: (id: string) => boolean;

  unlockTheme: (id: string) => void;
  unlockCardBack: (id: string) => void;
  unlockCardFace: (id: string) => void;
  unlockAvatar: (id: string) => void;

  resetInventory: () => void;
}

export const useInventoryStore = create<InventoryStore>((set, get) => {
  const saved = loadFromStorage(INV_KEY, defaultInventory());

  return {
    inventory: saved,
    themes: THEMES,
    cardBacks: CARD_BACKS,
    cardFaces: CARD_FACES,
    avatars: AVATARS,

    getEquippedTheme: () => THEMES.find((t) => t.id === get().inventory.equippedThemeId),
    getEquippedCardBack: () => CARD_BACKS.find((c) => c.id === get().inventory.equippedCardBackId),
    getEquippedCardFace: () => CARD_FACES.find((c) => c.id === get().inventory.equippedCardFaceId),
    getEquippedAvatar: () => AVATARS.find((a) => a.id === get().inventory.equippedAvatarId),

    equipTheme: (id) => {
      const inv = { ...get().inventory, equippedThemeId: id };
      saveToStorage(INV_KEY, inv);
      set({ inventory: inv, themes: get().themes.map((t) => ({ ...t, equipped: t.id === id })) });
    },
    equipCardBack: (id) => {
      const inv = { ...get().inventory, equippedCardBackId: id };
      saveToStorage(INV_KEY, inv);
      set({ inventory: inv, cardBacks: get().cardBacks.map((c) => ({ ...c, equipped: c.id === id })) });
    },
    equipCardFace: (id) => {
      const inv = { ...get().inventory, equippedCardFaceId: id };
      saveToStorage(INV_KEY, inv);
      set({ inventory: inv, cardFaces: get().cardFaces.map((c) => ({ ...c, equipped: c.id === id })) });
    },
    equipAvatar: (id) => {
      const inv = { ...get().inventory, equippedAvatarId: id };
      saveToStorage(INV_KEY, inv);
      set({ inventory: inv, avatars: get().avatars.map((a) => ({ ...a, equipped: a.id === id })) });
    },

    purchaseTheme: (id) => {
      const inv = { ...get().inventory };
      if (inv.ownedThemeIds.includes(id)) return true;
      inv.ownedThemeIds = [...inv.ownedThemeIds, id];
      saveToStorage(INV_KEY, inv);
      set({ inventory: inv, themes: get().themes.map((t) => ({ ...t, owned: t.owned || t.id === id })) });
      return true;
    },
    purchaseCardBack: (id) => {
      const inv = { ...get().inventory };
      if (inv.ownedCardBackIds.includes(id)) return true;
      inv.ownedCardBackIds = [...inv.ownedCardBackIds, id];
      saveToStorage(INV_KEY, inv);
      set({ inventory: inv, cardBacks: get().cardBacks.map((c) => ({ ...c, owned: c.owned || c.id === id })) });
      return true;
    },
    purchaseCardFace: (id) => {
      const inv = { ...get().inventory };
      if (inv.ownedCardFaceIds.includes(id)) return true;
      inv.ownedCardFaceIds = [...inv.ownedCardFaceIds, id];
      saveToStorage(INV_KEY, inv);
      set({ inventory: inv, cardFaces: get().cardFaces.map((c) => ({ ...c, owned: c.owned || c.id === id })) });
      return true;
    },
    purchaseAvatar: (id) => {
      const inv = { ...get().inventory };
      if (inv.ownedAvatarIds.includes(id)) return true;
      inv.ownedAvatarIds = [...inv.ownedAvatarIds, id];
      saveToStorage(INV_KEY, inv);
      set({ inventory: inv, avatars: get().avatars.map((a) => ({ ...a, owned: a.owned || a.id === id })) });
      return true;
    },

    unlockTheme: (id) => get().purchaseTheme(id),
    unlockCardBack: (id) => get().purchaseCardBack(id),
    unlockCardFace: (id) => get().purchaseCardFace(id),
    unlockAvatar: (id) => get().purchaseAvatar(id),

    resetInventory: () => {
      const inv = defaultInventory();
      saveToStorage(INV_KEY, inv);
      set({ inventory: inv });
    },
  };
});
