/** Local calendar date as YYYY-MM-DD — the player's actual "today", not UTC's.
 *  Using UTC (`toISOString().split('T')[0]`) flips the day at the wrong wall-clock
 *  hour for most timezones, which desyncs daily streaks/rewards/challenges from
 *  what the player actually sees on their clock. Use this everywhere a "today"
 *  or "which calendar day" comparison is needed. */
export function getLocalDateStr(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
