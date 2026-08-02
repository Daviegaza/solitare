import { SCORING } from '@/constants/game';

export type ScoreAction =
  | 'waste_to_tableau'
  | 'waste_to_foundation'
  | 'tableau_to_foundation'
  | 'tableau_to_tableau'
  | 'foundation_to_tableau'
  | 'reveal_face_down'
  | 'stock_recycle';

export function calculateScoreForMove(action: ScoreAction): number {
  switch (action) {
    case 'waste_to_tableau':
      return SCORING.WASTE_TO_TABLEAU;
    case 'waste_to_foundation':
      return SCORING.WASTE_TO_FOUNDATION;
    case 'tableau_to_foundation':
      return SCORING.TABLEAU_TO_FOUNDATION;
    case 'tableau_to_tableau':
      return 0;
    case 'foundation_to_tableau':
      return SCORING.FOUNDATION_TO_TABLEAU;
    case 'reveal_face_down':
      return SCORING.REVEAL_FACE_DOWN;
    case 'stock_recycle':
      return SCORING.STOCK_RECYCLE_PENALTY;
    default:
      return 0;
  }
}

export function calculateCompletionBonus(
  elapsedSeconds: number,
  hintsUsed: number,
  undosUsed: number,
  drawMode: 'draw-one' | 'draw-three',
): number {
  let bonus = SCORING.COMPLETION_BONUS;

  // Time bonus: faster wins earn more
  bonus += Math.max(0, SCORING.TIME_BONUS_PER_SECOND * (600 - elapsedSeconds) / 10);

  // No-hint bonus
  if (hintsUsed === 0) {
    bonus += SCORING.NO_HINT_BONUS;
  }

  // No-undo bonus
  if (undosUsed === 0) {
    bonus += SCORING.NO_UNDO_BONUS;
  }

  // Draw Three multiplier
  if (drawMode === 'draw-three') {
    bonus = Math.floor(bonus * SCORING.DRAW_THREE_MULTIPLIER);
  }

  return bonus;
}

export function calculateXP(
  elapsedSeconds: number,
  hintsUsed: number,
  undosUsed: number,
  drawMode: 'draw-one' | 'draw-three',
  isDailyChallenge: boolean,
  winStreak: number,
): number {
  let xp = 100;

  if (isDailyChallenge) xp += 50;
  if (drawMode === 'draw-three') xp += 25;
  if (hintsUsed === 0) xp += 25;
  if (undosUsed === 0) xp += 25;

  // Time bonus
  if (elapsedSeconds < 180) xp += 50;
  else if (elapsedSeconds < 300) xp += 25;

  // Streak multiplier
  xp = Math.floor(xp * (1 + Math.min(winStreak * 0.1, 1.0)));

  return xp;
}
