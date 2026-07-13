import { v4 as uuid } from 'uuid';
import { db } from './db';
import type { Phase, Quote, StrengthTestType, ExerciseLibraryItem, LsiBand } from './types';

export const DEFAULT_PHASES: Phase[] = [
  {
    id: 'phase-0',
    name: 'Prehab',
    shortName: 'Pre',
    order: 0,
    startDayOffset: -10000,
    endDayOffset: -1,
    focus: 'Reduce swelling, restore ROM, maintain quad strength, mental prep',
    timingLabel: 'Pre-surgery',
    entryCriteria: [],
    exitCriteria: ['Surgery scheduled and completed'],
    active: true,
  },
  {
    id: 'phase-1',
    name: 'Protection / early motion',
    shortName: 'P1',
    order: 1,
    startDayOffset: 0,
    endDayOffset: 13,
    focus: 'Pain/swelling control, full extension, gentle flexion, quad activation',
    timingLabel: 'Weeks 0–2',
    entryCriteria: ['Surgery completed'],
    exitCriteria: [
      'Full passive extension',
      '<10° flexion deficit',
      'Minimal effusion',
      'Independent gait',
    ],
    active: true,
  },
  {
    id: 'phase-2',
    name: 'Early strength & ROM',
    shortName: 'P2',
    order: 2,
    startDayOffset: 14,
    endDayOffset: 41,
    focus: 'Full ROM, closed-chain strength, gait normalisation, stationary bike',
    timingLabel: 'Weeks 2–6',
    entryCriteria: ['Full passive extension', 'Independent gait'],
    exitCriteria: ['Full active ROM', 'Normal gait pattern', 'Comfortable on stationary bike'],
    active: true,
  },
  {
    id: 'phase-3',
    name: 'Progressive strengthening',
    shortName: 'P3',
    order: 3,
    startDayOffset: 42,
    endDayOffset: 83,
    focus: 'Single-leg strength, balance/proprioception, light jogging (criteria-based)',
    timingLabel: 'Weeks 6–12',
    entryCriteria: ['Full active ROM', 'Normal gait pattern'],
    exitCriteria: ['No pain with jogging', 'Quad LSI above 70%', 'Full single-leg squat control'],
    active: true,
  },
  {
    id: 'phase-4',
    name: 'Power & neuromuscular control',
    shortName: 'P4',
    order: 4,
    startDayOffset: 84,
    endDayOffset: 179,
    focus: 'Plyometrics, cutting/agility prep, running progression',
    timingLabel: 'Months 3–6',
    entryCriteria: ['No pain with jogging', 'Quad LSI above 70%'],
    exitCriteria: ['Comfortable with plyometrics', 'LSI above 80% on hop tests'],
    active: true,
  },
  {
    id: 'phase-5',
    name: 'Return to sport prep',
    shortName: 'P5',
    order: 5,
    startDayOffset: 180,
    endDayOffset: 269,
    focus: 'Sport-specific drills, LSI testing, hop tests',
    timingLabel: 'Months 6–9',
    entryCriteria: ['LSI above 80% on hop tests'],
    exitCriteria: ['LSI above 90% on all tests', 'Cleared for sport-specific drills'],
    active: true,
  },
  {
    id: 'phase-6',
    name: 'Return to sport',
    shortName: 'RTS',
    order: 6,
    startDayOffset: 270,
    endDayOffset: null,
    focus: 'Full training, gradual return to competition',
    timingLabel: 'Month 9+ (criteria-based, not date-based)',
    entryCriteria: ['LSI above 90% on all tests', 'Cleared by surgeon/physio'],
    exitCriteria: [],
    active: true,
  },
];

const DEFAULT_LSI_BANDS: LsiBand[] = [
  { label: 'Needs work', min: 0, color: 'red' },
  { label: 'Progressing', min: 70, color: 'amber' },
  { label: 'On target', min: 90, color: 'green' },
];

