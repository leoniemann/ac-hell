import { db } from '../db/db';
import { calculateLsi } from './lsi';

export interface ReportData {
  from: string;
  to: string;
  generatedAt: string;
  metrics: { date: string; pain: number | null; swelling: number | null; flexion: number | null; extension: number | null }[];
  exerciseLogs: { date: string; exercise: string; sets: number | null; reps: number | null; weight: number | null; notes: string }[];
  strengthTests: { date: string; test: string; injured: number; uninjured: number; lsi: number | null; unit: string }[];
  milestones: { date: string; phase: string; text: string }[];
  adherence: { plan: string; total: number; complete: number }[];
}

export async function buildReport(from: string, to: string): Promise<ReportData> {
  const [allMetrics, allLogs, allTests, testTypes, allMilestones, phases, allSessions, allPlans] = await Promise.all([
    db.dailyMetrics.toArray(),
    db.exerciseLogs.toArray(),
    db.strengthTests.toArray(),
    db.strengthTestTypes.toArray(),
    db.milestones.toArray(),
    db.phases.toArray(),
    db.sessions.toArray(),
    db.plans.toArray(),
  ]);
  const exercises = await db.exercises.toArray();
  const exerciseMap = new Map(exercises.map((e) => [e.id, e.name]));
  const testTypeMap = new Map(testTypes.map((t) => [t.id, t]));
  const phaseMap = new Map(phases.map((p) => [p.id, p.name]));

  const inRange = (d: string) => d >= from && d <= to;

  const metrics = allMetrics
    .filter((m) => inRange(m.date))
    .map((m) => ({ date: m.date, pain: m.painScore ?? null, swelling: m.swellingScore ?? null, flexion: m.romFlexion ?? null, extension: m.romExtension ?? null }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const exerciseLogs = allLogs
    .filter((l) => inRange(l.date))
    .map((l) => ({
      date: l.date,
      exercise: exerciseMap.get(l.exerciseId) ?? 'Unknown',
      sets: l.sets ?? null,
      reps: l.reps ?? null,
      weight: l.weight ?? null,
      notes: l.notes ?? '',
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const strengthTests = allTests
    .filter((t) => inRange(t.date))
    .map((t) => {
      const type = testTypeMap.get(t.testTypeId);
      return {
        date: t.date,
        test: type?.name ?? 'Unknown test',
        injured: t.injuredValue,
        uninjured: t.uninjuredValue,
        lsi: calculateLsi(t.injuredValue, t.uninjuredValue),
        unit: type?.unit ?? '',
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const milestones = allMilestones
    .filter((m) => inRange(m.dateAchieved))
    .map((m) => ({ date: m.dateAchieved, phase: phaseMap.get(m.phaseId) ?? '', text: m.criterionText }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const adherence = allPlans
    .filter((p) => p.active)
    .map((p) => {
      const sessionsForPlan = allSessions.filter((s) => s.planId === p.id && inRange(s.date));
      return {
        plan: p.name,
        total: sessionsForPlan.length,
        complete: sessionsForPlan.filter((s) => s.status === 'complete').length,
      };
    });

  return { from, to, generatedAt: new Date().toISOString(), metrics, exerciseLogs, strengthTests, milestones, adherence };
}

function csvEscape(v: unknown) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function reportToCsv(report: ReportData): string {
  const lines: string[] = [];
  lines.push(`Mend ACL Tracker report,${report.from} to ${report.to}`);
  lines.push('');
  lines.push('Daily Metrics');
  lines.push('date,pain,swelling,flexion,extension');
  for (const m of report.metrics) lines.push([m.date, m.pain, m.swelling, m.flexion, m.extension].map(csvEscape).join(','));
  lines.push('');
  lines.push('Exercise Logs');
  lines.push('date,exercise,sets,reps,weight,notes');
  for (const l of report.exerciseLogs) lines.push([l.date, l.exercise, l.sets, l.reps, l.weight, l.notes].map(csvEscape).join(','));
  lines.push('');
  lines.push('Strength / LSI Tests');
  lines.push('date,test,injured,uninjured,unit,lsi_pct');
  for (const t of report.strengthTests) lines.push([t.date, t.test, t.injured, t.uninjured, t.unit, t.lsi].map(csvEscape).join(','));
  lines.push('');
  lines.push('Milestones');
  lines.push('date,phase,criterion');
  for (const m of report.milestones) lines.push([m.date, m.phase, m.text].map(csvEscape).join(','));
  lines.push('');
  lines.push('Adherence');
  lines.push('plan,sessions_complete,sessions_total');
  for (const a of report.adherence) lines.push([a.plan, a.complete, a.total].map(csvEscape).join(','));
  return lines.join('\n');
}
