import { useState } from 'react';
import { TopBar } from '../components/TopBar';
import { usePhases } from '../hooks/useData';
import { updatePhase } from '../db/repo';
import type { Phase } from '../db/types';

export default function ProtocolEditor() {
  const phases = usePhases();
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="pb-8">
      <TopBar title="Protocol / phases" subtitle="Editable — replace with your surgeon's protocol anytime" />

      <div className="px-5 flex flex-col gap-2.5">
        {phases.map((p) => (
          <div key={p.id} className="bg-white border border-line rounded-2xl overflow-hidden">
            <button
              onClick={() => setOpenId(openId === p.id ? null : p.id)}
              className="w-full flex items-center justify-between px-4 py-3.5 text-left"
            >
              <div>
                <div className="text-[14.5px] font-medium text-ink">{p.name}</div>
                <div className="text-[12px] text-muted mt-0.5">{p.timingLabel}</div>
              </div>
              <span className="text-[12px] text-sage font-semibold">{openId === p.id ? 'Close' : 'Edit'}</span>
            </button>
            {openId === p.id && <PhaseForm phase={p} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function PhaseForm({ phase }: { phase: Phase }) {
  const [name, setName] = useState(phase.name);
  const [timingLabel, setTimingLabel] = useState(phase.timingLabel);
  const [startOffset, setStartOffset] = useState(String(phase.startDayOffset));
  const [endOffset, setEndOffset] = useState(phase.endDayOffset != null ? String(phase.endDayOffset) : '');
  const [focus, setFocus] = useState(phase.focus);
  const [exitCriteria, setExitCriteria] = useState(phase.exitCriteria.join('\n'));

  function save() {
    updatePhase(phase.id, {
      name,
      timingLabel,
      startDayOffset: Number(startOffset) || 0,
      endDayOffset: endOffset ? Number(endOffset) : null,
      focus,
      exitCriteria: exitCriteria.split('\n').map((s) => s.trim()).filter(Boolean),
    });
  }

  return (
    <div className="px-4 pb-4 border-t border-line pt-3 flex flex-col gap-3">
      <label className="block">
        <div className="text-[11.5px] text-muted mb-1">Name</div>
        <input value={name} onChange={(e) => setName(e.target.value)} onBlur={save} className="w-full bg-cream/30 border border-line rounded-xl px-3 py-2 text-[14px]" />
      </label>
      <label className="block">
        <div className="text-[11.5px] text-muted mb-1">Timing label</div>
        <input value={timingLabel} onChange={(e) => setTimingLabel(e.target.value)} onBlur={save} className="w-full bg-cream/30 border border-line rounded-xl px-3 py-2 text-[14px]" />
      </label>
      <div className="grid grid-cols-2 gap-2.5">
        <label className="block">
          <div className="text-[11.5px] text-muted mb-1">Start day offset</div>
          <input value={startOffset} onChange={(e) => setStartOffset(e.target.value)} onBlur={save} inputMode="numeric" className="w-full bg-cream/30 border border-line rounded-xl px-3 py-2 text-[14px]" />
        </label>
        <label className="block">
          <div className="text-[11.5px] text-muted mb-1">End day offset</div>
          <input value={endOffset} onChange={(e) => setEndOffset(e.target.value)} onBlur={save} inputMode="numeric" placeholder="open-ended" className="w-full bg-cream/30 border border-line rounded-xl px-3 py-2 text-[14px]" />
        </label>
      </div>
      <label className="block">
        <div className="text-[11.5px] text-muted mb-1">Focus</div>
        <textarea value={focus} onChange={(e) => setFocus(e.target.value)} onBlur={save} rows={2} className="w-full bg-cream/30 border border-line rounded-xl px-3 py-2 text-[13.5px] resize-none" />
      </label>
      <label className="block">
        <div className="text-[11.5px] text-muted mb-1">Exit criteria (one per line)</div>
        <textarea value={exitCriteria} onChange={(e) => setExitCriteria(e.target.value)} onBlur={save} rows={4} className="w-full bg-cream/30 border border-line rounded-xl px-3 py-2 text-[13.5px] resize-none" />
      </label>
    </div>
  );
}
