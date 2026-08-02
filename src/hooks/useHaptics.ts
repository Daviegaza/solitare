import { useCallback } from 'react';
import { useSettingsStore } from '@/store';

export function useHaptics() {
  const enabled = useSettingsStore((s) => s.settings.accessibility.hapticFeedback);

  const light = useCallback(() => {
    if (!enabled || !navigator.vibrate) return;
    navigator.vibrate(10);
  }, [enabled]);

  const medium = useCallback(() => {
    if (!enabled || !navigator.vibrate) return;
    navigator.vibrate(20);
  }, [enabled]);

  const heavy = useCallback(() => {
    if (!enabled || !navigator.vibrate) return;
    navigator.vibrate([15, 10, 15]);
  }, [enabled]);

  const success = useCallback(() => {
    if (!enabled || !navigator.vibrate) return;
    navigator.vibrate([10, 10, 10, 10, 30]);
  }, [enabled]);

  const error = useCallback(() => {
    if (!enabled || !navigator.vibrate) return;
    navigator.vibrate([50, 30, 50]);
  }, [enabled]);

  return { light, medium, heavy, success, error };
}
