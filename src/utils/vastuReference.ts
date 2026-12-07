/** Pure helpers for the Vastu reference lists (GET /vastu/reference/*). */
import type {
  EntrancePada,
  ZoneInfo,
} from '@/services/api/modules/vastu/types';

const WORDS: Record<string, string> = {
  N: 'north',
  E: 'east',
  S: 'south',
  W: 'west',
};

/** "NNE" → "North-north-east", "SW" → "South-west". */
export function zoneName(code: string): string {
  const parts = code.split('').map(ch => WORDS[ch] ?? ch);
  const name = parts.join('-');
  return name[0].toUpperCase() + name.slice(1);
}

const deg = (n: number) =>
  `${Number.isInteger(n) ? n : n.toFixed(2).replace(/0$/, '')}°`;

/** "348.75° – 11.25°" (wraps through north). */
export const zoneRange = (z: Pick<ZoneInfo, 'startDeg' | 'endDeg'>): string =>
  `${deg(z.startDeg)} – ${deg(z.endDeg)}`;

export const PADA_SIDES = [
  { side: 'E', label: 'East wall' },
  { side: 'S', label: 'South wall' },
  { side: 'W', label: 'West wall' },
  { side: 'N', label: 'North wall' },
] as const;

/** Padas of one wall, in order (1 = the corner the wall starts from). */
export const padasOn = (
  padas: EntrancePada[],
  side: EntrancePada['side'],
): EntrancePada[] =>
  padas.filter(p => p.side === side).sort((a, b) => a.index - b.index);
