/** Pure Jyotish display helpers. Calculations live in the backend engine. */
import type {
  Avakhada,
  Ghatak,
  Panchang,
  Relation,
  TimeRange,
  TransitPlanet,
} from '@/services/api/modules/astrology/types';

const SIGN_NAMES = [
  'Mesha',
  'Vrishabha',
  'Mithuna',
  'Karka',
  'Simha',
  'Kanya',
  'Tula',
  'Vrishchika',
  'Dhanu',
  'Makara',
  'Kumbha',
  'Meena',
];

const SIGN_NAMES_HI = [
  'मेष',
  'वृषभ',
  'मिथुन',
  'कर्क',
  'सिंह',
  'कन्या',
  'तुला',
  'वृश्चिक',
  'धनु',
  'मकर',
  'कुंभ',
  'मीन',
];

/** "Simha" → "सिंह"; unknown names come back unchanged. */
export const signNameHi = (name: string): string =>
  SIGN_NAMES_HI[SIGN_NAMES.indexOf(name)] ?? name;

/** 1 = Mesha … 12 = Meena. */
export const signName = (sign: number): string =>
  SIGN_NAMES[(sign - 1 + 12) % 12] ?? '';

/** 23.605289 → "23°36′19″" */
export const formatDegrees = (deg: number): string => {
  const total = Math.round(deg * 3600);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${Math.floor(total / 3600)}°${pad(
    Math.floor((total % 3600) / 60),
  )}′${pad(total % 60)}″`;
};

/** Lower-case ASCII for place matching ("Pathānkot" → "pathankot"), like the backend's search key. */
export const searchKey = (s: string): string =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** "Pathānkot" + "Punjab" → "Pathānkot, Punjab" (region can be empty). */
export const placeLabel = (p: { name: string; region: string }): string =>
  [p.name, p.region].filter(Boolean).join(', ');

/** Search-result subtitle: "also known as Bombay · Maharashtra · 19.07°, 72.88°". */
export const placeDescription = (p: {
  region: string;
  latitude: number;
  longitude: number;
  alsoKnownAs?: string | null;
}): string =>
  [
    p.alsoKnownAs ? `also known as ${p.alsoKnownAs}` : null,
    p.region || null,
    `${p.latitude.toFixed(2)}°, ${p.longitude.toFixed(2)}°`,
  ]
    .filter(Boolean)
    .join(' · ');

// ── Phase 2 display helpers: label tables are data, so a new field is one entry. ──

export interface DetailRow {
  label: string;
  value: string;
}

const rows = <T>(
  source: T,
  fields: [string, (s: T) => string | number | null][],
): DetailRow[] =>
  fields.map(([label, get]) => ({ label, value: String(get(source) ?? '—') }));

export const panchangRows = (p: Panchang): DetailRow[] =>
  rows(p, [
    ['Day', x => `${x.weekday} (${x.vara})`],
    ['Tithi', x => x.tithi],
    ['Nakshatra', x => `${x.nakshatra} pada ${x.nakshatraPada}`],
    ['Yoga', x => x.yoga],
    ['Karana', x => x.karana],
    ['Sunrise', x => x.sunrise],
    ['Sunset', x => x.sunset],
    ['Month (Purnimanta)', x => x.purnimantaMonth],
    ['Month (Amanta)', x => x.amantaMonth],
    ['Vikram Samvat', x => x.vikramSamvat],
    ['Shaka Samvat', x => x.shakaSamvat],
  ]);

export const avakhadaRows = (a: Avakhada): DetailRow[] =>
  rows(a, [
    ['Varna', x => x.varna],
    ['Vashya', x => x.vashya],
    ['Yoni', x => x.yoni],
    ['Gana', x => x.gana],
    ['Nadi', x => x.nadi],
    ['Sign', x => x.sign],
    ['Sign lord', x => x.signLord],
    ['Nakshatra – charan', x => `${x.nakshatra} – ${x.charan}`],
    ['Nakshatra lord', x => x.nakshatraLord],
    ['Tithi', x => x.tithi],
    ['Yoga', x => x.yoga],
    ['Karana', x => x.karana],
    ['Yunja', x => x.yunja],
    ['Tatva', x => x.tatva],
    ['Name alphabet', x => x.nameAlphabet],
    ['Paya', x => x.paya],
  ]);

export const ghatakRows = (g: Ghatak): DetailRow[] =>
  rows(g, [
    ['Month', x => x.month],
    ['Tithi', x => x.tithi],
    ['Day', x => x.day],
    ['Nakshatra', x => x.nakshatra],
    ['Yoga', x => x.yoga],
    ['Karana', x => x.karana],
    ['Prahar', x => x.prahar],
    ['Moon sign', x => x.moonSign],
  ]);

/** Short cell text and full name for each friendship grade. */
export const RELATIONS: Record<Relation, { short: string; label: string }> = {
  'great-friend': { short: 'GF', label: 'Great friend' },
  friend: { short: 'F', label: 'Friend' },
  neutral: { short: 'N', label: 'Neutral' },
  enemy: { short: 'E', label: 'Enemy' },
  'great-enemy': { short: 'GE', label: 'Great enemy' },
};

/** "Simha 08°32′ · house 8 · 10th from Moon" */
export const transitLine = (p: TransitPlanet): string =>
  `${p.sign} ${p.degree.slice(0, 6)} · house ${p.houseFromLagna} · ${ordinal(
    p.houseFromMoon,
  )} from Moon`;

export const ordinal = (n: number): string => {
  const s =
    n % 100 >= 11 && n % 100 <= 13
      ? 'th'
      : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ??
        'th';
  return `${n}${s}`;
};

/** HH:mm or null (Sun does not rise / set) → display text. */
export const clockLabel = (time: string | null): string => time ?? '—';

/** Rahu Kaal and other spans: "13:35 – 14:54", or "—" when there is none that day. */
export const timeRangeLabel = (range: TimeRange | null): string =>
  range ? `${range.start} – ${range.end}` : '—';
