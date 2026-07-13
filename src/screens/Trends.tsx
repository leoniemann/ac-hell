import { useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { GhostChip } from '../components/ui';
import {
  usePhases,
  useDailyMetrics,
  useStrengthTests,
  useStrengthTestTypes,
  usePlans,
  useSessions,
  useProfile,
} from '../hooks/useData';
import { calculateLsi } from '../lib/lsi';
import { weeklyCompletionCount } from '../lib/schedule';
import { format, parseISO, addDays } from 'date-fns';
import type { Phase } from '../db/types';

function dateInPhase(dateStr: string, phase: Phase, surgeryDate: string | null | undefined): boolean {
  if (!surgeryDate) return phase.id === 'phase-0';
  const surgery = parseISO(surgeryDate);
  const date = parseISO(dateStr);
  const start = addDays(surgery, phase.startDayOffset);
  const end = phase.endDayOffset != null ? addDays(surgery, phase.endDayOffset) : null;
  if (date < start) return false;
  if (end && date > end) return false;
  return true;
}

function formatDate(d: string) {
  return format(parseISO(d), 'MMM d');
}

function MiniLineChart({ data, dataKey, color, unit }: { data: { date: string; value: number }[]; dataKey: string; color: string; unit?: string }) {
  if (data.length < 2) {
    return <div className="text-[12.5px] text-faint text-center py-6">Not enough data yet — log a few more entries</div>;
  }
  return (
    <ResponsiveContainer width="100%" height={110}>
      <LineChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: -20 }}>
        <CartesianGrid stroke="#EAE2D3" vertical={false} />
        <XAxis dataKey="date" tickFormatter={formatDate} tick={{ fontSize: 10, fill: '#B4A996' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: '#B4A996' }} axisLine={false} tickLine={false} width={30} />
        <Tooltip
          formatter={(v) => [`${v}${unit ?? ''}`, '']}
          labelFormatter={(l) => formatDate(l as string)}
          contentStyle={{ borderRadius: 12, border: '1px solid #EAE2D3', fontSize: 12 }}
        />
        <Line type="monotone" dataKey={dataKey} name={dataKey} stroke={color} strokeWidth={2.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default function Trends() {
  const phases = usePhases();
  const metrics = useDailyMetrics();
  const strengthTests = useStrengthTests();
  const testTypes = useStrengthTestTypes();
  const plans = usePlans();
  const sessions = useSessions();
  const profile = useProfile();
  const [phaseFilter, setPhaseFilter] = useState<string | null>(null);

  const activePhase = phaseFilter ? phases.find((p) => p.id === phaseFilter) : null;
  const inFilter = (dateStr: string) => !activePhase || dateInPhase(dateStr, activePhase, profile?.surgeryDate);

  const painData = useMemo(
    () => metrics.filter((m) => m.painScore != null && inFilter(m.date)).map((m) => ({ date: m.date, value: m.painScore as number })),
    [metrics, activePhase, profile?.surgeryDate],
  );
  const flexionData = useMemo(
    () => metrics.filter((m) => m.romFlexion != null && inFilter(m.date)).map((m) => ({ date: m.date, value: m.romFlexion as number })),
    [metrics, activePhase, profile?.surgeryDate],
  );
  const extensionData = useMemo(
    () => metrics.filter((m) => m.romExtension != null && inFilter(m.date)).map((m) => ({ date: m.date, value: m.romExtension as number })),
    [metrics, activePhase, profile?.surgeryDate],
  );

  const lsiByTest = useMemo(() => {
    return testTypes
      .map((t) => {
        const tests = strengthTests.filter((s) => s.testTypeId === t.id && inFilter(s.date)).sort((a, b) => a.date.localeCompare(b.date));
        const lsiData = tests
          .map((s) => ({ date: s.date, value: calculateLsi(s.injuredValue, s.uninjuredValue) }))
          .filter((d): d is { date: string; value: number } => d.value != null);
        const uninjuredData = tests.map((s) => ({ date: s.date, value: s.uninjuredValue }));
        return { type: t, lsiData, uninjuredData };
      })
      .filter((t) => t.lsiData.length > 0);
  }, [strengthTests, testTypes, activePhase, profile?.surgeryDate]);

  const adherence = useMemo(
    () =>
      plans.map((p) => {
        const done = weeklyCompletionCount(p.id, sessions);
        const target = p.schedule.type === 'every_day' ? 7 : p.schedule.type === 'n_per_week' ? p.schedule.n ?? 0 : (p.schedule.days ?? []).length;
        return { name: p.name, done, target };
      }),
    [plans, sessions],
  );

  return (
    <div className="pt-4 pb-8">
      <div className="px-5 mb-4">
        <h1 className="font-serif text-[26px] font-semibold text-ink">Trends</h1>
      </div>

      <div className="px-5 mb-5 flex gap-2 overflow-x-auto no-scrollbar">
        <GhostChip active={phaseFilter === null} onClick={() => setPhaseFilter(null)}>All</GhostChip>
        {phases.map((p) => (
          <GhostChip key={p.id} active={phaseFilter === p.id} onClick={() => setPhaseFilter(p.id)}>
            {p.shortName}
          </GhostChip>
        ))}
      </div>

      <div className="px-5 mb-4">
        <div className="bg-white border border-line rounded-[18px] p-4">
          <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Pain trend</div>
          <MiniLineChart data={painData} dataKey="value" color="#C97B4A" unit="/10" />
        </div>
      </div>

      <div className="px-5 mb-4">
        <div className="bg-white border border-line rounded-[18px] p-4">
          <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">Range of motion</div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-[11px] text-muted mb-1">Flexion</div>
              <MiniLineChart data={flexionData} dataKey="value" color="#3B6E5E" unit="°" />
            </div>
            <div>
              <div className="text-[11px] text-muted mb-1">Extension</div>
              <MiniLineChart data={extensionData} dataKey="value" color="#2C5346" unit="°" />
            </div>
          </div>
        </div>
      </div>

      {lsiByTest.map(({ type, lsiData, uninjuredData }) => (
        <div key={type.id} className="px-5 mb-4">
          <div className="bg-white border border-line rounded-[18px] p-4">
            <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2">{type.name} · LSI trend</div>
            <MiniLineChart data={lsiData} dataKey="value" color="#3B6E5E" unit="%" />
            <div className="text-[11px] text-muted mt-3 mb-1">Uninjured leg raw value ({type.unit})</div>
            <MiniLineChart data={uninjuredData} dataKey="value" color="#B4A996" unit={` ${type.unit}`} />
          </div>
        </div>
      ))}

      {adherence.length > 0 && (
        <div className="px-5">
          <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2.5">Adherence this week</div>
          <div className="flex flex-col gap-2.5">
            {adherence.map((a) => (
              <div key={a.name} className="bg-white border border-line rounded-2xl px-4 py-3">
                <div className="flex justify-between text-[13.5px] font-medium text-ink mb-2">
                  <span>{a.name}</span>
                  <span className="text-sage font-bold">
                    {a.done}/{a.target || '—'}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-line overflow-hidden">
                  <div
                    className="h-full rounded-full bg-sage"
                    style={{ width: `${a.target ? Math.min(100, (a.done / a.target) * 100) : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
