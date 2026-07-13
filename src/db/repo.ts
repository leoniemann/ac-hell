import { v4 as uuid } from 'uuid';
import { db } from './db';
import type {
  Profile,
  ExerciseLibraryItem,
  WorkoutPlan,
  WorkoutPlanExercise,
  WorkoutSession,
  ExerciseLog,
  DailyMetric,
  StrengthTestType,
  StrengthTest,
  Milestone,
  Schedule,
} from './types';

const now = () => new Date().toISOString();
const today = () => new Date().toISOString().slice(0, 10);

// ---------- Profile ----------

export async function updateProfile(patch: Partial<Profile>) {
  const existing = await db.profile.get('profile');
  const merged: Profile = {
    id: 'profile',
    onboardingCompleted: false,
    injuryDate: null,
    surgeryDate: null,
    onboardingAnswers: null,
    confirmedStartingPhaseId: null,
    phaseOverrideId: null,
    createdAt: now(),
    ...existing,
    ...patch,
    updatedAt: now(),
  };
  await db.profile.put(merged);
  return merged;
}

export async function setPhaseOverride(phaseId: string | null) {
  return updateProfile({ phaseOverrideId: phaseId });
}

// ---------- Exercises ----------

export async function createExercise(data: Omit<ExerciseLibraryItem, 'id' | 'createdAt' | 'updatedAt' | 'source' | 'active'> & { active?: boolean }) {
  const item: ExerciseLibraryItem = {
    id: uuid(),
    source: 'custom',
    active: data.active ?? true,
    createdAt: now(),
    updatedAt: now(),
    ...data,
  };
  await db.exercises.add(item);
  return item;
}

export async function updateExercise(id: string, patch: Partial<ExerciseLibraryItem>) {
  await db.exercises.update(id, { ...patch, updatedAt: now() });
}

export async function retireExercise(id: string) {
  await db.exercises.update(id, { active: false, updatedAt: now() });
}

export async function findOrCreateExerciseByName(name: string, extra?: Partial<ExerciseLibraryItem>) {
  const trimmed = name.trim();
  const existing = await db.exercises.filter((e) => e.name.toLowerCase() === trimmed.toLowerCase()).first();
  if (existing) return existing;
  return createExercise({
    name: trimmed,
    type: extra?.type ?? 'strength',
    phaseTags: extra?.phaseTags ?? [],
    defaultSets: extra?.defaultSets ?? null,
    defaultReps: extra?.defaultReps ?? null,
    defaultHoldTimeSec: extra?.defaultHoldTimeSec ?? null,
    equipment: extra?.equipment,
    physioNotes: extra?.physioNotes,
    referenceUrl: extra?.referenceUrl,
    demoMedia: extra?.demoMedia ?? null,
  });
}

// ---------- Workout Plans ----------

export async function createPlan(data: { name: string; phaseTags: string[]; exercises: WorkoutPlanExercise[]; schedule: Schedule }) {
  const plan: WorkoutPlan = {
    id: uuid(),
    active: true,
    createdAt: now(),
    updatedAt: now(),
    ...data,
  };
  await db.plans.add(plan);
  return plan;
}

export async function updatePlan(id: string, patch: Partial<WorkoutPlan>) {
  await db.plans.update(id, { ...patch, updatedAt: now() });
}

export async function retirePlan(id: string) {
  await db.plans.update(id, { active: false, updatedAt: now() });
}

// ---------- Sessions & Logs ----------

export async function startSession(planId: string | null): Promise<WorkoutSession> {
  const session: WorkoutSession = {
    id: uuid(),
    date: today(),
    planId,
    status: 'partial',
    exerciseLogIds: [],
    createdAt: now(),
    completedAt: null,
  };
  await db.sessions.add(session);
  return session;
}

