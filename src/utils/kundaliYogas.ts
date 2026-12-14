/** Pure helpers for the kundali Yogas tab: language pick, sorting, badges, source and period lines. */
import namesHi from '@/data/astrology/names-hi.json';
import type {
  Dosha,
  DoshaStatus,
  KundaliSource,
  KundaliYoga,
  SaturnPeriod,
} from '@/services/api/modules/astrology/types';

export type KundaliLang = 'en' | 'hi';

export const KUNDALI_LANGS = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
] as const;

/** The Hindi text when Hindi is chosen and present, else the English. */
export const bi = (lang: KundaliLang, en: string, hi?: string | null) =>
  lang === 'hi' && hi ? hi : en;

type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

export const DOSHA_BADGES: Record<
  DoshaStatus,
  { en: string; hi: string; tone: Tone }
> = {
  present: { en: 'Present', hi: 'उपस्थित', tone: 'warning' },
  mild: { en: 'Mild', hi: 'हल्का', tone: 'info' },
  reduced: { en: 'Reduced', hi: 'कम', tone: 'info' },
  absent: { en: 'Not present', hi: 'नहीं', tone: 'success' },
};

/** Dosha badge; a running Dhaiya (Saturn 4th/8th from the Moon) is named instead of "Mild". */
export function doshaBadge(d: Dosha): { en: string; hi: string; tone: Tone } {
  const running = d.periods?.find(p => p.current);
  if (d.status === 'mild' && running?.kind === 'dhaiya')
    return { en: 'Dhaiya', hi: 'ढैया', tone: 'info' };
  return DOSHA_BADGES[d.status];
}

/** Badge for a yoga: good or needs care, and "weak" when a forming graha is weak. */
export function yogaBadge(
  y: KundaliYoga,
  lang: KundaliLang,
): { label: string; tone: Tone } {
  if (y.effect === 'ashubh')
    return { label: bi(lang, 'Needs care', 'सावधानी'), tone: 'warning' };
  return y.strong
    ? { label: bi(lang, 'Strong', 'बलवान'), tone: 'success' }
    : { label: bi(lang, 'Weak', 'निर्बल'), tone: 'neutral' };
}

/** Strong good yogas first, then weak ones, then the difficult ones; book order within each. */
export function sortYogas(yogas: KundaliYoga[]): KundaliYoga[] {
  const rank = (y: KundaliYoga) =>
    y.effect === 'ashubh' ? 2 : y.strong ? 0 : 1;
  return yogas
    .map((y, i) => ({ y, i }))
    .sort((a, b) => rank(a.y) - rank(b.y) || a.i - b.i)
    .map(x => x.y);
}

/** "3 good · 1 needs care" style summary. */
export function yogaSummary(yogas: KundaliYoga[], lang: KundaliLang): string {
  const good = yogas.filter(y => y.effect === 'shubh').length;
  const care = yogas.length - good;
  if (!yogas.length)
    return bi(
      lang,
      'No classical yoga from our list formed.',
      'हमारी सूची का कोई शास्त्रीय योग नहीं बना।',
    );
  return lang === 'hi'
    ? `${good} शुभ योग${care ? ` · ${care} में सावधानी` : ''}`
    : `${good} good yoga${good === 1 ? '' : 's'}${
        care ? ` · ${care} needing care` : ''
      }`;
}

/** "Book, chapter · to confirm" line under a yoga or dosha. */
export function sourceLine(s: KundaliSource, lang: KundaliLang): string {
  const where = [
    bi(lang, s.book, (namesHi.book as Record<string, string>)[s.book]),
    s.chapter &&
      bi(lang, s.chapter, (namesHi.chapter as Record<string, string>)[s.chapter]),
    s.verse && `${bi(lang, 'v.', 'श्लोक')} ${s.verse}`,
    s.page && `${bi(lang, 'p.', 'पृष्ठ')} ${s.page}`,
  ]
    .filter(Boolean)
    .join(', ');
  const pending = s.note ? ` · ${bi(lang, s.note, s.noteHi)}` : '';
  return `${bi(lang, 'Source', 'स्रोत')}: ${where}${pending}`;
}

/** Doshas that are formed come first, in their server order. */
export const sortDoshas = (doshas: Dosha[]): Dosha[] =>
  [...doshas].sort(
    (a, b) => Number(b.status !== 'absent') - Number(a.status !== 'absent'),
  );

/** One line per Saturn period: title, date range and whether it is running. */
export function saturnPeriodRows(periods: SaturnPeriod[], lang: KundaliLang) {
  return periods.map(p => ({
    key: `${p.kind}-${p.start}`,
    title:
      p.kind === 'sade-sati'
        ? bi(lang, 'Sade Sati', 'साढ़ेसाती')
        : bi(lang, `Dhaiya (${p.houses[0]}th)`, `ढैया (${p.houses[0]}वाँ)`),
    range: `${p.start} → ${p.end}`,
    current: p.current,
  }));
}
