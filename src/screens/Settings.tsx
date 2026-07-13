import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from '../components/ui';
import { useProfile, useSettings } from '../hooks/useData';
import { updateProfile, updateSettings } from '../db/repo';

export default function Settings() {
  const profile = useProfile();
  const settings = useSettings();
  const [editingDates, setEditingDates] = useState(false);

  if (!profile) return null;

  return (
    <div className="pt-4 pb-8">
      <div className="px-5 mb-5">
        <h1 className="font-serif text-[26px] font-semibold text-ink">Settings</h1>
      </div>

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Recovery</div>
        <div className="bg-white rounded-[18px] border border-line overflow-hidden">
          {editingDates ? (
            <div className="p-4 flex flex-col gap-3">
              <label className="block">
                <div className="text-[11.5px] text-muted mb-1">Injury date</div>
                <input
                  type="date"
                  defaultValue={profile.injuryDate ?? ''}
                  onChange={(e) => updateProfile({ injuryDate: e.target.value || null })}
                  className="w-full bg-cream/30 border border-line rounded-xl px-3 py-2 text-[14px]"
                />
              </label>
              <label className="block">
                <div className="text-[11.5px] text-muted mb-1">Surgery date</div>
                <input
                  type="date"
                  defaultValue={profile.surgeryDate ?? ''}
                  onChange={(e) => updateProfile({ surgeryDate: e.target.value || null })}
                  className="w-full bg-cream/30 border border-line rounded-xl px-3 py-2 text-[14px]"
                />
              </label>
              <button onClick={() => setEditingDates(false)} className="text-[13px] text-sage font-semibold text-right">
                Done
              </button>
            </div>
          ) : (
            <button onClick={() => setEditingDates(true)} className="w-full text-left">
              <Row label="Surgery date" value={profile.surgeryDate ? formatDate(profile.surgeryDate) : 'Not scheduled'} />
              <Row label="Injury date" value={profile.injuryDate ? formatDate(profile.injuryDate) : '—'} border={false} />
            </button>
          )}
        </div>
        <Link to="/settings/protocol" className="mt-2.5 flex items-center justify-between bg-white rounded-[18px] border border-line px-4 py-3.5">
          <span className="text-[14.5px] text-ink">Edit protocol / phases</span>
          <ChevronRight />
        </Link>
        <Link to="/settings/tests" className="mt-2.5 flex items-center justify-between bg-white rounded-[18px] border border-line px-4 py-3.5">
          <span className="text-[14.5px] text-ink">Strength test types &amp; LSI targets</span>
          <ChevronRight />
        </Link>
      </div>

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">App</div>
        <div className="bg-white rounded-[18px] border border-line overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-line">
            <span className="text-[14.5px] text-ink">Daily reminder</span>
            <button
              onClick={() => updateSettings({ reminderEnabled: !settings?.reminderEnabled })}
              className={`w-11 h-6.5 rounded-full relative transition ${settings?.reminderEnabled ? 'bg-sage' : 'bg-line'}`}
              style={{ width: 44, height: 26 }}
            >
              <div
                className="w-[22px] h-[22px] rounded-full bg-white absolute top-[2px] transition-all"
                style={{ left: settings?.reminderEnabled ? 20 : 2 }}
              />
            </button>
          </div>
          <Link to="/export" className="flex items-center justify-between px-4 py-3.5">
            <span className="text-[14.5px] text-ink">Export data (PDF/CSV)</span>
            <ChevronRight />
          </Link>
        </div>
      </div>

      <div className="px-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Data</div>
        <Link to="/import" className="flex items-center justify-between bg-white rounded-[18px] border border-line px-4 py-3.5">
          <span className="text-[14.5px] text-ink">Import data (CSV)</span>
          <ChevronRight />
        </Link>
      </div>
    </div>
  );
}

function Row({ label, value, border = true }: { label: string; value: string; border?: boolean }) {
  return (
    <div className={`flex items-center justify-between px-4 py-3.5 ${border ? 'border-b border-line' : ''}`}>
      <span className="text-[14.5px] text-ink">{label}</span>
      <span className="text-[13.5px] text-muted">{value}</span>
    </div>
  );
}

function formatDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}
