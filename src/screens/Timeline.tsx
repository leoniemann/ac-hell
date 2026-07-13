import { Link } from 'react-router-dom';
import { usePhases, useCurrentPhase, useMilestones } from '../hooks/useData';

export default function Timeline() {
  const phases = usePhases();
  const currentPhase = useCurrentPhase();
  const milestones = useMilestones();

  return (
    <div className="pt-4 pb-8">
      <div className="px-5 mb-5">
        <h1 className="font-serif text-[26px] font-semibold text-ink">Your journey</h1>
        <div className="text-[13.5px] text-muted mt-1">Prehab → return to sport</div>
      </div>

      <div className="px-5">
        {phases.map((p, i) => {
          const isCurrent = p.id === currentPhase?.id;
          const isPast = currentPhase ? p.order < currentPhase.order : false;
          const phaseMilestones = milestones.filter((m) => m.phaseId === p.id);
          const dotColor = isCurrent ? 'bg-terracotta' : isPast ? 'bg-sage' : 'bg-line';
          const textColor = !isPast && !isCurrent ? 'text-faint' : 'text-ink';

          return (
            <Link key={p.id} to={`/phase/${p.id}`} className="flex gap-3.5">
              <div className="flex flex-col items-center">
                <div className={`rounded-full flex-shrink-0 ${dotColor}`} style={{ width: isCurrent ? 14 : 10, height: isCurrent ? 14 : 10 }} />
                {i < phases.length - 1 && <div className={`w-0.5 flex-1 my-0.5 ${isPast ? 'bg-sage' : 'bg-line'}`} />}
              </div>
              <div className="flex-1 pb-5.5" style={{ paddingBottom: 22 }}>
                <div className={`text-[14.5px] font-semibold ${textColor}`}>{p.name}</div>
                <div className="text-[12px] text-muted mt-0.5">{p.timingLabel}</div>
                {phaseMilestones.map((m) => (
                  <div key={m.id} className="text-[12.5px] text-sage-dark mt-1 italic">
                    {m.criterionText}
                  </div>
                ))}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
