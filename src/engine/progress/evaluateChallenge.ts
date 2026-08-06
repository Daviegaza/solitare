import type { ChallengeObjective, DrawMode } from '@/types';

export interface ChallengeOutcome {
  moves: number;
  hintsUsed: number;
  undosUsed: number;
  elapsedSec: number;
  score: number;
  drawMode: DrawMode;
}

/** Whether a completed win satisfies a daily challenge / journey level objective.
 *  Every listed type implies the game was already won — this only checks the extra condition. */
export function evaluateChallengeObjective(objective: ChallengeObjective, outcome: ChallengeOutcome): boolean {
  switch (objective.type) {
    case 'win':
      return true;
    case 'win_under_time':
      return objective.target === undefined || outcome.elapsedSec <= objective.target;
    case 'win_under_moves':
      return objective.target === undefined || outcome.moves <= objective.target;
    case 'win_no_hints':
      return outcome.hintsUsed === 0;
    case 'win_no_undo':
      return outcome.undosUsed === 0;
    case 'win_draw_three':
      return outcome.drawMode === 'draw-three';
    case 'reach_score':
      return objective.target === undefined || outcome.score >= objective.target;
    // 'reveal_all' / 'build_full_foundation' / 'clear_column' are already implied by a win.
    default:
      return true;
  }
}
