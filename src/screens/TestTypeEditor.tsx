import { useState } from 'react';
import { TopBar } from '../components/TopBar';
import { PrimaryButton } from '../components/ui';
import { useStrengthTestTypes } from '../hooks/useData';
import { createStrengthTestType, updateStrengthTestType } from '../db/repo';
import type { StrengthTestType } from '../db/types';

const UNITS: StrengthTestType['unit'][] = ['kg', 'lbs', 'reps', 'seconds', 'cm', 'Nm'];

export default function TestTypeEditor() {
  const testTypes = useStrengthTestTypes(false);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUnit, setNewUnit] = useState<StrengthTestType['unit']>('kg');

  async function addNew() {
    if (!newName.trim()) return;
    await createStrengthTestType({
      name: newName.trim(),
      unit: newUnit,
      lsiBands: [
        { label: 'Needs work', min: 0, color: 'red' },
        { label: 'Progressing', min: 70, color: 'amber' },
        { label: 'On target', min: 90, color: 'green' },
      ],
    });
    setNewName('');
    setShowNew(false);
  }

  return (
    <div className="pb-8">
      <TopBar
        title="Strength tests"
        subtitle="LSI colour bands are configurable per test"
        right={
          <button onClick={() => setShowNew((v) => !v)} className="text-sage font-semibold text-[14px]">
            + New
          </button>
        }
      />

      {showNew && (
        <div className="px-5 mb-5 bg-white border border-line rounded-2xl p-4">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Test name"
            className="w-full bg-cream/30 border border-line rounded-xl px-3 py-2 text-[14px] mb-2.5"
          />
          <div className="flex gap-2 mb-3 flex-wrap">
            {UNITS.map((u) => (
              <button
                key={u}
                onClick={() => setNewUnit(u)}
                className={`px-3 py-1.5 rounded-full text-[12px] font-semibold ${newUnit === u ? 'bg-sage text-white' : 'bg-cream/40 text-ink border border-line'}`}
              >
                {u}
              </button>
            ))}
          </div>
          <PrimaryButton onClick={addNew} className="w-full !py-2.5">
            Add test type
          </PrimaryButton>
        </div>
      )}

      <div className="px-5 flex flex-col gap-3">
        {testTypes.map((t) => (
          <TestTypeCard key={t.id} type={t} />
        ))}
      </div>
    </div>
  );
}

function TestTypeCard({ type }: { type: StrengthTestType }) {
  const [amberMin, setAmberMin] = useState(type.lsiBands.find((b) => b.color === 'amber')?.min ?? 70);
  const [greenMin, setGreenMin] = useState(type.lsiBands.find((b) => b.color === 'green')?.min ?? 90);

  function save() {
    updateStrengthTestType(type.id, {
      lsiBands: [
        { label: 'Needs work', min: 0, color: 'red' },
        { label: 'Progressing', min: Number(amberMin), color: 'amber' },
        { label: 'On target', min: Number(greenMin), color: 'green' },
      ],
    });
  }

  return (
    <div className="bg-white border border-line rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="text-[14.5px] font-medium text-ink">{type.name}</div>
        <div className="text-[12px] text-muted">{type.unit}</div>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <label className="block">
          <div className="text-[11px] text-amber mb-1 font-semibold">Amber threshold (%)</div>
          <input
            value={amberMin}
            onChange={(e) => setAmberMin(Number(e.target.value))}
            onBlur={save}
            inputMode="numeric"
            className="w-full bg-amber-tint border border-line rounded-xl px-3 py-2 text-[14px]"
          />
        </label>
        <label className="block">
          <div className="text-[11px] text-sage-dark mb-1 font-semibold">Green threshold (%)</div>
          <input
            value={greenMin}
            onChange={(e) => setGreenMin(Number(e.target.value))}
            onBlur={save}
            inputMode="numeric"
            className="w-full bg-sage-tint border border-line rounded-xl px-3 py-2 text-[14px]"
          />
        </label>
      </div>
    </div>
  );
}
