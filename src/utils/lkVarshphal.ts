import type { LkVarshphal } from '@/services/api/modules/astrology';
import { formatCalendarDate } from './format';
import { grahaName } from './kpPromises';
import { bi, KundaliLang } from './kundaliYogas';

/** Lal Kitab varshphal covers years of life 1–120. */
export const LK_MIN_AGE = 1;
export const LK_MAX_AGE = 120;

/** Move the shown year of life by `delta`, kept inside 1–120. */
export const stepLkAge = (age: number, delta: number) =>
  Math.min(LK_MAX_AGE, Math.max(LK_MIN_AGE, age + delta));

/** The calendar day before an ISO "YYYY-MM-DD" date. */
export function dayBefore(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
}

/** "17 Aug 2026 – 16 Aug 2027": the year runs up to the day before the next birthday. */
export const lkYearRange = (from: string, to: string) =>
  `${formatCalendarDate(from)} – ${formatCalendarDate(dayBefore(to))}`;

export function lkYearTitle(
  v: Pick<LkVarshphal, 'age' | 'currentAge'>,
  lang: KundaliLang,
) {
  const now = v.age === v.currentAge;
  return bi(
    lang,
    `Year ${v.age} of life${now ? ' · running now' : ''}`,
    `उम्र का ${v.age}वाँ साल${now ? ' · अभी चल रहा' : ''}`,
  );
}

export function lkPeakMonthTitle(v: LkVarshphal, lang: KundaliLang) {
  const range = lkYearRange(v.peakMonth.from, v.peakMonth.to);
  return bi(
    lang,
    `Month ${v.peakMonth.month} of the year · ${range}`,
    `साल का ${v.peakMonth.month}वाँ महीना · ${range}`,
  );
}

/** "Sun 1 → 12" lines: where each planet moved from its birth house this year. */
export const lkYearMoves = (v: LkVarshphal, lang: KundaliLang) =>
  v.planets.map(
    p =>
      `${grahaName(p.planet, lang)} ${p.birthHouse} → ${p.house}${
        p.birthHouse === p.house ? bi(lang, ' (stays)', ' (वही)') : ''
      }`,
  );
