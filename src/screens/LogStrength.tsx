import { useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { TopBar } from '../components/TopBar';
import { PrimaryButton } from '../components/ui';
import { useStrengthTestTypes } from '../hooks/useData';
import { addStrengthTest } from '../db/repo';
import { calculateLsi, bandForLsi } from '../lib/lsi';

export default function LogStrength() {
  const navigate = useNavigate();
  const testTypes = useStrengthTestTypes();
  const [testTypeId, setTestTypeId] = useState<string | null>(null);
  const [injured, setInjured] = useState('');
  const [uninjured, setUninjured] = useState('');
  const [notes, setNotes] = useState('');

  const activeType = testTypes.find((t) => t.id === testTypeId) ?? testTypes[0];

  const lsi = useMemo(() => {
    const i = Number(injured);
    const u = Number(uninjured);
    if (!injured || !uninjured || Number.isNaN(i) || Number.isNaN(u)) return null;
    return calculateLsi(i, u);
  }, [injured, uninjured]);

  const band = useMemo(() => {
    if (lsi == null || !activeType) return undefined;
    return bandForLsi(lsi, activeType.lsiBands);
  }, [lsi, activeType]);

  async function save() {
    if (!activeType || !injured || !uninjured) return;
    await addStrengthTest({
      testTypeId: activeType.id,
      injuredValue: Number(injured),
      uninjuredValue: Number(uninjured),
      notes: notes || undefined,
    });
    navigate('/');
  }

  return (
    <div className="pb-8">
      <TopBar title="Strength test" subtitle="Log both legs to calculate LSI" />

      <div className="px-5 mb-5 flex gap-2 overflow-x-auto no-scrollbar">
        {testTypes.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTestTypeId(t.id)}
            className={`flex-shrink-0 px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap ${
              (activeType?.id ?? '') === t.id ? 'bg-sage text-white' : 'bg-white text-ink border border-line'
            }`}
          >
            {t.name}
          </button>
        ))}
        <Link to="/settings/tests" className="flex-shrink-0 px-3.5 py-2 rounded-full text-[13px] font-semibold text-muted border border-dashed border-hairline">
          + Custom test
        </Link>
      </div>

      {activeType && (
        <>
          <div className="px-5 mb-5 flex gap-2.5">
            <label className="flex-1 bg-white border border-line rounded-2xl px-4 py-3.5">
              <div className="text-[12px] text-muted mb-1">Injured leg</div>
              <div className="flex items-baseline gap-1">
                <input
                  type="number"
                  inputMode="decimal"
                  value={injured}
                  onChange={(e) => setInjured(e.target.value)}
                  className="w-full font-serif text-[22px] font-bold text-ink outline-none"
                  placeholder="0"
                  autoFocus
                />
                <span className="text-[13px] text-muted">{activeType.unit}</span>
              </div>
            </label>
            <label className="flex-1 bg-white border border-line rounded-2xl px-4 py-3.5">
              <div className="text-[12px] text-muted mb-1">Uninjured leg</div>
              <div className="flex items-baseline gap-1">
                <input
                  type="number"
                  inputMode="decimal"
                  value={uninjured}
                  onChange={(e) => setUninjured(e.target.value)}
                  className="w-full font-serif text-[22px] font-bold text-ink outline-none"
                  placeholder="0"
                />
                <span className="text-[13px] text-muted">{activeType.unit}</span>
              </div>
            </label>
          </div>

          <div className="mx-5 mb-6 bg-sage-tint rounded-[22px] px-5 py-6 text-center">
            <div className="text-[12px] font-semibold text-sage-dark uppercase tracking-wide">Limb Symmetry Index</div>
            <div className="font-serif text-[44px] font-bold text-sage-dark mt-2">{lsi != null ? `${lsi}%` : '—'}</div>
            <div className="text-[13px] text-sage-dark opacity-75 mt-1">
              {band ? band.label : 'Enter both values to calculate'}
            </div>
          </div>

          <div className="px-5 mb-6">
            <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2.5">Notes</div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Test conditions, equipment, how it felt…"
              className="w-full bg-white border border-line rounded-2xl px-4 py-3 text-[13.5px] text-ink outline-none resize-none"
            />
          </div>

          <div className="px-5">
            <PrimaryButton onClick={save} disabled={!injured || !uninjured}>
              Save test
            </PrimaryButton>
          </div>
        </>
      )}
    </div>
  );
}
