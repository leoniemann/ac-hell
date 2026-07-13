import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopBar } from '../components/TopBar';
import { PrimaryButton } from '../components/ui';
import { useTodayMetric } from '../hooks/useData';
import { upsertDailyMetric } from '../db/repo';

const SWELLING_OPTIONS = [
  { value: 0, label: 'None' },
  { value: 1, label: 'Mild' },
  { value: 2, label: 'Moderate' },
  { value: 3, label: 'Severe' },
];

export default function LogMetrics() {
  const navigate = useNavigate();
  const existing = useTodayMetric();
  const todayStr = new Date().toISOString().slice(0, 10);

  const [pain, setPain] = useState<number | null>(null);
  const [swelling, setSwelling] = useState<number | null>(null);
  const [flexion, setFlexion] = useState('');
  const [extension, setExtension] = useState('');
  const [midPatella, setMidPatella] = useState('');
  const [aboveKnee, setAboveKnee] = useState('');
  const [notes, setNotes] = useState('');
  const [useCircumference, setUseCircumference] = useState(false);

  useEffect(() => {
    if (existing) {
      setPain(existing.painScore ?? null);
      setSwelling(existing.swellingScore ?? null);
      setFlexion(existing.romFlexion?.toString() ?? '');
      setExtension(existing.romExtension?.toString() ?? '');
      setMidPatella(existing.swellingCircumferenceMidPatellaCm?.toString() ?? '');
      setAboveKnee(existing.swellingCircumference10cmAbovePatellaCm?.toString() ?? '');
      setNotes(existing.notes ?? '');
      if (existing.swellingCircumferenceMidPatellaCm != null) setUseCircumference(true);
    }
  }, [existing]);

  async function save() {
    await upsertDailyMetric({
      date: todayStr,
      painScore: pain,
      swellingScore: useCircumference ? null : swelling,
      swellingCircumferenceMidPatellaCm: useCircumference && midPatella ? Number(midPatella) : null,
      swellingCircumference10cmAbovePatellaCm: useCircumference && aboveKnee ? Number(aboveKnee) : null,
      romFlexion: flexion ? Number(flexion) : null,
      romExtension: extension ? Number(extension) : null,
      notes: notes || undefined,
    });
    navigate('/');
  }

  return (
    <div className="pb-8">
      <TopBar title="Log today" subtitle={new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} />

      <div className="px-5 mb-6">
        <div className="flex justify-between items-baseline mb-2.5">
          <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide">Pain</div>
          <div className="font-serif text-[20px] font-bold text-sage-dark">{pain != null ? `${pain} / 10` : '—'}</div>
        </div>
        <div className="flex gap-1">
          {Array.from({ length: 11 }, (_, n) => n).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setPain(n)}
              className={`flex-1 h-[34px] rounded-lg text-[11px] font-semibold flex items-center justify-center ${
                pain === n ? 'bg-terracotta text-white' : 'bg-white text-faint border border-line'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 mb-6">
        <div className="flex justify-between items-baseline mb-2.5">
          <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide">Swelling</div>
          <button type="button" onClick={() => setUseCircumference((v) => !v)} className="text-[12px] text-sage font-semibold">
            {useCircumference ? 'Use simple scale' : 'Use measurements (cm)'}
          </button>
        </div>
        {useCircumference ? (
          <div className="flex gap-2.5">
            <label className="flex-1 bg-white border border-line rounded-2xl px-4 py-3">
              <div className="text-[11.5px] text-muted mb-1">Mid-patella (cm)</div>
              <input
                type="number"
                inputMode="decimal"
                value={midPatella}
                onChange={(e) => setMidPatella(e.target.value)}
                className="w-full text-[16px] text-ink outline-none"
                placeholder="—"
              />
            </label>
            <label className="flex-1 bg-white border border-line rounded-2xl px-4 py-3">
              <div className="text-[11.5px] text-muted mb-1">10cm above (cm)</div>
              <input
                type="number"
                inputMode="decimal"
                value={aboveKnee}
                onChange={(e) => setAboveKnee(e.target.value)}
                className="w-full text-[16px] text-ink outline-none"
                placeholder="—"
              />
            </label>
          </div>
        ) : (
          <div className="flex gap-2">
            {SWELLING_OPTIONS.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setSwelling(s.value)}
                className={`flex-1 text-center py-3 rounded-2xl text-[13.5px] font-semibold border ${
                  swelling === s.value ? 'bg-terracotta-tint text-terracotta border-terracotta' : 'bg-white text-ink border-line'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="px-5 mb-6">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2.5">Range of motion</div>
        <div className="flex gap-2.5">
          <label className="flex-1 bg-white border border-line rounded-2xl px-4 py-3.5">
            <div className="text-[12px] text-muted mb-1">Flexion</div>
            <div className="flex items-baseline gap-1">
              <input
                type="number"
                inputMode="numeric"
                value={flexion}
                onChange={(e) => setFlexion(e.target.value)}
                className="w-full font-serif text-[22px] font-bold text-ink outline-none"
                placeholder="—"
              />
              <span className="text-[14px] text-muted">°</span>
            </div>
          </label>
          <label className="flex-1 bg-white border border-line rounded-2xl px-4 py-3.5">
            <div className="text-[12px] text-muted mb-1">Extension</div>
            <div className="flex items-baseline gap-1">
              <input
                type="number"
                inputMode="numeric"
                value={extension}
                onChange={(e) => setExtension(e.target.value)}
                className="w-full font-serif text-[22px] font-bold text-ink outline-none"
                placeholder="—"
              />
              <span className="text-[14px] text-muted">°</span>
            </div>
          </label>
        </div>
      </div>

      <div className="px-5 mb-6">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2.5">Notes</div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Anything worth remembering about today…"
          className="w-full bg-white border border-line rounded-2xl px-4 py-3 text-[13.5px] text-ink outline-none resize-none"
        />
      </div>

      <div className="px-5">
        <PrimaryButton onClick={save}>Save today's log</PrimaryButton>
      </div>
    </div>
  );
}
