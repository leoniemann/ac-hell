import { Link } from 'react-router-dom';
import { usePlans } from '../hooks/useData';
import { scheduleLabel } from '../lib/schedule';
import { ChevronRight } from '../components/ui';

export default function Plans() {
  const plans = usePlans();

  return (
    <div className="pt-4 pb-8">
      <div className="px-5 mb-4">
        <h1 className="font-serif text-[26px] font-semibold text-ink">Workout Plans</h1>
        <div className="text-[13.5px] text-muted mt-1">
          {plans.length} active routine{plans.length === 1 ? '' : 's'}
        </div>
      </div>

      <div className="px-5 flex flex-col gap-2.5">
        {plans.map((p) => (
          <Link key={p.id} to={`/plans/${p.id}`} className="bg-white border border-line rounded-[18px] px-4 py-3.5 flex items-center justify-between">
            <div className="min-w-0">
              <div className="text-[15px] font-semibold text-ink truncate">{p.name}</div>
              <div className="flex items-center gap-2 mt-1.5">
                <div className="text-[11.5px] font-semibold text-sage-dark bg-sage-tint px-2.5 py-1 rounded-full">{scheduleLabel(p.schedule)}</div>
                <div className="text-[12px] text-muted">{p.exercises.length} exercises</div>
              </div>
            </div>
            <ChevronRight />
          </Link>
        ))}
        <Link to="/plans/new" className="border-[1.5px] border-dashed border-hairline rounded-[18px] px-4 py-3.5 text-center text-[13.5px] font-semibold text-muted">
          + New plan
        </Link>
      </div>

      <div className="px-5 mt-6">
        <Link to="/exercises" className="block text-[13.5px] text-sage font-semibold">
          Manage exercise library →
        </Link>
      </div>
    </div>
  );
}
