import type { DrawMode, GameMode } from '@/types';
import { useMissionStore } from '@/store/missionStore';
import { useAchievementStore } from '@/store/achievementStore';

interface WinProgressInput {
  gameMode: GameMode;
  drawMode: DrawMode;
  elapsedSec: number;
  hintsUsed: number;
  undosUsed: number;
  dailyStreak: number;
}

/** Rolls a completed win into every mission/achievement it satisfies.
 *  Called once per win — GamePage guards against duplicate calls. */
export function applyWinProgress({
  gameMode,
  drawMode,
  elapsedSec,
  hintsUsed,
  undosUsed,
  dailyStreak,
}: WinProgressInput): void {
  const missions = useMissionStore.getState();
  const achievements = useAchievementStore.getState();
  const noHints = hintsUsed === 0;
  const noUndos = undosUsed === 0;

  missions.updateProgress('win_games', 1);
  if (drawMode === 'draw-three') missions.updateProgress('complete_draw_three', 1);
  if (noHints) missions.updateProgress('win_no_hints', 1);

  achievements.incrementProgress('first_win', 1);
  achievements.incrementProgress('foundation_builder', 1);
  achievements.incrementProgress('hundred_wins', 1);
  if (elapsedSec < 180) achievements.incrementProgress('fast_finish', 1);
  if (noHints) achievements.incrementProgress('no_hint_hero', 1);
  if (noUndos) achievements.incrementProgress('undo_free', 1);
  if (noHints && noUndos) achievements.incrementProgress('perfect_run', 1);
  if (drawMode === 'draw-three') achievements.incrementProgress('draw_three_champion', 1);
  if (gameMode === 'daily-challenge') achievements.incrementProgress('daily_player', 1);
  achievements.updateProgress('seven_day_streak', dailyStreak);

  const unlockedCount = useAchievementStore.getState().achievements
    .filter((a) => a.unlocked && a.id !== 'solitaire_master').length;
  achievements.updateProgress('solitaire_master', unlockedCount);
}
