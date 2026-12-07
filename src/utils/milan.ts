import type {
  BirthProfile,
  Koota,
  Milan,
  MilanBand,
  MilanDosha,
} from '@/services/api/modules/astrology/types';

/** Badge tone per verdict band. */
export const MILAN_BAND_TONE: Record<
  MilanBand,
  'success' | 'info' | 'warning' | 'danger'
> = {
  excellent: 'success',
  good: 'success',
  average: 'warning',
  low: 'danger',
};

export interface MilanPair {
  boyId: string | null;
  girlId: string | null;
}

/** Starting pair: the first male and the first female profile, if there are both. */
export function defaultPair(profiles: BirthProfile[]): MilanPair {
  return {
    boyId: profiles.find(p => p.gender === 'male')?.id ?? null,
    girlId: profiles.find(p => p.gender === 'female')?.id ?? null,
  };
}

/** Both chosen and different — the query can run. */
export const pairReady = (
  p: MilanPair,
): p is { boyId: string; girlId: string } =>
  !!p.boyId && !!p.girlId && p.boyId !== p.girlId;

export const scorePercent = (m: Pick<Milan, 'total' | 'max'>): number =>
  Math.round((m.total / m.max) * 100);

/** "23.5" or "24" — guna points can be halves. */
export const formatGuna = (n: number): string =>
  Number.isInteger(n) ? String(n) : n.toFixed(1);

/** Side-by-side traits for the comparison table: [label, boy, girl]. */
export function personRows(m: Milan): string[][] {
  const { boy: b, girl: g } = m;
  return [
    ['Moon sign', b.moonSign, g.moonSign],
    [
      'Nakshatra',
      `${b.nakshatra} ${b.nakshatraPada}`,
      `${g.nakshatra} ${g.nakshatraPada}`,
    ],
    ['Sign lord', b.moonSignLord, g.moonSignLord],
    ['Varna', b.varna, g.varna],
    ['Vashya', b.vashya, g.vashya],
    ['Yoni', b.yoni, g.yoni],
    ['Gana', b.gana, g.gana],
    ['Nadi', b.nadi, g.nadi],
    ['Manglik', b.manglik ? 'Yes' : 'No', g.manglik ? 'Yes' : 'No'],
  ];
}

export function doshaStatus(d: MilanDosha): {
  label: string;
  tone: 'success' | 'warning' | 'danger';
} {
  if (!d.present) return { label: 'Clear', tone: 'success' };
  if (d.cancelled) return { label: 'Cancelled', tone: 'warning' };
  return { label: 'Present', tone: 'danger' };
}

/** How well one koota scored: full or most points, part, or none to little. */
export function kootaTone(
  k: Pick<Koota, 'points' | 'max'>,
): 'success' | 'warning' | 'danger' {
  const r = k.points / k.max;
  if (r >= 0.75) return 'success';
  if (r >= 0.4) return 'warning';
  return 'danger';
}

/** Chip options for the profile pickers. */
export const profileOptions = (profiles: BirthProfile[]) =>
  profiles.map(p => ({ value: p.id, label: p.name }));
