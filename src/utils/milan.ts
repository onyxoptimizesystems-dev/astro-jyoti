import type {
  BirthProfile,
  Koota,
  Milan,
  MilanBand,
  MilanDosha,
} from '@/services/api/modules/astrology/types';
import { bi, KundaliLang } from './kundaliYogas';
import { vedicName } from './vedicNames';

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
export function personRows(m: Milan, lang: KundaliLang = 'en'): string[][] {
  type P = Milan['boy'];
  const fields: [string, string, (p: P) => string][] = [
    ['Moon sign', 'चन्द्र राशि', p => vedicName('sign', p.moonSign, lang)],
    [
      'Nakshatra',
      'नक्षत्र',
      p => `${vedicName('nakshatra', p.nakshatra, lang)} ${p.nakshatraPada}`,
    ],
    [
      'Sign lord',
      'राशि स्वामी',
      p => vedicName('graha', p.moonSignLord, lang),
    ],
    ['Varna', 'वर्ण', p => vedicName('varna', p.varna, lang)],
    ['Vashya', 'वश्य', p => vedicName('vashya', p.vashya, lang)],
    ['Yoni', 'योनि', p => vedicName('yoni', p.yoni, lang)],
    ['Gana', 'गण', p => vedicName('gana', p.gana, lang)],
    ['Nadi', 'नाड़ी', p => vedicName('nadi', p.nadi, lang)],
    [
      'Manglik',
      'मांगलिक',
      p => (p.manglik ? bi(lang, 'Yes', 'हाँ') : bi(lang, 'No', 'नहीं')),
    ],
  ];
  return fields.map(([en, hi, get]) => [
    bi(lang, en, hi),
    get(m.boy),
    get(m.girl),
  ]);
}

export function doshaStatus(
  d: Pick<MilanDosha, 'present' | 'cancelled'>,
  lang: KundaliLang = 'en',
): {
  label: string;
  tone: 'success' | 'warning' | 'danger';
} {
  if (!d.present) return { label: bi(lang, 'Clear', 'नहीं है'), tone: 'success' };
  if (d.cancelled)
    return { label: bi(lang, 'Cancelled', 'परिहार'), tone: 'warning' };
  return { label: bi(lang, 'Present', 'उपस्थित'), tone: 'danger' };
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
