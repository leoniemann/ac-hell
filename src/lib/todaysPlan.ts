import type { ExerciseLibraryItem, ExerciseLog, WorkoutPlan, WorkoutPlanExercise } from '../db/types';
import { isPlanScheduledToday } from './schedule';

export interface TodaysPlanItem {
  planId: string;
  planName: string;
  planExercise: WorkoutPlanExercise;
  exercise: ExerciseLibraryItem | undefined;
  done: boolean;
}

export function buildTodaysPlan(
  plans: WorkoutPlan[],
  exercises: ExerciseLibraryItem[],
  logsToday: ExerciseLog[],
  today: Date = new Date(),
): TodaysPlanItem[] {
  const exerciseMap = new Map(exercises.map((e) => [e.id, e]));
  const loggedExerciseIds = new Set(logsToday.filter((l) => l.complete).map((l) => l.exerciseId));

  const items: TodaysPlanItem[] = [];
  for (const plan of plans) {
    if (!plan.active) continue;
    if (!isPlanScheduledToday(plan.schedule, today)) continue;
    const sortedExercises = [...plan.exercises].sort((a, b) => a.order - b.order);
    for (const pe of sortedExercises) {
      items.push({
        planId: plan.id,
        planName: plan.name,
        planExercise: pe,
        exercise: exerciseMap.get(pe.exerciseId),
        done: loggedExerciseIds.has(pe.exerciseId),
      });
    }
  }
  return items;
}
