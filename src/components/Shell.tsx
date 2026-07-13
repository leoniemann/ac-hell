import React from 'react';
import { useLocation } from 'react-router-dom';
import { BottomNav } from './BottomNav';

const TAB_ROUTES = new Set(['/', '/plans', '/trends', '/timeline', '/settings']);

export function Shell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const showNav = TAB_ROUTES.has(location.pathname);

  return (
    <div className="min-h-screen bg-cream flex justify-center">
      <div className="w-full max-w-[480px] min-h-screen bg-paper flex flex-col shadow-[0_0_0_1px_rgba(0,0,0,0.02)]">
        <div className="flex-1 overflow-y-auto no-scrollbar safe-top">{children}</div>
        {showNav && <BottomNav />}
      </div>
    </div>
  );
}
