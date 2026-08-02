import { useState, useEffect, useRef, useCallback } from 'react';

export function useGameTimer(isRunning: boolean) {
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number>(Date.now());
  const accumulatedRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const wasRunningRef = useRef(isRunning);

  useEffect(() => {
    if (isRunning && !wasRunningRef.current) {
      // Resuming
      startRef.current = Date.now();
    }
    if (!isRunning && wasRunningRef.current) {
      // Pausing
      accumulatedRef.current = elapsed;
    }
    wasRunningRef.current = isRunning;
  }, [isRunning, elapsed]);

  useEffect(() => {
    if (!isRunning) return;

    const tick = () => {
      setElapsed(accumulatedRef.current + (Date.now() - startRef.current));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isRunning]);

  const reset = useCallback(() => {
    accumulatedRef.current = 0;
    startRef.current = Date.now();
    setElapsed(0);
  }, []);

  const seconds = Math.floor(elapsed / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  return {
    elapsed,
    seconds: seconds % 60,
    minutes: minutes % 60,
    hours,
    formatted: hours > 0
      ? `${hours}:${String(minutes % 60).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
      : `${minutes}:${String(seconds % 60).padStart(2, '0')}`,
    reset,
  };
}
