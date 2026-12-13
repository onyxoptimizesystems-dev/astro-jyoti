import type {
  GrahaCode,
  LkCorrection,
  LkCorrectionCandidate,
  LkLifeAnswer,
  LkPalmLine,
  LkPalmMark,
} from '@/services/api/modules/astrology';
import { grahaName } from './kpPromises';
import { bi, KundaliLang } from './kundaliYogas';

export const LK_LIFE_OPTIONS: {
  value: LkLifeAnswer;
  en: string;
  hi: string;
}[] = [
  { value: 'good', en: 'Mostly well', hi: 'ज़्यादातर अच्छा' },
  { value: 'bad', en: 'Troubled', hi: 'परेशानी रही' },
];

export const LK_LINE_OPTIONS: { value: LkPalmLine; en: string; hi: string }[] =
  [
    { value: 'fish', en: 'Fish line', hi: 'मछली रेखा' },
    { value: 'crow', en: 'Crow-foot line', hi: 'कौआ रेखा' },
  ];

/** Sets a planet's answer; picking the same answer again clears it. */
export function toggleLife(
  life: Partial<Record<GrahaCode, LkLifeAnswer>>,
  g: GrahaCode,
  v: LkLifeAnswer,
): Partial<Record<GrahaCode, LkLifeAnswer>> {
  const next = { ...life };
  if (next[g] === v) delete next[g];
  else next[g] = v;
  return next;
}

const range = (hs: number[]) =>
  hs.length > 2 && hs[hs.length - 1] - hs[0] === hs.length - 1
    ? `${hs[0]}–${hs[hs.length - 1]}`
    : hs.join(', ');

/** "Saturn 12 · Moon 2" — where a mark places planets. */
export function lkMarkPlace(m: LkPalmMark, lang: KundaliLang): string {
  if (!m.place.length) return bi(lang, 'Read by count', 'गिनती से');
  return m.place
    .map(p => `${grahaName(p.planet, lang)} ${range(p.houses)}`)
    .join(' · ');
}

export function lkShiftLabel(k: number, lang: KundaliLang): string {
  if (k === 0) return bi(lang, 'Birth chart', 'जन्म कुंडली');
  const n = Math.abs(k);
  return k > 0
    ? bi(lang, `Lagna ${n} later`, `लग्न ${n} राशि आगे`)
    : bi(lang, `Lagna ${n} earlier`, `लग्न ${n} राशि पीछे`);
}

/** One line per candidate: "Birth chart: 5 of 9 match ★". */
export function lkCandidateLines(c: LkCorrection, lang: KundaliLang): string[] {
  return c.candidates.map(
    x =>
      `${lkShiftLabel(x.shift, lang)}: ${
        lang === 'hi'
          ? `${x.checked} में ${x.matched} मेल`
          : `${x.matched} of ${x.checked} match`
      }${x.shift === c.best ? ' ★' : ''}`,
  );
}

/** Planets whose house changes between the birth chart and the best shift. */
export function lkMoveLines(c: LkCorrection, lang: KundaliLang): string[] {
  const birth = c.candidates.find(x => x.shift === 0);
  const best = c.candidates.find(x => x.shift === c.best);
  if (!birth || !best || best.shift === 0) return [];
  return best.houses.map(h => {
    const from = birth.houses.find(b => b.planet === h.planet)?.house;
    const ok = okFor(best, h.planet);
    return `${grahaName(h.planet, lang)}: ${bi(
      lang,
      'house',
      'खाना',
    )} ${from} → ${h.house}${ok === undefined ? '' : ok ? ' ✓' : ' ✗'}`;
  });
}

const okFor = (c: LkCorrectionCandidate, g: GrahaCode) => {
  const cs = c.checks.filter(x => x.planet === g);
  return cs.length ? cs.every(x => x.ok) : undefined;
};
