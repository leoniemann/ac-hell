import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TopBar } from '../components/TopBar';
import { GhostChip, ChevronRight } from '../components/ui';
import { useExercises } from '../hooks/useData';

const TYPES = ['strength', 'rom', 'balance', 'cardio', 'plyo', 'sport'] as const;

export default function Exercises() {
  const exercises = useExercises();
  const [filter, setFilter] = useState<string | null>(null);

  const filtered = filter ? exercises.filter((e) => e.type === filter) : exercises;

  return (
    <div className="pb-8">
      <TopBar
        title="Exercise library"
        subtitle={`${exercises.length} exercises`}
        right={
          <Link to="/exercises/new" className="text-sage font-semibold text-[14px]">
            + New
          </Link>
        }
      />

      <div className="px-5 mb-4 flex gap-2 overflow-x-auto no-scrollbar">
        <GhostChip active={filter === null} onClick={() => setFilter(null)}>All</GhostChip>
        {TYPES.map((t) => (
          <GhostChip key={t} active={filter === t} onClick={() => setFilter(t)}>
            {t}
          </GhostChip>
        ))}
      </div>

      <div className="px-5 flex flex-col gap-2">
        {filtered.map((e) => (
          <Link key={e.id} to={`/exercises/${e.id}`} className="bg-white border border-line rounded-2xl px-4 py-3.5 flex items-center justify-between">
            <div className="min-w-0">
              <div className="text-[14.5px] font-medium text-ink truncate">{e.name}</div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[11.5px] text-muted capitalize">{e.type}</span>
                {e.source === 'custom' && <span className="text-[10.5px] text-sage-dark bg-sage-tint px-2 py-0.5 rounded-full">custom</span>}
                {e.demoMedia && <span className="text-[10.5px] text-terracotta">has demo</span>}
              </div>
            </div>
            <ChevronRight />
          </Link>
        ))}
      </div>
    </div>
  );
}
