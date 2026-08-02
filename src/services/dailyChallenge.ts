import type { DailyChallenge, Difficulty } from '@/types';
import { DAILY_CHALLENGES_TEMPLATES } from '@/data/content';

/** Generate a deterministic seed for a given date string YYYY-MM-DD */
export function getDailySeed(dateStr: string): string {
  return `daily_${dateStr}`;
}

/** Get today's date as YYYY-MM-DD */
export function getTodayStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/** Generate the daily challenge for a given date */
export function generateDailyChallenge(dateStr: string): DailyChallenge {
  const seed = getDailySeed(dateStr);

  // Use the date to deterministically pick a template
  const dayOfYear = getDayOfYear(dateStr);
  const templateIdx = dayOfYear % DAILY_CHALLENGES_TEMPLATES.length;
  const template = DAILY_CHALLENGES_TEMPLATES[templateIdx];

  return {
    id: `daily_${dateStr}`,
    date: dateStr,
    seed,
    difficulty: template.difficulty,
    title: template.title,
    description: template.description,
    objective: { ...template.objective, current: 0 },
    reward: { ...template.reward },
    drawMode: template.drawMode,
    stockPassLimit: template.stockPassLimit,
  };
}

function getDayOfYear(dateStr: string): number {
  const date = new Date(dateStr + 'T00:00:00');
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/** Generate challenges for a whole month */
export function generateMonthChallenges(year: number, month: number): DailyChallenge[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const challenges: DailyChallenge[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    challenges.push(generateDailyChallenge(dateStr));
  }
  return challenges;
}

/** Get countdown to next daily challenge in seconds */
export function getTimeUntilNextChallenge(): number {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return Math.floor((tomorrow.getTime() - now.getTime()) / 1000);
}
