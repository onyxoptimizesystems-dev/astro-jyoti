/** Pure Jyotish display helpers. Calculations live in the backend engine. */
import type {
  Avakhada,
  Ghatak,
  Panchang,
  Relation,
  TimeRange,
  TransitPlanet,
} from '@/services/api/modules/astrology/types';
import { bi, KundaliLang } from './kundaliYogas';
import { nameSyllable, tithiName, vedicName } from './vedicNames';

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

/** "Simha" → "सिंह"; unknown names come back unchanged. */
export const signNameHi = (name: string): string =>
  vedicName('sign', name, 'hi');

/** 1 = Mesha … 12 = Meena. */
export const signName = (sign: number, lang: KundaliLang = 'en'): string =>
  vedicName('sign', SIGN_NAMES[(sign - 1 + 12) % 12] ?? '', lang);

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
export const placeDescription = (
  p: {
    region: string;
    latitude: number;
    longitude: number;
    alsoKnownAs?: string | null;
  },
  lang: KundaliLang = 'en',
): string =>
  [
    p.alsoKnownAs
      ? bi(
          lang,
          `also known as ${p.alsoKnownAs}`,
          `दूसरा नाम ${p.alsoKnownAs}`,
        )
      : null,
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

/** One row: English label, Hindi label, value in the chosen language. */
type Field<T> = [
  string,
  string,
  (s: T, lang: KundaliLang) => string | number | null,
];

const rows = <T>(source: T, fields: Field<T>[], lang: KundaliLang): DetailRow[] =>
  fields.map(([label, labelHi, get]) => ({
    label: bi(lang, label, labelHi),
    value: String(get(source, lang) ?? '—'),
  }));

export const panchangRows = (
  p: Panchang,
  lang: KundaliLang = 'en',
): DetailRow[] =>
  rows(
    p,
    [
      [
        'Day',
        'वार',
        (x, l) => bi(l, `${x.weekday} (${x.vara})`, vedicName('weekday', x.weekday, l)),
      ],
      ['Tithi', 'तिथि', (x, l) => tithiName(x.tithi, l)],
      [
        'Nakshatra',
        'नक्षत्र',
        (x, l) =>
          `${vedicName('nakshatra', x.nakshatra, l)} ${bi(l, 'pada', 'पद')} ${
            x.nakshatraPada
          }`,
      ],
      ['Yoga', 'योग', (x, l) => vedicName('yoga', x.yoga, l)],
      ['Karana', 'करण', (x, l) => vedicName('karana', x.karana, l)],
      ['Sunrise', 'सूर्योदय', x => x.sunrise],
      ['Sunset', 'सूर्यास्त', x => x.sunset],
      [
        'Month (Purnimanta)',
        'मास (पूर्णिमान्त)',
        (x, l) => vedicName('month', x.purnimantaMonth, l),
      ],
      [
        'Month (Amanta)',
        'मास (अमान्त)',
        (x, l) => vedicName('month', x.amantaMonth, l),
      ],
      ['Vikram Samvat', 'विक्रम संवत्', x => x.vikramSamvat],
      ['Shaka Samvat', 'शक संवत्', x => x.shakaSamvat],
    ],
    lang,
  );

export const avakhadaRows = (
  a: Avakhada,
  lang: KundaliLang = 'en',
): DetailRow[] =>
  rows(
    a,
    [
      ['Varna', 'वर्ण', (x, l) => vedicName('varna', x.varna, l)],
      ['Vashya', 'वश्य', (x, l) => vedicName('vashya', x.vashya, l)],
      ['Yoni', 'योनि', (x, l) => vedicName('yoni', x.yoni, l)],
      ['Gana', 'गण', (x, l) => vedicName('gana', x.gana, l)],
      ['Nadi', 'नाड़ी', (x, l) => vedicName('nadi', x.nadi, l)],
      ['Sign', 'राशि', (x, l) => vedicName('sign', x.sign, l)],
      ['Sign lord', 'राशि स्वामी', (x, l) => vedicName('graha', x.signLord, l)],
      [
        'Nakshatra – charan',
        'नक्षत्र – चरण',
        (x, l) => `${vedicName('nakshatra', x.nakshatra, l)} – ${x.charan}`,
      ],
      [
        'Nakshatra lord',
        'नक्षत्र स्वामी',
        (x, l) => vedicName('graha', x.nakshatraLord, l),
      ],
      ['Tithi', 'तिथि', (x, l) => tithiName(x.tithi, l)],
      ['Yoga', 'योग', (x, l) => vedicName('yoga', x.yoga, l)],
      ['Karana', 'करण', (x, l) => vedicName('karana', x.karana, l)],
      ['Yunja', 'युंजा', (x, l) => vedicName('yunja', x.yunja, l)],
      ['Tatva', 'तत्त्व', (x, l) => vedicName('tatva', x.tatva, l)],
      [
        'Name alphabet',
        'नामाक्षर',
        (x, l) => nameSyllable(x.nakshatra, x.charan, x.nameAlphabet, l),
      ],
      ['Paya', 'पाया', (x, l) => vedicName('paya', x.paya, l)],
    ],
    lang,
  );

export const ghatakRows = (g: Ghatak, lang: KundaliLang = 'en'): DetailRow[] =>
  rows(
    g,
    [
      ['Month', 'मास', (x, l) => vedicName('month', x.month, l)],
      ['Tithi', 'तिथि', (x, l) => vedicName('tithiGroup', x.tithi, l)],
      ['Day', 'वार', (x, l) => vedicName('weekday', x.day, l)],
      ['Nakshatra', 'नक्षत्र', (x, l) => vedicName('nakshatra', x.nakshatra, l)],
      ['Yoga', 'योग', (x, l) => vedicName('yoga', x.yoga, l)],
      ['Karana', 'करण', (x, l) => vedicName('karana', x.karana, l)],
      ['Prahar', 'प्रहर', x => x.prahar],
      ['Moon sign', 'चन्द्र राशि', (x, l) => vedicName('sign', x.moonSign, l)],
    ],
    lang,
  );

/** Short cell text and full name for each friendship grade. */
export const RELATIONS: Record<
  Relation,
  { short: string; label: string; shortHi: string; labelHi: string }
> = {
  'great-friend': {
    short: 'GF',
    label: 'Great friend',
    shortHi: 'अमि',
    labelHi: 'अधिमित्र',
  },
  friend: { short: 'F', label: 'Friend', shortHi: 'मि', labelHi: 'मित्र' },
  neutral: { short: 'N', label: 'Neutral', shortHi: 'स', labelHi: 'सम' },
  enemy: { short: 'E', label: 'Enemy', shortHi: 'श', labelHi: 'शत्रु' },
  'great-enemy': {
    short: 'GE',
    label: 'Great enemy',
    shortHi: 'अश',
    labelHi: 'अधिशत्रु',
  },
};

/** "Simha 08°32′ · house 8 · 10th from Moon" */
export const transitLine = (
  p: TransitPlanet,
  lang: KundaliLang = 'en',
): string =>
  `${vedicName('sign', p.sign, lang)} ${p.degree.slice(0, 6)} · ${bi(
    lang,
    `house ${p.houseFromLagna} · ${ordinal(p.houseFromMoon)} from Moon`,
    `भाव ${p.houseFromLagna} · चन्द्र से भाव ${p.houseFromMoon}`,
  )}`;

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
