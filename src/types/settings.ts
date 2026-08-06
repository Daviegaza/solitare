import type { DrawMode, ScoringMode } from './cards';

export interface GameSettings {
  drawMode: DrawMode;
  scoringMode: ScoringMode;
  stockPassLimit: number;
  autoFlip: boolean;
  autoFoundation: boolean;
  tapToMove: boolean;
  doubleTapFoundation: boolean;
  leftHanded: boolean;
  confirmNewGame: boolean;
  confirmRestart: boolean;
  showAvailableHints: boolean;
  drawAnimationSpeed: 'slow' | 'normal' | 'fast';
  cardMovementSpeed: 'slow' | 'normal' | 'fast';
  winnableDeals: boolean;
}

export interface AudioSettings {
  musicVolume: number;
  sfxVolume: number;
  musicEnabled: boolean;
  sfxEnabled: boolean;
}

export interface AccessibilitySettings {
  largePrint: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  hapticFeedback: boolean;
  screenReaderSupport: boolean;
  fourColorDeck: boolean;
}

export interface AppSettings {
  game: GameSettings;
  audio: AudioSettings;
  accessibility: AccessibilitySettings;
  language: string;
  notifications: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  game: {
    drawMode: 'draw-one',
    scoringMode: 'standard',
    stockPassLimit: 0,
    autoFlip: true,
    autoFoundation: true,
    tapToMove: true,
    doubleTapFoundation: true,
    leftHanded: false,
    confirmNewGame: true,
    confirmRestart: true,
    showAvailableHints: true,
    drawAnimationSpeed: 'normal',
    cardMovementSpeed: 'normal',
    winnableDeals: true,
  },
  audio: {
    musicVolume: 0.5,
    sfxVolume: 0.7,
    musicEnabled: true,
    sfxEnabled: true,
  },
  accessibility: {
    largePrint: false,
    highContrast: false,
    reducedMotion: false,
    hapticFeedback: true,
    screenReaderSupport: false,
    fourColorDeck: false,
  },
  language: 'en',
  notifications: true,
};
