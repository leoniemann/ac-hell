import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { currentPhase } from '../lib/phase';

export function useProfile() {
  return useLiveQuery(() => db.profile.get('profile'), []);
}

export function useSettings() {
  return useLiveQuery(() => db.settings.get('settings'), []);
}

export function usePhases() {
  return useLiveQuery(() => db.phases.orderBy('order').toArray(), []) ?? [];
}

export function useCurrentPhase() {
  const profile = useProfile();
  const phases = usePhases();
  if (!profile || !phases.length) return undefined;
  return currentPhase(profile, phases);
}

export function useExercises(activeOnly = true) {
  return (
    useLiveQuery(async () => {
      const all = await db.exercises.toArray();
      return activeOnly ? all.filter((e) => e.active) : all;
    }, [activeOnly]) ?? []
  );
}

export function usePlans(activeOnly = true) {
  return (
    useLiveQuery(async () => {
      const all = await db.plans.toArray();
      return activeOnly ? all.filter((p) => p.active) : all;
    }, [activeOnly]) ?? []
  );
}

export function useSessions() {
  return useLiveQuery(() => db.sessions.orderBy('date').reverse().toArray(), []) ?? [];
}

export function useExerciseLogs() {
  return useLiveQuery(() => db.exerciseLogs.orderBy('date').reverse().toArray(), []) ?? [];
}

export function useDailyMetrics() {
  return useLiveQuery(() => db.dailyMetrics.orderBy('date').toArray(), []) ?? [];
}

export function useTodayMetric() {
  const todayStr = new Date().toISOString().slice(0, 10);
  return useLiveQuery(() => db.dailyMetrics.where('date').equals(todayStr).first(), [todayStr]);
}

export function useStrengthTestTypes(activeOnly = true) {
  return (
    useLiveQuery(async () => {
      const all = await db.strengthTestTypes.orderBy('order').toArray();
      return activeOnly ? all.filter((t) => t.active) : all;
    }, [activeOnly]) ?? []
  );
}

export function useStrengthTests() {
  return useLiveQuery(() => db.strengthTests.orderBy('date').toArray(), []) ?? [];
}

export function useMilestones() {
  return useLiveQuery(() => db.milestones.orderBy('dateAchieved').reverse().toArray(), []) ?? [];
}

export function useQuotes() {
  return useLiveQuery(() => db.quotes.toArray(), []) ?? [];
}
