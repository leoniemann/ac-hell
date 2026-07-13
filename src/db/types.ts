// Core domain types for the Mend ACL tracker.
// Dates are stored as ISO date strings ("YYYY-MM-DD") unless noted otherwise.

export type ExerciseType = 'strength' | 'rom' | 'balance' | 'cardio' | 'plyo' | 'sport';

export type ScheduleType = 'every_day' | 'days_of_week' | 'n_per_week';

export interface Schedule {
  type: ScheduleType;
  days?: number[]; // 0=Sun..6=Sat, used when type === 'days_of_week'
  n?: number; // used when type === 'n_per_week'
}

export interface DemoMedia {
  kind: 'image' | 'gif' | 'video' | 'url';
  // dataUrl holds an uploaded file encoded as a data URL (local-first, no backend needed).
  dataUrl?: string;
  url?: string;
}

export interface Profile {
  id: string; // singleton, always 'profile'
  name?: string;
  injuryDate?: string | null;
  surgeryDate?: string | null; // null = not yet scheduled
  onboardingCompleted: boolean;
  onboardingAnswers?: Record<string, string> | null;
  confirmedStartingPhaseId?: string | null;
  phaseOverrideId?: string | null; // manual override of current phase, at any time
  createdAt: string;
  updatedAt: string;
}

export interface Phase {
  id: string;
  name: string;
  shortName: string;
  order: number;
  startDayOffset: number; // relative to surgery date, negative = prehab
  endDayOffset: number | null; // null = open-ended (e.g. return to sport)
  focus: string;
  timingLabel: string;
  entryCriteria: string[];
  exitCriteria: string[];
  active: boolean;
}

export interface ExerciseLibraryItem {
  id: string;
  name: string;
  type: ExerciseType;
  phaseTags: string[]; // Phase ids
  defaultSets?: number | null;
  defaultReps?: number | null;
  defaultHoldTimeSec?: number | null;
  equipment?: string;
  physioNotes?: string;
  referenceUrl?: string;
  demoMedia?: DemoMedia | null;
  source: 'built-in' | 'custom';
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutPlanExercise {
  exerciseId: string;
  order: number;
  sets?: number | null;
  reps?: number | null;
  holdTimeSec?: number | null;
  weight?: number | null;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  phaseTags: string[];
  exercises: WorkoutPlanExercise[];
  schedule: Schedule;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SessionStatus = 'complete' | 'partial';

export interface ExerciseLog {
  id: string;
  date: string;
  exerciseId: string;
  sessionId?: string | null;
  sets?: number | null;
  reps?: number | null;
  weight?: number | null;
  rpe?: number | null;
  painDuring?: number | null;
  notes?: string;
  complete: boolean;
  createdAt: string;
}

export interface WorkoutSession {
  id: string;
  date: string;
  planId?: string | null; // null = ad-hoc
  status: SessionStatus;
  exerciseLogIds: string[];
  createdAt: string;
  completedAt?: string | null;
}

export interface DailyMetric {
  id: string;
  date: string;
  painScore?: number | null; // 0-10
  swellingScore?: number | null; // 0-3 subjective
  swellingCircumferenceMidPatellaCm?: number | null;
  swellingCircumference10cmAbovePatellaCm?: number | null;
  romFlexion?: number | null;
  romExtension?: number | null;
  notes?: string;
  createdAt: string;
}

export interface LsiBand {
  label: string;
  min: number; // inclusive lower bound, percent
  color: 'red' | 'amber' | 'green';
}

export interface StrengthTestType {
  id: string;
  name: string;
  unit: 'kg' | 'lbs' | 'reps' | 'seconds' | 'cm' | 'Nm';
  lsiBands: LsiBand[];
  source: 'built-in' | 'custom';
  active: boolean;
  order: number;
}

export interface StrengthTest {
  id: string;
  date: string;
  testTypeId: string;
  injuredValue: number;
  uninjuredValue: number;
  notes?: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  dateAchieved: string;
  phaseId: string;
  criterionText: string;
  createdAt: string;
}

export interface Quote {
  id: string;
  text: string;
  author?: string;
  themeTag: 'patience' | 'perseverance' | 'push' | 'general';
}

export interface AppSettings {
  id: string; // singleton, always 'settings'
  reminderEnabled: boolean;
  reminderTime: string; // "HH:MM"
  updatedAt: string;
}
