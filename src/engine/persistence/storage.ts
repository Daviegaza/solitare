import type { GameSession, GameSnapshot, GameMove } from '@/types';

const SAVE_KEY = 'solitaire_royale_current_game';
const SAVE_VERSION = 1;

export interface SavedGameData {
  version: number;
  session: GameSession;
  savedAt: number;
}

export function saveGame(session: GameSession): boolean {
  try {
    const data: SavedGameData = {
      version: SAVE_VERSION,
      session,
      savedAt: Date.now(),
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadGame(): GameSession | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;

    const data: SavedGameData = JSON.parse(raw);
    if (data.version !== SAVE_VERSION) {
      clearGame();
      return null;
    }

    return data.session;
  } catch {
    clearGame();
    return null;
  }
}

export function clearGame(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Silently fail
  }
}

export function hasSavedGame(): boolean {
  try {
    return localStorage.getItem(SAVE_KEY) !== null;
  } catch {
    return false;
  }
}

/** Save any value to localStorage with JSON serialization and error handling */
export function saveToStorage<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Load and parse a value from localStorage with type safety */
export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** Remove a key from localStorage */
export function removeFromStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Silently fail
  }
}

/** Migrate old save format to new version */
export function migrateSaveData(raw: unknown): SavedGameData | null {
  // Currently on version 1, no migrations needed
  return raw as SavedGameData;
}
