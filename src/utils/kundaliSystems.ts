/**
 * Table rows and labels for the KP, Varshphal and Shad Bala views. Pure — every number comes
 * computed from the backend.
 */
import type {
  KpCusp,
  KpFourFold,
  KpHouseSignificator,
  KpPlanet,
  KpPlanetSignificator,
  ShadbalaRow,
  Varshphal,
} from '@/services/api/modules/astrology/types';
import type { DetailRow } from './astrology';
import { RETROGRADE_SYMBOL } from './kundaliCharts';
import { bi, KundaliLang } from './kundaliYogas';
import { vedicName } from './vedicNames';

/** "Maka 11°18′" — sign abbreviation and degree to the minute. */
const at = (sign: string, degree: string) =>
  `${sign.slice(0, 4)} ${degree.slice(0, 6)}`;

export const KP_LORD_HEADERS = ['Sign', 'Star', 'Sub', 'S-sub'];

/** House, position and the four lords of each Placidus cusp. */
export const kpCuspRows = (cusps: KpCusp[]): string[][] =>
  cusps.map(c => [
    String(c.house),
    at(c.sign, c.degree),
    c.lords.sign,
    c.lords.star,
    c.lords.sub,
    c.lords.subSub,
  ]);

/** Graha (* when retrograde), position and the four lords. */
export const kpPlanetRows = (planets: KpPlanet[]): string[][] =>
  planets.map(p => [
    `${p.code}${p.retrograde ? RETROGRADE_SYMBOL : ''}`,
    at(p.sign, p.degree),
    p.lords.sign,
    p.lords.star,
    p.lords.sub,
    p.lords.subSub,
  ]);

/** House and the grahas signifying it at levels A–D ("—" where none). */
export const significatorRows = (houses: KpHouseSignificator[]): string[][] =>
  houses.map(h => [
    String(h.house),
    ...[h.a, h.b, h.c, h.d].map(list => (list.length ? list.join(' ') : '—')),
  ]);

const houseList = (houses: number[]) =>
  houses.length ? [...houses].sort((a, b) => a - b).join(' ') : '—';

/** Marks a graha with no planet in its stars (it gives its own houses strongly). */
export const NONE_IN_STAR_MARK = '°';

/** Graha and the houses it signifies at levels A–D. */
export const planetSignificatorRows = (
  list: KpPlanetSignificator[],
): string[][] =>
  list.map(p => [
    `${p.graha}${p.noneInStar ? NONE_IN_STAR_MARK : ''}`,
    ...[p.a, p.b, p.c, p.d].map(houseList),
  ]);

/** Graha, then the houses of itself, its star lord, sub lord and sub-sub lord ("Ve 2 7"). */
export const fourFoldRows = (list: KpFourFold[]): string[][] =>
  list.map(f => [
    f.graha,
    ...f.chain.map(l =>
      l.level === 'planet'
        ? houseList(l.houses)
        : `${l.graha} ${houseList(l.houses)}`,
    ),
  ]);

/** First and last years the backend serves: the birth year to 120 years on. */
export const VARSHPHAL_MAX_AGE = 120;
export const varshphalBounds = (v: Pick<Varshphal, 'year' | 'age'>) => ({
  min: v.year - v.age,
  max: v.year - v.age + VARSHPHAL_MAX_AGE,
});

/** The five office-bearers, each with the reason it holds the office. */
export const officerRows = (
  v: Varshphal,
  lang: KundaliLang = 'en',
): DetailRow[] =>
  v.officers.map(o => ({
    label: bi(lang, o.role, o.roleHi),
    value: `${vedicName('graha', o.grahaName, lang)} · ${bi(
      lang,
      o.basis,
      o.basisHi,
    )}`,
  }));

/** Solar return time, day or night, and the Muntha. */
export function varshphalRows(
  v: Varshphal,
  lang: KundaliLang = 'en',
): DetailRow[] {
  const { sign, house, lordName } = v.muntha;
  return [
    { label: bi(lang, 'Varsha pravesh', 'वर्ष प्रवेश'), value: v.praveshLocal },
    {
      label: bi(lang, 'Return by', 'प्रवेश का समय'),
      value: v.dayReturn ? bi(lang, 'Day', 'दिन') : bi(lang, 'Night', 'रात्रि'),
    },
    { label: bi(lang, 'Completed years', 'पूरे वर्ष'), value: String(v.age) },
    {
      label: bi(lang, 'Muntha', 'मुंथा'),
      value: bi(
        lang,
        `${sign}, house ${house} (lord ${lordName})`,
        `${vedicName('sign', sign, lang)}, भाव ${house} (स्वामी ${vedicName(
          'graha',
          lordName,
          lang,
        )})`,
      ),
    },
  ];
}

/** "Sthana 3.26 · Dig 0.78 …" in rupas. */
export function shadbalaParts(
  r: ShadbalaRow,
  lang: KundaliLang = 'en',
): string {
  const parts: [string, string, number][] = [
    ['Sthana', 'स्थान', r.sthana],
    ['Dig', 'दिक्', r.dig],
    ['Kala', 'काल', r.kala],
    ['Cheshta', 'चेष्टा', r.cheshta],
    ['Naisargika', 'नैसर्गिक', r.naisargika],
    ['Drik', 'दृक्', r.drik],
  ];
  return parts
    .map(([en, hi, v]) => `${bi(lang, en, hi)} ${(v / 60).toFixed(2)}`)
    .join(' · ');
}

export const isStrong = (r: ShadbalaRow) => r.ratio >= 1;

/** Strongest first. */
export const byRank = (rows: ShadbalaRow[]) =>
  [...rows].sort((a, b) => a.rank - b.rank);