export const DEFAULT_STRENGTH_TEST_TYPES: StrengthTestType[] = [
  { id: 'test-leg-press', name: 'Single-leg press', unit: 'kg', lsiBands: DEFAULT_LSI_BANDS, source: 'built-in', active: true, order: 0 },
  { id: 'test-isometric', name: 'Isometric quad/hamstring', unit: 'Nm', lsiBands: DEFAULT_LSI_BANDS, source: 'built-in', active: true, order: 1 },
  { id: 'test-wall-sit', name: 'Single-leg squat / wall sit to fatigue', unit: 'seconds', lsiBands: DEFAULT_LSI_BANDS, source: 'built-in', active: true, order: 2 },
  { id: 'test-single-hop', name: 'Single hop for distance', unit: 'cm', lsiBands: DEFAULT_LSI_BANDS, source: 'built-in', active: true, order: 3 },
  { id: 'test-triple-hop', name: 'Triple hop for distance', unit: 'cm', lsiBands: DEFAULT_LSI_BANDS, source: 'built-in', active: true, order: 4 },
  { id: 'test-crossover-hop', name: 'Crossover hop for distance', unit: 'cm', lsiBands: DEFAULT_LSI_BANDS, source: 'built-in', active: true, order: 5 },
  { id: 'test-6m-hop', name: '6m timed hop', unit: 'seconds', lsiBands: DEFAULT_LSI_BANDS, source: 'built-in', active: true, order: 6 },
  { id: 'test-calf-raise', name: 'Calf raise to fatigue', unit: 'reps', lsiBands: DEFAULT_LSI_BANDS, source: 'built-in', active: true, order: 7 },
];

const now = () => new Date().toISOString();

