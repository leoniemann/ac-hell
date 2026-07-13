import { formatISO, subDays, parseISO, isSameDay } from 'date-fns';

/** A day counts toward the streak if any DailyMetric or complete WorkoutSession happened on it. */
export function computeStreak(loggedDates: string[], today: Date = new Date()): number {
  const dateSet = new Set(loggedDates.map((d) => formatISO(parseISO(d), { representation: 'date' })));
  let streak = 0;
  let cursor = today;

  // If nothing logged today yet, don't break the streak from yesterday's count until today ends —
  // but for a simple, honest counter we start counting from today and require it to be present,
  // falling back to check from yesterday if today isn't logged yet.
  if (!dateSet.has(formatISO(cursor, { representation: 'date' }))) {
    cursor = subDays(cursor, 1);
  }

  while (dateSet.has(formatISO(cursor, { representation: 'date' }))) {
    streak += 1;
    cursor = subDays(cursor, 1);
  }

  return streak;
}

export function isToday(dateStr: string, today: Date = new Date()): boolean {
  return isSameDay(parseISO(dateStr), today);
}
