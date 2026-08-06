import type { DrawMode } from '@/types';
import { WINNABLE_SEEDS, type WinnableSeedEntry } from '@/data/winnableSeeds';

// Avoids repeating a seed until most of the pool for that draw mode has been
// seen this session — resets automatically once exhausted.
const recentlyUsed = new Map<DrawMode, Set<string>>();

function poolFor(drawMode: DrawMode): WinnableSeedEntry[] {
  return WINNABLE_SEEDS.filter((entry) => entry.drawMode === drawMode);
}

/** Pick a random seed from the verified-winnable pool for a draw mode.
 *  Falls back to `undefined` (pure random deal) if the pool is empty. */
export function pickWinnableSeed(drawMode: DrawMode): string | undefined {
  const pool = poolFor(drawMode);
  if (pool.length === 0) return undefined;

  let used = recentlyUsed.get(drawMode);
  if (!used) {
    used = new Set();
    recentlyUsed.set(drawMode, used);
  }

  let candidates = pool.filter((entry) => !used!.has(entry.seed));
  if (candidates.length === 0) {
    used.clear();
    candidates = pool;
  }

  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  used.add(pick.seed);
  return pick.seed;
}

export function hasWinnablePool(drawMode: DrawMode): boolean {
  return poolFor(drawMode).length > 0;
}
