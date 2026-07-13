import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { TopBar } from '../components/TopBar';
import { PrimaryButton, SecondaryButton, GhostChip } from '../components/ui';
import { usePlans, useExercises, usePhases } from '../hooks/useData';
import { createPlan, updatePlan, retirePlan } from '../db/repo';
import type { Schedule, WorkoutPlanExercise } from '../db/types';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function PlanEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const plans = usePlans(false);
  const exercises = useExercises();
  const phases = usePhases();
  const existing = id ? plans.find((p) => p.id === id) : undefined;

  const [name, setName] = useState('');
  const [phaseTags, setPhaseTags] = useState<string[]>([]);
  const [schedule, setSchedule] = useState<Schedule>({ type: 'every_day' });
  const [planExercises, setPlanExercises] = useState<WorkoutPlanExercise[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (existing) {
      setName(existing.name);
      setPhaseTags(existing.phaseTags);
      setSchedule(existing.schedule);
      setPlanExercises(existing.exercises);
    }
  }, [existing?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const exerciseMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  function addExercise(exerciseId: string) {
    setPlanExercises((list) => [
      ...list,
      {
        exerciseId,
        order: list.length,
        sets: exerciseMap.get(exerciseId)?.defaultSets ?? null,
        reps: exerciseMap.get(exerciseId)?.defaultReps ?? null,
        holdTimeSec: exerciseMap.get(exerciseId)?.defaultHoldTimeSec ?? null,
        weight: null,
      },
    ]);
    setShowPicker(false);
    setSearch('');
  }

  function removeExercise(idx: number) {
    setPlanExercises((list) => list.filter((_, i) => i !== idx).map((e, i) => ({ ...e, order: i })));
  }

  function updateExercise(idx: number, patch: Partial<WorkoutPlanExercise>) {
    setPlanExercises((list) => list.map((e, i) => (i === idx ? { ...e, ...patch } : e)));
  }

  function toggleDay(d: number) {
    setSchedule((s) => {
      const days = new Set(s.days ?? []);
      if (days.has(d)) days.delete(d);
      else days.add(d);
      return { ...s, days: Array.from(days) };
    });
  }

  async function save() {
    if (!name.trim() || planExercises.length === 0) return;
    if (existing) {
      await updatePlan(existing.id, { name: name.trim(), phaseTags, schedule, exercises: planExercises });
    } else {
      await createPlan({ name: name.trim(), phaseTags, schedule, exercises: planExercises });
    }
    navigate('/plans');
  }

  async function remove() {
    if (existing) {
      await retirePlan(existing.id);
      navigate('/plans');
    }
  }

  const filteredExercises = exercises.filter((e) => e.name.toLowerCase().includes(search.toLowerCase()));

  if (showPicker) {
    return (
      <div className="pb-8">
        <TopBar title="Add exercise" back={false} right={<button onClick={() => setShowPicker(false)} className="text-sage font-semibold text-[14px]">Cancel</button>} />
        <div className="px-5 mb-4">
          <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search exercises…" className="w-full bg-white border border-line rounded-2xl px-4 py-3 text-[14px] outline-none" />
        </div>
        <div className="px-5 flex flex-col gap-2 mb-4">
          {filteredExercises.map((e) => (
            <button key={e.id} onClick={() => addExercise(e.id)} className="text-left bg-white border border-line rounded-2xl px-4 py-3">
              <div className="text-[14px] font-medium text-ink">{e.name}</div>
              <div className="text-[12px] text-muted mt-0.5 capitalize">{e.type}</div>
            </button>
          ))}
        </div>
        <div className="px-5">
          <SecondaryButton onClick={() => navigate('/exercises/new')} className="w-full">
            + Create new exercise
          </SecondaryButton>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-8">
      <TopBar title={existing ? 'Edit plan' : 'New plan'} />

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Name</div>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Daily rehab — Phase 3" className="w-full bg-white border border-line rounded-2xl px-4 py-3 text-[15px] outline-none" />
      </div>

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Phase tags (optional)</div>
        <div className="flex gap-2 flex-wrap">
          {phases.map((p) => (
            <GhostChip
              key={p.id}
              active={phaseTags.includes(p.id)}
              onClick={() => setPhaseTags((tags) => (tags.includes(p.id) ? tags.filter((t) => t !== p.id) : [...tags, p.id]))}
            >
              {p.shortName}
            </GhostChip>
          ))}
        </div>
      </div>

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Schedule</div>
        <div className="flex gap-2 mb-3">
          <GhostChip active={schedule.type === 'every_day'} onClick={() => setSchedule({ type: 'every_day' })}>Every day</GhostChip>
          <GhostChip active={schedule.type === 'days_of_week'} onClick={() => setSchedule({ type: 'days_of_week', days: [] })}>Specific days</GhostChip>
          <GhostChip active={schedule.type === 'n_per_week'} onClick={() => setSchedule({ type: 'n_per_week', n: 3 })}>N per week</GhostChip>
        </div>
        {schedule.type === 'days_of_week' && (
          <div className="flex gap-1.5">
            {DAY_LABELS.map((label, d) => (
              <button
                key={d}
                type="button"
                onClick={() => toggleDay(d)}
                className={`flex-1 text-center py-2 rounded-lg text-[12px] font-semibold ${
                  (schedule.days ?? []).includes(d) ? 'bg-sage text-white' : 'bg-white text-faint border border-line'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        {schedule.type === 'n_per_week' && (
          <div className="flex items-center gap-3">
            <input
              type="number"
              min={1}
              max={7}
              value={schedule.n ?? 3}
              onChange={(e) => setSchedule({ type: 'n_per_week', n: Number(e.target.value) })}
              className="w-20 bg-white border border-line rounded-xl px-3 py-2 text-[15px] outline-none"
            />
            <span className="text-[13.5px] text-muted">times per week</span>
          </div>
        )}
      </div>

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Exercises</div>
        <div className="flex flex-col gap-2">
          {planExercises.map((pe, idx) => (
            <div key={idx} className="bg-white border border-line rounded-2xl px-4 py-3">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[14px] font-medium text-ink">{exerciseMap.get(pe.exerciseId)?.name ?? 'Unknown exercise'}</div>
                <button onClick={() => removeExercise(idx)} className="text-[12px] text-rust font-semibold">
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  placeholder="Sets"
                  inputMode="numeric"
                  value={pe.sets ?? ''}
                  onChange={(e) => updateExercise(idx, { sets: e.target.value ? Number(e.target.value) : null })}
                  className="bg-cream/40 border border-line rounded-lg px-2 py-1.5 text-[13px] outline-none text-center"
                />
                <input
                  placeholder="Reps"
                  inputMode="numeric"
                  value={pe.reps ?? ''}
                  onChange={(e) => updateExercise(idx, { reps: e.target.value ? Number(e.target.value) : null })}
                  className="bg-cream/40 border border-line rounded-lg px-2 py-1.5 text-[13px] outline-none text-center"
                />
                <input
                  placeholder="Weight"
                  inputMode="decimal"
                  value={pe.weight ?? ''}
                  onChange={(e) => updateExercise(idx, { weight: e.target.value ? Number(e.target.value) : null })}
                  className="bg-cream/40 border border-line rounded-lg px-2 py-1.5 text-[13px] outline-none text-center"
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setShowPicker(true)}
            className="border-[1.5px] border-dashed border-hairline rounded-2xl px-4 py-3 text-center text-[13.5px] font-semibold text-muted"
          >
            + Add exercise
          </button>
        </div>
      </div>

      <div className="px-5 flex flex-col gap-2.5">
        <PrimaryButton onClick={save} disabled={!name.trim() || planExercises.length === 0}>
          {existing ? 'Save changes' : 'Create plan'}
        </PrimaryButton>
        {existing && (
          <SecondaryButton onClick={remove} className="!text-rust">
            Retire plan
          </SecondaryButton>
        )}
      </div>
    </div>
  );
}
