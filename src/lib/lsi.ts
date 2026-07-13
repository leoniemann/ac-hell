import type { LsiBand } from '../db/types';

export function calculateLsi(injured: number, uninjured: number): number | null {
  if (!uninjured || uninjured <= 0) return null;
  return Math.round((injured / uninjured) * 1000) / 10;
}

export function bandForLsi(lsi: number, bands: LsiBand[]): LsiBand | undefined {
  const sorted = [...bands].sort((a, b) => b.min - a.min);
  return sorted.find((b) => lsi >= b.min);
}

export const LSI_COLORS: Record<LsiBand['color'], { fg: string; bg: string }> = {
  red: { fg: '#B85C42', bg: '#F3E1DA' },
  amber: { fg: '#C1922F', bg: '#F3E9D3' },
  green: { fg: '#2C5346', bg: '#E3EDE7' },
};
