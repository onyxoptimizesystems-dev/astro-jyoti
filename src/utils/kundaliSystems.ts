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
export const officerRows = (v: Varshphal): DetailRow[] =>
  v.officers.map(o => ({
    label: o.role,
    value: `${o.grahaName} · ${o.basis}`,
  }));

/** Solar return time, day or night, and the Muntha. */
export const varshphalRows = (v: Varshphal): DetailRow[] => [
  { label: 'Varsha pravesh', value: v.praveshLocal },
  { label: 'Return by', value: v.dayReturn ? 'Day' : 'Night' },
  { label: 'Completed years', value: String(v.age) },
  {
    label: 'Muntha',
    value: `${v.muntha.sign}, house ${v.muntha.house} (lord ${v.muntha.lordName})`,
  },
];

/** "Sthana 3.26 · Dig 0.78 …" in rupas. */
export function shadbalaParts(r: ShadbalaRow): string {
  const parts: [string, number][] = [
    ['Sthana', r.sthana],
    ['Dig', r.dig],
    ['Kala', r.kala],
    ['Cheshta', r.cheshta],
    ['Naisargika', r.naisargika],
    ['Drik', r.drik],
  ];
  return parts.map(([k, v]) => `${k} ${(v / 60).toFixed(2)}`).join(' · ');
}

export const isStrong = (r: ShadbalaRow) => r.ratio >= 1;

/** Strongest first. */
export const byRank = (rows: ShadbalaRow[]) =>
  [...rows].sort((a, b) => a.rank - b.rank);
