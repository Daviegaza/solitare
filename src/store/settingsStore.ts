import { create } from 'zustand';
import type { AppSettings } from '@/types';
import { DEFAULT_SETTINGS } from '@/types/settings';
import { loadFromStorage, saveToStorage } from '@/engine/persistence/storage';

const SETTINGS_KEY = 'solitaire_settings';

export interface SettingsStore {
  settings: AppSettings;

  updateGameSettings: (partial: Partial<AppSettings['game']>) => void;
  updateAudioSettings: (partial: Partial<AppSettings['audio']>) => void;
  updateAccessibilitySettings: (partial: Partial<AppSettings['accessibility']>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: loadFromStorage(SETTINGS_KEY, DEFAULT_SETTINGS),

  updateGameSettings: (partial) => {
    const settings = {
      ...get().settings,
      game: { ...get().settings.game, ...partial },
    };
    saveToStorage(SETTINGS_KEY, settings);
    set({ settings });
  },

  updateAudioSettings: (partial) => {
    const settings = {
      ...get().settings,
      audio: { ...get().settings.audio, ...partial },
    };
    saveToStorage(SETTINGS_KEY, settings);
    set({ settings });
  },

  updateAccessibilitySettings: (partial) => {
    const settings = {
      ...get().settings,
      accessibility: { ...get().settings.accessibility, ...partial },
    };
    saveToStorage(SETTINGS_KEY, settings);
    set({ settings });
  },

  resetSettings: () => {
    saveToStorage(SETTINGS_KEY, DEFAULT_SETTINGS);
    set({ settings: DEFAULT_SETTINGS });
  },
}));
