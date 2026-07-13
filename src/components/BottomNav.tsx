import { NavLink } from 'react-router-dom';

const items = [
  { to: '/', label: 'Home', icon: HomeIcon },
  { to: '/plans', label: 'Plans', icon: PlansIcon },
  { to: '/trends', label: 'Trends', icon: TrendsIcon },
  { to: '/timeline', label: 'Journey', icon: TimelineIcon },
  { to: '/settings', label: 'More', icon: MoreIcon },
];

export function BottomNav() {
  return (
    <nav className="flex-shrink-0 bg-white/95 backdrop-blur border-t border-line safe-bottom">
      <div className="flex items-stretch justify-between px-2 py-1.5 max-w-[480px] mx-auto">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl flex-1 transition ${
                isActive ? 'text-sage' : 'text-faint'
              }`
            }
          >
            <Icon />
            <span className="text-[10.5px] font-medium">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

function HomeIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
      <path d="M4 11l8-7 8 7v9a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1v-9z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function PlansIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
      <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 10h8M8 14h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function TrendsIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
      <path d="M4 18l5-6 4 3 7-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function TimelineIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
      <circle cx="6" cy="6" r="2.2" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="14" r="2.2" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="18" cy="8" r="2.2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 7l2 5m4-4l2 1.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function MoreIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 8v4l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
