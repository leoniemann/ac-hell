import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  useProfile,
  usePhases,
  useCurrentPhase,
  useExercises,
  usePlans,
  useExerciseLogs,
  useDailyMetrics,
  useStrengthTests,
  useStrengthTestTypes,
  useQuotes,
  useSessions,
} from '../hooks/useData';
import { dayLabel, estimatedDaysToNextPhase, phaseProgressPct } from '../lib/phase';
import { buildTodaysPlan } from '../lib/todaysPlan';
import { computeStreak } from '../lib/streak';
import { calculateLsi, bandForLsi, LSI_COLORS } from '../lib/lsi';
import { CheckDot } from '../components/ui';

const QUICK_LOGS = [
  { label: 'Pain', letter: 'P', to: '/log/metrics' },
  { label: 'Swelling', letter: 'Sw', to: '/log/metrics' },
  { label: 'ROM', letter: 'R', to: '/log/metrics' },
  { label: 'Exercise', letter: 'Ex', to: '/log/session' },
  { label: 'Strength', letter: 'St', to: '/log/strength' },
];

export default function Dashboard() {
  const profile = useProfile();
  const phases = usePhases();
  const currentPhase = useCurrentPhase();
  const exercises = useExercises();
  const plans = usePlans();
  const logs = useExerciseLogs();
  const metrics = useDailyMetrics();
  const sessions = useSessions();
  const strengthTests = useStrengthTests();
  const testTypes = useStrengthTestTypes();
  const quotes = useQuotes();

  const todayStr = new Date().toISOString().slice(0, 10);
  const [quoteOffset, setQuoteOffset] = useState(0);

  const todaysLogs = useMemo(() => logs.filter((l) => l.date === todayStr), [logs, todayStr]);
  const todaysPlan = useMemo(() => buildTodaysPlan(plans, exercises, todaysLogs), [plans, exercises, todaysLogs]);
  const doneCount = todaysPlan.filter((i) => i.done).length;

  const streak = useMemo(() => {
    const metricDates = metrics.filter((m) => m.painScore != null || m.swellingScore != null || m.romFlexion != null).map((m) => m.date);
    const sessionDates = sessions.filter((s) => s.status === 'complete').map((s) => s.date);
    return computeStreak([...metricDates, ...sessionDates]);
  }, [metrics, sessions]);

  const dailyQuote = useMemo(() => {
    if (!quotes.length) return null;
    const dayIndex = Math.floor(Date.now() / 86400000);
    const idx = (dayIndex + quoteOffset) % quotes.length;
    return quotes[idx];
  }, [quotes, quoteOffset]);

  const lsiCards = useMemo(() => {
    const latestByType = new Map<string, (typeof strengthTests)[number]>();
    for (const t of strengthTests) {
      const existing = latestByType.get(t.testTypeId);
      if (!existing || t.date > existing.date) latestByType.set(t.testTypeId, t);
    }
    return Array.from(latestByType.entries())
      .map(([typeId, test]) => {
        const type = testTypes.find((tt) => tt.id === typeId);
        const lsi = calculateLsi(test.injuredValue, test.uninjuredValue);
        if (!type || lsi == null) return null;
        const band = bandForLsi(lsi, type.lsiBands);
        return { name: type.name, lsi, color: band ? LSI_COLORS[band.color] : LSI_COLORS.amber };
      })
      .filter((c): c is NonNullable<typeof c> => !!c)
      .slice(0, 3);
  }, [strengthTests, testTypes]);

  const daysToNext = estimatedDaysToNextPhase(currentPhase, profile ?? undefined);
  const progressPct = phaseProgressPct(currentPhase, profile ?? undefined);

  const greetingName = profile?.name?.trim() || 'there';
  const todayFormatted = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="pt-4 pb-8">
      <div className="px-5 mb-5">
        <h1 className="font-serif text-[26px] font-semibold text-ink">Good day, {greetingName}</h1>
        <div className="text-[14px] text-muted mt-1">{todayFormatted}</div>
      </div>

      <Link to="/timeline" className="block mx-5 mb-4 bg-sage-tint rounded-3xl px-5 py-4">
        <div className="flex justify-between items-start">
          <div>
            <div className="font-serif text-[21px] font-semibold text-sage-dark">{dayLabel(profile ?? undefined)}</div>
            <div className="text-[13.5px] text-sage-dark opacity-75 mt-0.5">
              {currentPhase ? `${currentPhase.name}` : 'Loading…'}
            </div>
          </div>
          <div className="flex flex-col items-center bg-white rounded-2xl px-3 py-2 min-w-[46px]">
            <div className="text-[18px] font-bold text-terracotta font-serif">{streak}</div>
            <div className="text-[10px] text-muted uppercase tracking-wide">day streak</div>
          </div>
        </div>
        {currentPhase?.endDayOffset != null && profile?.surgeryDate && (
          <>
            <div className="mt-3.5 h-1.5 rounded-full bg-white/60 overflow-hidden">
              <div className="h-full rounded-full bg-sage" style={{ width: `${progressPct}%` }} />
            </div>
            {daysToNext != null && (
              <div className="text-[11.5px] text-sage-dark opacity-70 mt-1.5">
                Est. {daysToNext} day{daysToNext === 1 ? '' : 's'} to next phase
              </div>
            )}
          </>
        )}
      </Link>

      {dailyQuote && (
        <button
          type="button"
          onClick={() => setQuoteOffset((o) => o + 1)}
          className="block w-[calc(100%-40px)] mx-5 mb-5 text-left bg-white rounded-[20px] px-4.5 py-4 border border-line"
        >
          <div className="font-serif italic text-[15.5px] text-ink leading-relaxed">&ldquo;{dailyQuote.text}&rdquo;</div>
          <div className="text-[11.5px] text-faint mt-2 uppercase tracking-wide">Tap for another →</div>
        </button>
      )}

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2.5">Your journey</div>
        <div className="flex items-center gap-1">
          {phases.map((ph, i) => {
            const isCurrent = ph.id === currentPhase?.id;
            const isPast = currentPhase ? ph.order < currentPhase.order : false;
            const dotColor = isCurrent ? 'bg-terracotta' : isPast ? 'bg-sage' : 'bg-line';
            return (
              <div key={ph.id} className="flex items-center flex-1">
                <div className="flex-1 flex flex-col items-center gap-1.5">
                  <div className={`rounded-full ${dotColor}`} style={{ width: isCurrent ? 14 : 9, height: isCurrent ? 14 : 9 }} />
                  <div className={`text-[9.5px] ${isCurrent ? 'text-terracotta font-bold' : 'text-faint font-medium'}`}>{ph.shortName}</div>
                </div>
                {i < phases.length - 1 && <div className={`flex-1 h-0.5 mb-4 ${isPast ? 'bg-sage' : 'bg-line'}`} />}
              </div>
            );
          })}
        </div>
      </div>

      <div className="px-5 mb-5">
        <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2.5">Quick log</div>
        <div className="flex justify-between">
          {QUICK_LOGS.map((q) => (
            <Link key={q.label} to={q.to} className="flex flex-col items-center gap-1.5 w-[60px]">
              <div className="w-12 h-12 rounded-full bg-white border border-line flex items-center justify-center font-serif font-semibold text-[14px] text-sage">
                {q.letter}
              </div>
              <div className="text-[11px] text-muted text-center">{q.label}</div>
            </Link>
          ))}
        </div>
      </div>

      <div className="px-5 mb-5">
        <div className="flex justify-between items-baseline mb-2.5">
          <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide">Today's plan</div>
          {todaysPlan.length > 0 && (
            <div className="text-[12px] text-sage font-semibold">
              {doneCount} of {todaysPlan.length} done
            </div>
          )}
        </div>
        {todaysPlan.length === 0 ? (
          <Link
            to="/log/session"
            className="block bg-white rounded-[20px] border border-dashed border-hairline px-4 py-5 text-center text-[13.5px] font-semibold text-muted"
          >
            No plan scheduled today — log an ad-hoc exercise
          </Link>
        ) : (
          <Link to="/log/session" className="block bg-white rounded-[20px] border border-line overflow-hidden">
            {todaysPlan.map((item, i) => (
              <div
                key={item.planExercise.exerciseId + i}
                className={`flex items-center gap-3 px-4 py-3.5 ${i < todaysPlan.length - 1 ? 'border-b border-line' : ''}`}
              >
                <CheckDot checked={item.done} />
                <div className="flex-1 min-w-0">
                  <div className={`text-[14.5px] font-medium truncate ${item.done ? 'line-through opacity-55' : ''} text-ink`}>
                    {item.exercise?.name ?? 'Exercise'}
                  </div>
                  <div className="text-[12px] text-muted mt-0.5">
                    {[item.planExercise.sets && `${item.planExercise.sets} sets`, item.planExercise.reps && `${item.planExercise.reps} reps`]
                      .filter(Boolean)
                      .join(' · ') || item.planName}
                  </div>
                </div>
              </div>
            ))}
          </Link>
        )}
      </div>

      {lsiCards.length > 0 && (
        <div className="px-5">
          <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2.5">Strength · LSI</div>
          <div className="flex gap-2.5">
            {lsiCards.map((c) => (
              <Link key={c.name} to="/trends" className="flex-1 rounded-2xl px-2.5 py-3" style={{ background: c.color.bg }}>
                <div className="text-[20px] font-bold font-serif" style={{ color: c.color.fg }}>
                  {c.lsi}%
                </div>
                <div className="text-[11px] text-muted mt-1 leading-tight">{c.name}</div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