export const DEFAULT_EXERCISES: ExerciseLibraryItem[] = [
  { id: 'ex-quad-sets', name: 'Quad sets', type: 'strength', phaseTags: ['phase-0', 'phase-1'], defaultSets: 3, defaultReps: 15, defaultHoldTimeSec: 5, source: 'built-in', active: true, createdAt: now(), updatedAt: now(), physioNotes: 'Tighten thigh muscle, push knee into the bed/floor, hold, release.' },
  { id: 'ex-heel-slides', name: 'Heel slides', type: 'rom', phaseTags: ['phase-1'], defaultSets: 3, defaultReps: 10, source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
  { id: 'ex-heel-props', name: 'Heel props (extension)', type: 'rom', phaseTags: ['phase-0', 'phase-1'], defaultSets: 1, defaultHoldTimeSec: 300, source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
  { id: 'ex-slr', name: 'Straight leg raise', type: 'strength', phaseTags: ['phase-1', 'phase-2'], defaultSets: 3, defaultReps: 12, source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
  { id: 'ex-calf-raises', name: 'Calf raises', type: 'strength', phaseTags: ['phase-2', 'phase-3'], defaultSets: 3, defaultReps: 15, source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
  { id: 'ex-mini-squats', name: 'Mini squats', type: 'strength', phaseTags: ['phase-2'], defaultSets: 3, defaultReps: 10, source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
  { id: 'ex-stationary-bike', name: 'Stationary bike', type: 'cardio', phaseTags: ['phase-2', 'phase-3'], source: 'built-in', active: true, createdAt: now(), updatedAt: now(), physioNotes: 'Start with no/low resistance, easy spin.' },
  { id: 'ex-single-leg-balance', name: 'Single-leg balance', type: 'balance', phaseTags: ['phase-2', 'phase-3'], defaultSets: 3, defaultHoldTimeSec: 30, source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
  { id: 'ex-leg-press', name: 'Single-leg press', type: 'strength', phaseTags: ['phase-3', 'phase-4'], defaultSets: 3, defaultReps: 10, source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
  { id: 'ex-lateral-walks', name: 'Banded lateral walks', type: 'strength', phaseTags: ['phase-3'], defaultSets: 3, defaultReps: 15, source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
  { id: 'ex-bulgarian-split-squat', name: 'Bulgarian split squat', type: 'strength', phaseTags: ['phase-3', 'phase-4'], defaultSets: 3, defaultReps: 8, source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
  { id: 'ex-jogging', name: 'Light jogging', type: 'cardio', phaseTags: ['phase-3', 'phase-4'], source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
  { id: 'ex-plyo-box', name: 'Box step-downs', type: 'plyo', phaseTags: ['phase-4'], defaultSets: 3, defaultReps: 8, source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
  { id: 'ex-lateral-bounds', name: 'Lateral bounds', type: 'plyo', phaseTags: ['phase-4', 'phase-5'], defaultSets: 3, defaultReps: 8, source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
  { id: 'ex-cutting-drills', name: 'Cutting / agility drills', type: 'sport', phaseTags: ['phase-5'], source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
  { id: 'ex-sport-specific', name: 'Sport-specific drills', type: 'sport', phaseTags: ['phase-5', 'phase-6'], source: 'built-in', active: true, createdAt: now(), updatedAt: now() },
];

export const DEFAULT_QUOTES: Quote[] = [
  { id: uuid(), text: 'Healing isn’t linear, and neither is this. One good day at a time.', themeTag: 'patience' },
  { id: uuid(), text: 'Every rep today is a deposit in the knee you’ll trust tomorrow.', themeTag: 'perseverance' },
  { id: uuid(), text: 'Slow is still forward.', themeTag: 'patience' },
  { id: uuid(), text: 'You don’t have to be fast. You have to be consistent.', themeTag: 'perseverance' },
  { id: uuid(), text: 'Some days the win is just showing up and doing the boring exercises.', themeTag: 'patience' },
  { id: uuid(), text: 'Trust the process, not the timeline.', themeTag: 'patience' },
  { id: uuid(), text: 'Your knee is rebuilding itself, cell by cell. Give it what it needs.', themeTag: 'patience' },
  { id: uuid(), text: 'Rest is part of training, not a break from it.', themeTag: 'patience' },
  { id: uuid(), text: 'The comeback is always stronger than the setback.', themeTag: 'perseverance' },
  { id: uuid(), text: 'Small, boring, consistent — that’s how knees get rebuilt.', themeTag: 'patience' },
  { id: uuid(), text: 'You’ve survived every hard day so far. That’s a perfect record.', themeTag: 'perseverance' },
  { id: uuid(), text: 'Nobody sees the rep at home that makes the comeback possible. Do it anyway.', themeTag: 'perseverance' },
  { id: uuid(), text: 'Today’s effort is invisible. Six months from now, it won’t be.', themeTag: 'perseverance' },
  { id: uuid(), text: 'Push a little today. Your body has earned the trust.', themeTag: 'push' },
  { id: uuid(), text: 'You’ve done the patient work. Now it’s time to get after it.', themeTag: 'push' },
  { id: uuid(), text: 'Confidence comes from reps, not from waiting.', themeTag: 'push' },
  { id: uuid(), text: 'The knee that hesitates gets hurt again. Train the trust back in.', themeTag: 'push' },
  { id: uuid(), text: 'You’re not fragile anymore. Move like it.', themeTag: 'push' },
  { id: uuid(), text: 'Return to sport is a decision made in training, one honest rep at a time.', themeTag: 'push' },
  { id: uuid(), text: 'Numbers don’t lie — and yours are climbing. Keep going.', themeTag: 'general' },
  { id: uuid(), text: 'This is the unglamorous middle. It’s also where the comeback is actually built.', themeTag: 'general' },
  { id: uuid(), text: 'One knee, one day, one rep at a time.', themeTag: 'general' },
];

export async function ensureSeeded() {
  // bulkPut (not bulkAdd) so concurrent seeding attempts — e.g. React StrictMode's
  // double-invoked effects in dev — upsert idempotently instead of throwing on conflict.
  const phaseCount = await db.phases.count();
  if (phaseCount === 0) {
    await db.phases.bulkPut(DEFAULT_PHASES);
  }

  const testTypeCount = await db.strengthTestTypes.count();
  if (testTypeCount === 0) {
    await db.strengthTestTypes.bulkPut(DEFAULT_STRENGTH_TEST_TYPES);
  }

  const exerciseCount = await db.exercises.count();
  if (exerciseCount === 0) {
    await db.exercises.bulkPut(DEFAULT_EXERCISES);
  }

  const quoteCount = await db.quotes.count();
  if (quoteCount === 0) {
    await db.quotes.bulkPut(DEFAULT_QUOTES);
  }

  const profile = await db.profile.get('profile');
  if (!profile) {
    await db.profile.put({
      id: 'profile',
      onboardingCompleted: false,
      injuryDate: null,
      surgeryDate: null,
      onboardingAnswers: null,
      confirmedStartingPhaseId: null,
      phaseOverrideId: null,
      createdAt: now(),
      updatedAt: now(),
    });
  }

  const settings = await db.settings.get('settings');
  if (!settings) {
    await db.settings.put({
      id: 'settings',
      reminderEnabled: false,
      reminderTime: '19:00',
      updatedAt: now(),
    });
  }
}
