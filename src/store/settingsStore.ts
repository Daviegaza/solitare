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

/** Backfills fields added to a settings section after a player's save already
 *  existed, so new toggles get their default instead of `undefined`. */
function loadSettings(): AppSettings {
  const saved = loadFromStorage<Partial<AppSettings>>(SETTINGS_KEY, {});
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    game: { ...DEFAULT_SETTINGS.game, ...saved.game },
    audio: { ...DEFAULT_SETTINGS.audio, ...saved.audio },
    accessibility: { ...DEFAULT_SETTINGS.accessibility, ...saved.accessibility },
  };
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: loadSettings(),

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
