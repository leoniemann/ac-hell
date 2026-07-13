import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopBar } from '../components/TopBar';
import { PrimaryButton, SecondaryButton } from '../components/ui';
import { usePlans, useExercises, useExerciseLogs } from '../hooks/useData';
import { buildTodaysPlan, type TodaysPlanItem } from '../lib/todaysPlan';
import { addExerciseLog, startSession, completeSession } from '../db/repo';

type QueueItem = TodaysPlanItem & { adhoc?: boolean };

export default function LogSession() {
  const navigate = useNavigate();
  const plans = usePlans();
  const exercises = useExercises();
  const logs = useExerciseLogs();
  const todayStr = new Date().toISOString().slice(0, 10);
  const todaysLogs = useMemo(() => logs.filter((l) => l.date === todayStr), [logs, todayStr]);

  const basePlanRaw = useMemo(() => buildTodaysPlan(plans, exercises, todaysLogs), [plans, exercises, todaysLogs]);
  const [extraQueue, setExtraQueue] = useState<QueueItem[]>([]);
  const [doneExtraIds, setDoneExtraIds] = useState<Set<string>>(new Set());
  const [skippedBaseIds, setSkippedBaseIds] = useState<Set<string>>(new Set());
  const [showPicker, setShowPicker] = useState(false);
  const [search, setSearch] = useState('');
  const [sessionIds, setSessionIds] = useState<Record<string, string>>({});

  const queue: QueueItem[] = useMemo(() => {
    const base = basePlanRaw.map((item, i) => ({
      ...item,
      done: item.done || skippedBaseIds.has(item.planId + item.planExercise.exerciseId + i),
    }));
    const extras = extraQueue.map((e, i) => ({ ...e, done: doneExtraIds.has(e.planExercise.exerciseId + i) }));
    return [...base, ...extras];
  }, [basePlanRaw, extraQueue, doneExtraIds, skippedBaseIds]);

  const currentIndex = queue.findIndex((i) => !i.done);
  const current = currentIndex >= 0 ? queue[currentIndex] : null;
  const doneCount = queue.filter((i) => i.done).length;

  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');
  const [rpe, setRpe] = useState<number | null>(null);
  const [notes, setNotes] = useState('');

  function resetForm(item: QueueItem | null) {
    setSets(item?.planExercise.sets != null ? String(item.planExercise.sets) : item?.exercise?.defaultSets != null ? String(item.exercise.defaultSets) : '');
    setReps(item?.planExercise.reps != null ? String(item.planExercise.reps) : item?.exercise?.defaultReps != null ? String(item.exercise.defaultReps) : '');
    setWeight(item?.planExercise.weight != null ? String(item.planExercise.weight) : '');
    setRpe(null);
    setNotes('');
  }

  useMemo(() => resetForm(current), [current?.planExercise.exerciseId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function markComplete() {
    if (!current) return;
    let sid: string | null = null;
    if (!current.adhoc) {
      sid = sessionIds[current.planId] ?? null;
      if (!sid) {
        const session = await startSession(current.planId);
        sid = session.id;
        setSessionIds((m) => ({ ...m, [current.planId]: sid! }));
      }
    }
    await addExerciseLog(sid, {
      exerciseId: current.planExercise.exerciseId,
      sets: sets ? Number(sets) : null,
      reps: reps ? Number(reps) : null,
      weight: weight ? Number(weight) : null,
      rpe,
      notes: notes || undefined,
      complete: true,
    });

    if (current.adhoc) {
      setDoneExtraIds((s) => new Set(s).add(current.planExercise.exerciseId + currentIndex));
    }
    // basePlan recomputes reactively from logs via useLiveQuery, marking it done automatically.
  }

  async function finishSession() {
    for (const sid of Object.values(sessionIds)) {
      await completeSession(sid, 'complete');
    }
    navigate('/');
  }

  function addAdhoc(exerciseId: string) {
    setExtraQueue((q) => [
      ...q,
      {
        planId: 'adhoc',
        planName: 'Ad-hoc',
        planExercise: { exerciseId, order: 999, sets: null, reps: null, holdTimeSec: null, weight: null },
        exercise: exercises.find((e) => e.id === exerciseId),
        done: false,
        adhoc: true,
      },
    ]);
    setShowPicker(false);
    setSearch('');
  }

  const filteredExercises = exercises.filter((e) => e.name.toLowerCase().includes(search.toLowerCase()));

  if (showPicker) {
    return (
      <div className="pb-8">
        <TopBar title="Add exercise" subtitle="Log something extra" back={false} right={
          <button onClick={() => setShowPicker(false)} className="text-sage font-semibold text-[14px]">Cancel</button>
        } />
        <div className="px-5 mb-4">
          <input
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercises…"
            className="w-full bg-white border border-line rounded-2xl px-4 py-3 text-[14px] outline-none"
          />
        </div>
        <div className="px-5 flex flex-col gap-2">
          {filteredExercises.map((e) => (
            <button
              key={e.id}
              onClick={() => addAdhoc(e.id)}
              className="text-left bg-white border border-line rounded-2xl px-4 py-3"
            >
              <div className="text-[14px] font-medium text-ink">{e.name}</div>
              <div className="text-[12px] text-muted mt-0.5 capitalize">{e.type}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="pb-8 flex flex-col min-h-[70vh]">
        <TopBar title="Session" back />
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
          {queue.length > 0 ? (
            <>
              <div className="font-serif text-[22px] font-semibold text-ink mb-2">Session complete 🎉</div>
              <p className="text-[13.5px] text-muted mb-6">
                {doneCount} of {queue.length} exercises logged today.
              </p>
              <PrimaryButton onClick={finishSession} className="w-full">
                Done
              </PrimaryButton>
            </>
          ) : (
            <>
              <div className="font-serif text-[20px] font-semibold text-ink mb-2">Nothing scheduled today</div>
              <p className="text-[13.5px] text-muted mb-6">Log an exercise your physio added on the spot.</p>
              <PrimaryButton onClick={() => setShowPicker(true)} className="w-full">
                + Log ad-hoc exercise
              </PrimaryButton>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="pb-8 flex flex-col min-h-screen">
      <TopBar title={current.planName} subtitle={`Exercise ${currentIndex + 1} of ${queue.length}`} />

      <div className="px-5 mb-4 flex gap-1">
        {queue.map((item, i) => (
          <div key={i} className={`flex-1 h-1.5 rounded-full ${item.done ? 'bg-sage' : i === currentIndex ? 'bg-terracotta' : 'bg-line'}`} />
        ))}
      </div>

      <div className="flex-1 px-5 overflow-y-auto no-scrollbar">
        <div className="font-serif text-[22px] font-semibold text-ink mb-1">{current.exercise?.name ?? 'Exercise'}</div>
        {current.exercise?.physioNotes && (
          <div className="text-[13px] text-muted italic mb-4 leading-relaxed">&ldquo;{current.exercise.physioNotes}&rdquo;</div>
        )}

        {current.exercise?.demoMedia && (
          <div className="rounded-2xl overflow-hidden mb-4 border border-line bg-sage-tint">
            {current.exercise.demoMedia.kind === 'video' && current.exercise.demoMedia.dataUrl && (
              <video src={current.exercise.demoMedia.dataUrl} controls className="w-full max-h-[220px]" />
            )}
            {(current.exercise.demoMedia.kind === 'image' || current.exercise.demoMedia.kind === 'gif') && current.exercise.demoMedia.dataUrl && (
              <img src={current.exercise.demoMedia.dataUrl} alt="Demo" className="w-full max-h-[220px] object-cover" />
            )}
            {current.exercise.demoMedia.url && (
              <a href={current.exercise.demoMedia.url} target="_blank" rel="noreferrer" className="block px-4 py-3 text-[13px] text-sage-dark font-medium">
                View reference ↗
              </a>
            )}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2.5 mb-5">
          <label className="bg-white border border-line rounded-2xl px-3 py-3">
            <div className="text-[11px] text-muted mb-1">Sets</div>
            <input value={sets} onChange={(e) => setSets(e.target.value)} inputMode="numeric" className="w-full text-[16px] font-semibold outline-none" placeholder="—" />
          </label>
          <label className="bg-white border border-line rounded-2xl px-3 py-3">
            <div className="text-[11px] text-muted mb-1">Reps</div>
            <input value={reps} onChange={(e) => setReps(e.target.value)} inputMode="numeric" className="w-full text-[16px] font-semibold outline-none" placeholder="—" />
          </label>
          <label className="bg-white border border-line rounded-2xl px-3 py-3">
            <div className="text-[11px] text-muted mb-1">Weight</div>
            <input value={weight} onChange={(e) => setWeight(e.target.value)} inputMode="decimal" className="w-full text-[16px] font-semibold outline-none" placeholder="—" />
          </label>
        </div>

        <div className="mb-5">
          <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Effort (RPE)</div>
          <div className="flex gap-1">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRpe(n)}
                className={`flex-1 h-2 rounded-full ${rpe != null && n <= rpe ? 'bg-terracotta' : 'bg-line'}`}
              />
            ))}
          </div>
        </div>

        <div className="mb-5">
          <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Notes</div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="How did it feel?"
            className="w-full bg-white border border-line rounded-2xl px-4 py-3 text-[13.5px] text-ink outline-none resize-none"
          />
        </div>

        <button type="button" onClick={() => setShowPicker(true)} className="text-[13px] text-sage font-semibold mb-4">
          + Add ad-hoc exercise
        </button>
      </div>

      <div className="px-5 pt-3 pb-2 border-t border-line bg-white flex gap-2.5">
        <SecondaryButton
          className="flex-1"
          onClick={() => {
            if (current.adhoc) {
              setDoneExtraIds((s) => new Set(s).add(current.planExercise.exerciseId + currentIndex));
            } else {
              setSkippedBaseIds((s) => new Set(s).add(current.planId + current.planExercise.exerciseId + currentIndex));
            }
          }}
        >
          Skip
        </SecondaryButton>
        <PrimaryButton className="flex-[2]" onClick={markComplete}>
          Mark complete
        </PrimaryButton>
      </div>
    </div>
  );
}
