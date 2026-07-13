import React from 'react';
import { Link } from 'react-router-dom';

export function Card({ children, className = '', ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`bg-white border border-line rounded-[20px] ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function SectionLabel({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between mb-2.5">
      <div className="text-[12.5px] font-semibold text-muted uppercase tracking-wide">{children}</div>
      {right}
    </div>
  );
}

export function PrimaryButton({
  children,
  className = '',
  as,
  to,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { as?: 'link'; to?: string }) {
  const cls = `bg-sage text-white text-center font-semibold text-[15px] py-3.5 rounded-full active:opacity-80 transition disabled:opacity-40 ${className}`;
  if (as === 'link' && to) {
    return (
      <Link to={to} className={`block ${cls}`}>
        {children}
      </Link>
    );
  }
  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}

export function SecondaryButton({ children, className = '', ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`bg-white text-ink border border-hairline text-center font-semibold text-[15px] py-3.5 rounded-full active:opacity-70 transition disabled:opacity-40 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function GhostChip({
  children,
  active,
  onClick,
  className = '',
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-shrink-0 px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition ${
        active ? 'bg-sage text-white' : 'bg-white text-ink border border-line'
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function ProgressBar({ pct, color = 'var(--color-sage)', track = 'var(--color-line)' }: { pct: number; color?: string; track?: string }) {
  return (
    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: track }}>
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: color }}
      />
    </div>
  );
}

export function CheckDot({ checked, size = 22 }: { checked: boolean; size?: number }) {
  if (checked) {
    return (
      <div
        className="rounded-full flex-shrink-0 bg-sage flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 16 16" width={size * 0.5} height={size * 0.5}>
          <path d="M3 8.5l3 3 7-7" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }
  return <div className="rounded-full flex-shrink-0 border-2 border-faint" style={{ width: size, height: size }} />;
}

export function ChevronRight() {
  return (
    <svg viewBox="0 0 8 14" width="8" height="14">
      <path d="M1 1l6 6-6 6" stroke="#B4A996" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronLeft() {
  return (
    <svg viewBox="0 0 8 14" width="8" height="14">
      <path d="M7 1L1 7l6 6" stroke="currentColor" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
