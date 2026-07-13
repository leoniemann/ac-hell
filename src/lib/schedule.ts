import { startOfWeek, endOfWeek, isWithinInterval, parseISO } from 'date-fns';
import type { Schedule, WorkoutSession } from '../db/types';

export function isPlanScheduledToday(schedule: Schedule, today: Date = new Date()): boolean {
  if (schedule.type === 'every_day') return true;
  if (schedule.type === 'days_of_week') return (schedule.days ?? []).includes(today.getDay());
  // n_per_week: always shown as available; adherence tracked separately.
  return true;
}

export function weeklyCompletionCount(planId: string, sessions: WorkoutSession[], today: Date = new Date()): number {
  const start = startOfWeek(today, { weekStartsOn: 1 });
  const end = endOfWeek(today, { weekStartsOn: 1 });
  return sessions.filter(
    (s) =>
      s.planId === planId &&
      s.status === 'complete' &&
      isWithinInterval(parseISO(s.date), { start, end }),
  ).length;
}

export function scheduleLabel(schedule: Schedule): string {
  if (schedule.type === 'every_day') return 'Every day';
  if (schedule.type === 'n_per_week') return `${schedule.n ?? 0}x per week`;
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return (schedule.days ?? []).sort().map((d) => dayLabels[d]).join(' · ') || 'No days set';
}
