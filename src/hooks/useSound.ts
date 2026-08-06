import { useCallback, useEffect } from 'react';
import { useSettingsStore } from '@/store';
import {
  initAudio,
  setMasterVolume,
  playCardPickup,
  playCardPlace,
  playCardFlip,
  playStockDraw,
  playInvalidMove,
  playFoundationPlace,
  playHint,
  playUndo,
  playWin,
  playButtonTap,
  playLevelUp,
  playRewardClaim,
} from '@/services/audio';

export function useSound() {
  const sfxEnabled = useSettingsStore((s) => s.settings.audio.sfxEnabled);
  const sfxVolume = useSettingsStore((s) => s.settings.audio.sfxVolume);

  useEffect(() => {
    setMasterVolume(sfxVolume);
  }, [sfxVolume]);

  const ensureInit = useCallback(() => {
    initAudio();
    setMasterVolume(sfxVolume);
  }, [sfxVolume]);

  const play = useCallback(
    (fn: () => void) => {
      if (!sfxEnabled) return;
      ensureInit();
      fn();
    },
    [sfxEnabled, ensureInit]
  );

  return {
    playCardPickup: () => play(playCardPickup),
    playCardPlace: () => play(playCardPlace),
    playCardFlip: () => play(playCardFlip),
    playStockDraw: () => play(playStockDraw),
    playInvalidMove: () => play(playInvalidMove),
    playFoundationPlace: () => play(playFoundationPlace),
    playHint: () => play(playHint),
    playUndo: () => play(playUndo),
    playWin: () => play(playWin),
    playButtonTap: () => play(playButtonTap),
    playLevelUp: () => play(playLevelUp),
    playRewardClaim: () => play(playRewardClaim),
  };
}