export async function addExerciseLog(sessionId: string | null, data: Omit<ExerciseLog, 'id' | 'createdAt' | 'sessionId' | 'date'> & { date?: string }) {
  const log: ExerciseLog = {
    id: uuid(),
    date: data.date ?? today(),
    createdAt: now(),
    sessionId: sessionId ?? null,
    exerciseId: data.exerciseId,
    sets: data.sets ?? null,
    reps: data.reps ?? null,
    weight: data.weight ?? null,
    rpe: data.rpe ?? null,
    painDuring: data.painDuring ?? null,
    notes: data.notes,
    complete: data.complete ?? true,
  };
  await db.exerciseLogs.add(log);
  if (sessionId) {
    const session = await db.sessions.get(sessionId);
    if (session) {
      await db.sessions.update(sessionId, { exerciseLogIds: [...session.exerciseLogIds, log.id] });
    }
  }
  return log;
}

export async function completeSession(sessionId: string, status: 'complete' | 'partial' = 'complete') {
  await db.sessions.update(sessionId, { status, completedAt: now() });
}

// ---------- Daily Metrics ----------

export async function upsertDailyMetric(data: Partial<DailyMetric> & { date: string }) {
  const existing = await db.dailyMetrics.where('date').equals(data.date).first();
  if (existing) {
    await db.dailyMetrics.update(existing.id, { ...data });
    return { ...existing, ...data };
  }
  const metric: DailyMetric = {
    id: uuid(),
    createdAt: now(),
    painScore: null,
    swellingScore: null,
    swellingCircumferenceMidPatellaCm: null,
    swellingCircumference10cmAbovePatellaCm: null,
    romFlexion: null,
    romExtension: null,
    ...data,
  };
  await db.dailyMetrics.add(metric);
  return metric;
}

// ---------- Strength Tests ----------

export async function createStrengthTestType(data: Omit<StrengthTestType, 'id' | 'source' | 'active' | 'order'>) {
  const count = await db.strengthTestTypes.count();
  const type: StrengthTestType = { id: uuid(), source: 'custom', active: true, order: count, ...data };
  await db.strengthTestTypes.add(type);
  return type;
}

export async function updateStrengthTestType(id: string, patch: Partial<StrengthTestType>) {
  await db.strengthTestTypes.update(id, patch);
}

export async function addStrengthTest(data: { testTypeId: string; injuredValue: number; uninjuredValue: number; date?: string; notes?: string }) {
  const test: StrengthTest = {
    id: uuid(),
    date: data.date ?? today(),
    createdAt: now(),
    testTypeId: data.testTypeId,
    injuredValue: data.injuredValue,
    uninjuredValue: data.uninjuredValue,
    notes: data.notes,
  };
  await db.strengthTests.add(test);
  return test;
}

// ---------- Milestones ----------

export async function addMilestone(data: { phaseId: string; criterionText: string; dateAchieved?: string }) {
  const milestone: Milestone = {
    id: uuid(),
    createdAt: now(),
    phaseId: data.phaseId,
    criterionText: data.criterionText,
    dateAchieved: data.dateAchieved ?? today(),
  };
  await db.milestones.add(milestone);
  return milestone;
}

export async function removeMilestoneByCriterion(phaseId: string, criterionText: string) {
  const existing = await db.milestones.where({ phaseId }).filter((m) => m.criterionText === criterionText).first();
  if (existing) await db.milestones.delete(existing.id);
}

// ---------- Settings ----------

export async function updateSettings(patch: Partial<{ reminderEnabled: boolean; reminderTime: string }>) {
  const existing = await db.settings.get('settings');
  await db.settings.put({
    id: 'settings',
    reminderEnabled: existing?.reminderEnabled ?? false,
    reminderTime: existing?.reminderTime ?? '19:00',
    ...existing,
    ...patch,
    updatedAt: now(),
  });
}

// ---------- Phases (protocol editing) ----------

export async function updatePhase(id: string, patch: Partial<import('./types').Phase>) {
  await db.phases.update(id, patch);
}
