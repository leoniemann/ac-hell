import { useParams, Link, useNavigate } from 'react-router-dom';
import { TopBar } from '../components/TopBar';
import { CheckDot } from '../components/ui';
import { usePhases, usePlans, useCurrentPhase, useMilestones, useProfile } from '../hooks/useData';
import { addMilestone, removeMilestoneByCriterion, setPhaseOverride } from '../db/repo';
import { scheduleLabel } from '../lib/schedule';

export default function PhaseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const phases = usePhases();
  const plans = usePlans();
  const milestones = useMilestones();
  const currentPhase = useCurrentPhase();
  const profile = useProfile();

  const phase = id ? phases.find((p) => p.id === id) : currentPhase;
  if (!phase) return null;

  const isCurrent = phase.id === currentPhase?.id;
  const achievedCriteria = new Set(milestones.filter((m) => m.phaseId === phase.id).map((m) => m.criterionText));
  const phasePlans = plans.filter((p) => p.phaseTags.length === 0 || p.phaseTags.includes(phase.id));

  async function toggleCriterion(text: string) {
    if (achievedCriteria.has(text)) {
      await removeMilestoneByCriterion(phase!.id, text);
    } else {
      await addMilestone({ phaseId: phase!.id, criterionText: text });
    }
  }

  const allMet = phase.exitCriteria.length > 0 && phase.exitCriteria.every((c) => achievedCriteria.has(c));
  const nextPhase = phases.find((p) => p.order === phase.order + 1);

  return (
    <div className="pb-8">
      <TopBar title={phase.name} subtitle={phase.timingLabel} />

      <div className="px-5 mb-5">
        {isCurrent && (
          <div className="inline-block text-[12px] font-bold text-white bg-terracotta px-3 py-1.5 rounded-full mb-2.5">CURRENT PHASE</div>
        )}
        <p className="text-[13.5px] text-muted leading-relaxed">{phase.focus}</p>
      </div>

      {phase.exitCriteria.length > 0 && (
        <div className="px-5 mb-5">
          <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2.5">Exit criteria</div>
          <div className="bg-white rounded-[20px] border border-line overflow-hidden">
            {phase.exitCriteria.map((c, i) => (
              <button
                key={c}
                onClick={() => toggleCriterion(c)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 text-left ${i < phase.exitCriteria.length - 1 ? 'border-b border-line' : ''}`}
              >
                <CheckDot checked={achievedCriteria.has(c)} />
                <div className={`flex-1 text-[14px] text-ink ${achievedCriteria.has(c) ? '' : 'opacity-70'}`}>{c}</div>
              </button>
            ))}
          </div>
          {allMet && nextPhase && (
            <button
              onClick={() => setPhaseOverride(nextPhase.id)}
              className="mt-3 w-full bg-sage-tint text-sage-dark font-semibold text-[13.5px] py-3 rounded-2xl"
            >
              All criteria met — advance to {nextPhase.name}?
            </button>
          )}
        </div>
      )}

      {phasePlans.length > 0 && (
        <div className="px-5 mb-5">
          <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide mb-2.5">Plans for this phase</div>
          <div className="flex gap-2 flex-wrap">
            {phasePlans.map((p) => (
              <Link key={p.id} to={`/plans/${p.id}`} className="px-3.5 py-2 rounded-full text-[13px] font-semibold bg-sage-tint text-sage-dark">
                {p.name} · {scheduleLabel(p.schedule)}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="px-5">
        {profile?.phaseOverrideId === phase.id ? (
          <button onClick={() => setPhaseOverride(null)} className="text-[13px] text-muted underline">
            Clear manual override, use date-based phase
          </button>
        ) : (
          <button onClick={() => setPhaseOverride(phase.id)} className="text-[13px] text-sage font-semibold">
            {isCurrent ? '' : 'Set as my current phase →'}
          </button>
        )}
      </div>

      <div className="px-5 mt-4">
        <button onClick={() => navigate('/timeline')} className="text-[13px] text-muted underline">
          View full journey
        </button>
      </div>
    </div>
  );
}
