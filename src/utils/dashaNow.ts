/** Pure helpers for the Dasha tab: the running periods and their readings (K2). */
import type {
  DashaMeanings,
  DashaRelation,
  DashaTone,
  GrahaCode,
  Kundali,
} from '@/services/api/modules/astrology/types';
import { bi, KundaliLang } from '@/utils/kundaliYogas';

type Tone = 'success' | 'info' | 'warning';

export const DASHA_TONES: Record<
  DashaTone,
  { en: string; hi: string; tone: Tone }
> = {
  supportive: { en: 'Supportive', hi: 'सहायक', tone: 'success' },
  mixed: { en: 'Mixed', hi: 'मिश्रित', tone: 'info' },
  testing: { en: 'Needs care', hi: 'सावधानी', tone: 'warning' },
};

/** The running Vimshottari maha › antar › pratyantar and Yogini maha › antar. */
export function runningDasha(k: Pick<Kundali, 'dashas' | 'yogini'>) {
  const maha = k.dashas.find(d => d.current);
  const antar = maha?.antardashas.find(a => a.current);
  const pratyantar = antar?.pratyantars?.find(p => p.current);
  const yogini = k.yogini.find(y => y.current);
  const yoginiAntar = yogini?.antardashas?.find(a => a.current);
  return { maha, antar, pratyantar, yogini, yoginiAntar };
}

export const lordMeaning = (m: DashaMeanings, lord: GrahaCode) =>
  m.lords.find(l => l.lord === lord);

/** House of `child` counted from `parent`'s sign, 1..12. */
export const houseFromLord = (
  planets: Kundali['planets'],
  parent: GrahaCode,
  child: GrahaCode,
) => {
  const sign = (c: GrahaCode) =>
    planets.find(p => p.code === c)?.signNumber ?? 1;
  return ((sign(child) - sign(parent) + 12) % 12) + 1;
};

/** How a sub-period lord works with its parent lord (relation group from the data). */
export function relationFor(
  m: DashaMeanings,
  planets: Kundali['planets'],
  parent: GrahaCode,
  child: GrahaCode,
): (DashaRelation & { house: number }) | undefined {
  const house = houseFromLord(planets, parent, child);
  const r = m.relations.find(x => x.houses.includes(house));
  return r && { ...r, house };
}

/** "Moon › Rahu › Mars" in the chosen language. */
export function chainLabel(
  names: { en: string; hi: string }[],
  lang: KundaliLang,
): string {
  return names.map(n => bi(lang, n.en, n.hi)).join(' › ');
}

/** A dasha lord's name in the chosen language (from the server's lord readings). */
export function lordName(
  m: DashaMeanings,
  lord: GrahaCode,
  lang: KundaliLang,
): string {
  const l = lordMeaning(m, lord);
  return l ? bi(lang, l.name, l.nameHi) : lord;
}

/** Yogini periods to show by default: the birth balance, then the running one and the next `after`. */
export function yoginiWindow<T extends { current: boolean }>(
  periods: T[],
  after = 3,
): T[] {
  const i = periods.findIndex(p => p.current);
  if (i < 0) return periods;
  const shown = periods.slice(i, i + 1 + after);
  return i > 0 ? [periods[0], ...shown] : shown;
}

/** "until 5 Feb 2034" / "5 Feb 2034 तक" (Hindi puts the postposition after the date). */
export const untilLabel = (date: string, lang: KundaliLang) =>
  bi(lang, `until ${date}`, `${date} तक`);
