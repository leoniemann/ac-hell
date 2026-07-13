import { differenceInCalendarDays, parseISO } from 'date-fns';
import type { Phase, Profile } from '../db/types';

export function dayOffsetFromSurgery(surgeryDate: string | null | undefined, today: Date = new Date()): number | null {
  if (!surgeryDate) return null;
  return differenceInCalendarDays(today, parseISO(surgeryDate));
}

export function phaseForDayOffset(phases: Phase[], dayOffset: number): Phase | undefined {
  const sorted = [...phases].sort((a, b) => a.order - b.order);
  return sorted.find((p) => {
    const end = p.endDayOffset ?? Infinity;
    return dayOffset >= p.startDayOffset && dayOffset <= end;
  });
}

/** Resolve the phase the user is currently in, honoring manual overrides. */
export function currentPhase(profile: Profile | undefined, phases: Phase[], today: Date = new Date()): Phase | undefined {
  if (!phases.length) return undefined;
  const sorted = [...phases].sort((a, b) => a.order - b.order);

  if (profile?.phaseOverrideId) {
    const overridden = sorted.find((p) => p.id === profile.phaseOverrideId);
    if (overridden) return overridden;
  }

  if (!profile?.surgeryDate) {
    return sorted.find((p) => p.id === 'phase-0') ?? sorted[0];
  }

  const offset = dayOffsetFromSurgery(profile.surgeryDate, today);
  if (offset === null) return sorted[0];
  return phaseForDayOffset(sorted, offset) ?? sorted[sorted.length - 1];
}

export function dayLabel(profile: Profile | undefined, today: Date = new Date()): string {
  if (!profile?.surgeryDate) return 'Prehab — surgery not yet scheduled';
  const offset = dayOffsetFromSurgery(profile.surgeryDate, today);
  if (offset === null) return 'Prehab';
  if (offset < 0) return `Day ${offset} · ${Math.abs(offset)} day${Math.abs(offset) === 1 ? '' : 's'} to surgery`;
  if (offset === 0) return 'Day 0 — surgery day';
  return `Day ${offset} post-op`;
}

export function daysUntilOrSinceSurgery(surgeryDate: string | null | undefined, today: Date = new Date()): { label: string; count: number } | null {
  const offset = dayOffsetFromSurgery(surgeryDate, today);
  if (offset === null) return null;
  if (offset < 0) return { label: `${Math.abs(offset)} days until surgery`, count: offset };
  if (offset === 0) return { label: 'Surgery day', count: 0 };
  return { label: `${offset} days since surgery`, count: offset };
}

/** Rough estimate of when the next phase begins, for a progress display. */
export function estimatedDaysToNextPhase(phase: Phase | undefined, profile: Profile | undefined, today: Date = new Date()): number | null {
  if (!phase || phase.endDayOffset == null || !profile?.surgeryDate) return null;
  const offset = dayOffsetFromSurgery(profile.surgeryDate, today);
  if (offset === null) return null;
  return Math.max(0, phase.endDayOffset - offset + 1);
}

export function phaseProgressPct(phase: Phase | undefined, profile: Profile | undefined, today: Date = new Date()): number {
  if (!phase) return 0;
  const offset = dayOffsetFromSurgery(profile?.surgeryDate, today);
  if (offset === null) return 0;
  const end = phase.endDayOffset ?? phase.startDayOffset + 60;
  const span = end - phase.startDayOffset || 1;
  const progressed = offset - phase.startDayOffset;
  return Math.min(100, Math.max(0, Math.round((progressed / span) * 100)));
}

// --- Onboarding rules-based phase suggestion ---

export interface PhasePlacementAnswers {
  kneeMotion: 'full' | 'near_full' | 'limited';
  walkingUnaided: 'yes' | 'no';
  joggingOrRunning: 'not_yet' | 'just_started' | 'regularly';
  jumpingCuttingSport: 'not_yet' | 'starting' | 'regularly';
  painSwelling: 'none' | 'mild' | 'moderate';
}

/** Simple rules-based mapping from onboarding answers to a suggested phase id. */
export function suggestPhaseFromAnswers(answers: PhasePlacementAnswers): string {
  if (answers.jumpingCuttingSport === 'regularly') return 'phase-6';
  if (answers.jumpingCuttingSport === 'starting') return 'phase-5';
  if (answers.joggingOrRunning === 'regularly') return 'phase-4';
  if (answers.joggingOrRunning === 'just_started') return 'phase-3';
  if (
    answers.kneeMotion === 'full' &&
    answers.walkingUnaided === 'yes' &&
    answers.joggingOrRunning === 'not_yet' &&
    (answers.painSwelling === 'none' || answers.painSwelling === 'mild')
  ) {
    return 'phase-3';
  }
  if (answers.kneeMotion !== 'limited' && answers.walkingUnaided === 'yes') return 'phase-2';
  return 'phase-1';
}
