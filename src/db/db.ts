import Dexie, { type Table } from 'dexie';
import type {
  Profile,
  Phase,
  ExerciseLibraryItem,
  WorkoutPlan,
  WorkoutSession,
  ExerciseLog,
  DailyMetric,
  StrengthTestType,
  StrengthTest,
  Milestone,
  Quote,
  AppSettings,
} from './types';

export class MendDB extends Dexie {
  profile!: Table<Profile, string>;
  phases!: Table<Phase, string>;
  exercises!: Table<ExerciseLibraryItem, string>;
  plans!: Table<WorkoutPlan, string>;
  sessions!: Table<WorkoutSession, string>;
  exerciseLogs!: Table<ExerciseLog, string>;
  dailyMetrics!: Table<DailyMetric, string>;
  strengthTestTypes!: Table<StrengthTestType, string>;
  strengthTests!: Table<StrengthTest, string>;
  milestones!: Table<Milestone, string>;
  quotes!: Table<Quote, string>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super('mend-acl-tracker');
    this.version(1).stores({
      profile: 'id',
      phases: 'id, order',
      exercises: 'id, source, active',
      plans: 'id, active',
      sessions: 'id, date, planId',
      exerciseLogs: 'id, date, exerciseId, sessionId',
      dailyMetrics: 'id, date',
      strengthTestTypes: 'id, source, active, order',
      strengthTests: 'id, date, testTypeId',
      milestones: 'id, phaseId, dateAchieved',
      quotes: 'id, themeTag',
      settings: 'id',
    });
  }
}

export const db = new MendDB();
