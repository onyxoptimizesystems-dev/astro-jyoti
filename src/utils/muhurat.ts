/** Pure helpers for the Vastu Muhurat screen (no React / React Native). */
import type {
  MuhuratCheckStatus,
  MuhuratDay,
  MuhuratVerdict,
} from '@/services/api/modules/vastu/types';

export type Lang = 'en' | 'hi';
export type MuhuratTone = 'success' | 'warning' | 'danger' | 'neutral';
export type MuhuratFilter = 'auspicious' | 'all';

export const VERDICT_META: Record<
  MuhuratVerdict,
  { label: string; labelHi: string; tone: MuhuratTone }
> = {
  excellent: { label: 'Excellent', labelHi: 'उत्तम', tone: 'success' },
  good: { label: 'Good', labelHi: 'शुभ', tone: 'success' },
  fair: { label: 'Fair', labelHi: 'सामान्य', tone: 'warning' },
  avoid: { label: 'Avoid', labelHi: 'वर्जित', tone: 'danger' },
};

export const CHECK_TONE: Record<MuhuratCheckStatus, MuhuratTone> = {
  good: 'success',
  neutral: 'neutral',
  avoid: 'danger',
};

export interface MuhuratCity {
  key: string;
  name: string;
  lat: number;
  lon: number;
  tzOffsetMinutes: number;
}

/** Cities offered on the Muhurat screen. Jaipur is also the backend's default place. */
export const MUHURAT_CITIES: readonly MuhuratCity[] = [
  {
    key: 'jaipur',
    name: 'Jaipur',
    lat: 26.9124,
    lon: 75.7873,
    tzOffsetMinutes: 330,
  },
  {
    key: 'delhi',
    name: 'Delhi',
    lat: 28.6139,
    lon: 77.209,
    tzOffsetMinutes: 330,
  },
  {
    key: 'mumbai',
    name: 'Mumbai',
    lat: 19.076,
    lon: 72.8777,
    tzOffsetMinutes: 330,
  },
  {
    key: 'bengaluru',
    name: 'Bengaluru',
    lat: 12.9716,
    lon: 77.5946,
    tzOffsetMinutes: 330,
  },
  {
    key: 'kolkata',
    name: 'Kolkata',
    lat: 22.5726,
    lon: 88.3639,
    tzOffsetMinutes: 330,
  },
  {
    key: 'chennai',
    name: 'Chennai',
    lat: 13.0827,
    lon: 80.2707,
    tzOffsetMinutes: 330,
  },
  {
    key: 'hyderabad',
    name: 'Hyderabad',
    lat: 17.385,
    lon: 78.4867,
    tzOffsetMinutes: 330,
  },
  {
    key: 'ahmedabad',
    name: 'Ahmedabad',
    lat: 23.0225,
    lon: 72.5714,
    tzOffsetMinutes: 330,
  },
  {
    key: 'lucknow',
    name: 'Lucknow',
    lat: 26.8467,
    lon: 80.9462,
    tzOffsetMinutes: 330,
  },
  {
    key: 'pune',
    name: 'Pune',
    lat: 18.5204,
    lon: 73.8567,
    tzOffsetMinutes: 330,
  },
];

export const findCity = (key: string): MuhuratCity =>
  MUHURAT_CITIES.find(c => c.key === key) ?? MUHURAT_CITIES[0];

export const MUHURAT_RANGES = ['30', '60', '90'] as const;
export type MuhuratRange = (typeof MUHURAT_RANGES)[number];

/** Days worth showing: anything not marked "avoid", or every day. */
export const filterMuhuratDays = (
  days: MuhuratDay[],
  filter: MuhuratFilter,
): MuhuratDay[] =>
  filter === 'all' ? days : days.filter(d => d.verdict !== 'avoid');

/** The highest-scoring usable day (earliest wins a tie), or null. */
export const bestMuhuratDay = (days: MuhuratDay[]): MuhuratDay | null =>
  days.reduce<MuhuratDay | null>(
    (best, d) =>
      d.verdict !== 'avoid' && (!best || d.score > best.score) ? d : best,
    null,
  );

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Parts of a YYYY-MM-DD date for a calendar tile ("Thu", "3", "Dec"). Timezone-safe. */
export function muhuratDateParts(date: string): {
  weekday: string;
  day: string;
  month: string;
} {
  const [y, m, d] = date.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  return {
    weekday: WEEKDAYS[utc.getUTCDay()],
    day: String(d),
    month: MONTHS[m - 1],
  };
}

/** "3 Dec" */
export const muhuratShortDate = (date: string): string => {
  const p = muhuratDateParts(date);
  return `${p.day} ${p.month}`;
};

/** Picks the English or Hindi field of a bilingual pair. */
export const pick = (lang: Lang, en: string, hi: string): string =>
  lang === 'hi' && hi ? hi : en;
