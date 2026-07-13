import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { TopBar } from '../components/TopBar';
import { PrimaryButton, SecondaryButton, GhostChip } from '../components/ui';
import { useExercises, usePhases } from '../hooks/useData';
import { createExercise, updateExercise, retireExercise } from '../db/repo';
import type { DemoMedia, ExerciseType } from '../db/types';

const TYPES: { value: ExerciseType; label: string }[] = [
  { value: 'strength', label: 'Strength' },
  { value: 'rom', label: 'ROM / mobility' },
  { value: 'balance', label: 'Balance' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'plyo', label: 'Plyometric' },
  { value: 'sport', label: 'Sport-specific' },
];

export default function ExerciseEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const exercises = useExercises(false);
  const phases = usePhases();
  const existing = id ? exercises.find((e) => e.id === id) : undefined;

  const [name, setName] = useState('');
  const [type, setType] = useState<ExerciseType>('strength');
  const [phaseTags, setPhaseTags] = useState<string[]>([]);
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [hold, setHold] = useState('');
  const [equipment, setEquipment] = useState('');
  const [notes, setNotes] = useState('');
  const [refUrl, setRefUrl] = useState('');
  const [demoMedia, setDemoMedia] = useState<DemoMedia | null>(null);
  const [demoUrlInput, setDemoUrlInput] = useState('');

  useEffect(() => {
    if (existing) {
      setName(existing.name);
      setType(existing.type);
      setPhaseTags(existing.phaseTags);
      setSets(existing.defaultSets?.toString() ?? '');
      setReps(existing.defaultReps?.toString() ?? '');
      setHold(existing.defaultHoldTimeSec?.toString() ?? '');
      setEquipment(existing.equipment ?? '');
      setNotes(existing.physioNotes ?? '');
      setRefUrl(existing.referenceUrl ?? '');
      setDemoMedia(existing.demoMedia ?? null);
      if (existing.demoMedia?.url) setDemoUrlInput(existing.demoMedia.url);
    }
  }, [existing?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const kind: DemoMedia['kind'] = file.type.startsWith('video')
        ? 'video'
        : file.type === 'image/gif'
        ? 'gif'
        : 'image';
      setDemoMedia({ kind, dataUrl: reader.result as string });
    };
    reader.readAsDataURL(file);
  }

  async function save() {
    if (!name.trim()) return;
    const data = {
      name: name.trim(),
      type,
      phaseTags,
      defaultSets: sets ? Number(sets) : null,
      defaultReps: reps ? Number(reps) : null,
      defaultHoldTimeSec: hold ? Number(hold) : null,
      equipment: equipment || undefined,
      physioNotes: notes || undefined,
      referenceUrl: refUrl || undefined,
      demoMedia: demoMedia ?? (demoUrlInput ? { kind: 'url' as const, url: demoUrlInput } : null),
    };
    if (existing) {
      await updateExercise(existing.id, data);
    } else {
      await createExercise(data);
    }
    navigate(-1);
  }

  async function remove() {
    if (existing) {
      await retireExercise(existing.id);
      navigate('/exercises');
    }
  }

  return (
    <div className="pb-8">
      <TopBar title={existing ? 'Edit exercise' : 'New exercise'} />

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Name</div>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Banded lateral walks" className="w-full bg-white border border-line rounded-2xl px-4 py-3 text-[15px] outline-none" />
      </div>

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Type</div>
        <div className="flex gap-2 flex-wrap">
          {TYPES.map((t) => (
            <GhostChip key={t.value} active={type === t.value} onClick={() => setType(t.value)}>
              {t.label}
            </GhostChip>
          ))}
        </div>
      </div>

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Phase tags</div>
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
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Defaults</div>
        <div className="grid grid-cols-3 gap-2.5">
          <label className="bg-white border border-line rounded-2xl px-3 py-2.5">
            <div className="text-[11px] text-muted mb-1">Sets</div>
            <input value={sets} onChange={(e) => setSets(e.target.value)} inputMode="numeric" className="w-full text-[15px] outline-none" placeholder="—" />
          </label>
          <label className="bg-white border border-line rounded-2xl px-3 py-2.5">
            <div className="text-[11px] text-muted mb-1">Reps</div>
            <input value={reps} onChange={(e) => setReps(e.target.value)} inputMode="numeric" className="w-full text-[15px] outline-none" placeholder="—" />
          </label>
          <label className="bg-white border border-line rounded-2xl px-3 py-2.5">
            <div className="text-[11px] text-muted mb-1">Hold (s)</div>
            <input value={hold} onChange={(e) => setHold(e.target.value)} inputMode="numeric" className="w-full text-[15px] outline-none" placeholder="—" />
          </label>
        </div>
      </div>

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Equipment</div>
        <input value={equipment} onChange={(e) => setEquipment(e.target.value)} placeholder="e.g. red resistance band" className="w-full bg-white border border-line rounded-2xl px-4 py-3 text-[14px] outline-none" />
      </div>

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Physio notes / instructions</div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Paste exactly what your physio wrote…"
          className="w-full bg-white border border-line rounded-2xl px-4 py-3 text-[13.5px] text-ink outline-none resize-none"
        />
      </div>

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Reference link</div>
        <input value={refUrl} onChange={(e) => setRefUrl(e.target.value)} placeholder="https://…" className="w-full bg-white border border-line rounded-2xl px-4 py-3 text-[14px] outline-none" />
      </div>

      <div className="px-5 mb-6">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Demonstration media</div>
        {demoMedia?.dataUrl && (
          <div className="mb-2.5 rounded-2xl overflow-hidden border border-line">
            {demoMedia.kind === 'video' ? (
              <video src={demoMedia.dataUrl} controls className="w-full max-h-[180px]" />
            ) : (
              <img src={demoMedia.dataUrl} alt="Demo preview" className="w-full max-h-[180px] object-cover" />
            )}
          </div>
        )}
        <label className="block bg-white border border-dashed border-hairline rounded-2xl px-4 py-3.5 text-center text-[13px] font-semibold text-muted mb-2.5 cursor-pointer">
          Upload GIF / video / image
          <input
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </label>
        <input
          value={demoUrlInput}
          onChange={(e) => {
            setDemoUrlInput(e.target.value);
            setDemoMedia(e.target.value ? { kind: 'url', url: e.target.value } : null);
          }}
          placeholder="or paste a YouTube / reference URL"
          className="w-full bg-white border border-line rounded-2xl px-4 py-3 text-[14px] outline-none"
        />
      </div>

      <div className="px-5 flex flex-col gap-2.5">
        <PrimaryButton onClick={save} disabled={!name.trim()}>
          {existing ? 'Save changes' : 'Add exercise'}
        </PrimaryButton>
        {existing && existing.source === 'custom' && (
          <SecondaryButton onClick={remove} className="!text-rust">
            Retire exercise
          </SecondaryButton>
        )}
      </div>
    </div>
  );
}
