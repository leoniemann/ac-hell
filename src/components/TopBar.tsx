import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from './ui';

export function TopBar({ title, subtitle, right, back = true }: { title: string; subtitle?: string; right?: React.ReactNode; back?: boolean }) {
  const navigate = useNavigate();
  return (
    <div className="px-5 pt-1 pb-4 flex items-start justify-between gap-3 sticky top-0 bg-paper/95 backdrop-blur z-10">
      <div className="flex items-start gap-2 min-w-0">
        {back && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-muted mt-1.5 flex-shrink-0 -ml-1 p-1"
            aria-label="Back"
          >
            <ChevronLeft />
          </button>
        )}
        <div className="min-w-0">
          <div className="font-serif text-[22px] font-semibold text-ink leading-tight truncate">{title}</div>
          {subtitle && <div className="text-[13px] text-muted mt-1">{subtitle}</div>}
        </div>
      </div>
      {right && <div className="flex-shrink-0">{right}</div>}
    </div>
  );
}
