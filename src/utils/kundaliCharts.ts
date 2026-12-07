/**
 * Which charts the Kundali screen can draw, and how to label each. Pure — the charts
 * themselves come computed from the backend.
 */
import type {
  ChartView,
  Jaimini,
  Kundali,
  PlanetPosition,
} from '@/services/api/modules/astrology/types';
import type { DetailRow } from './astrology';

export interface ChartChoice {
  value: string;
  label: string;
}

/** Degree in the sign and status symbols drawn next to a graha in the chart. */
export interface ChartMark {
  /** Whole degrees in the sign, two digits ("07"). */
  degree: string;
  /** e.g. "*^" for a retrograde, combust graha. */
  symbols: string;
}
export type ChartMarks = Partial<Record<string, ChartMark>>;

/** Chart symbols in drawing order, with the legend text. */
export const CHART_SYMBOLS: {
  symbol: string;
  label: string;
  has: (p: PlanetPosition) => boolean;
}[] = [
  { symbol: '*', label: 'Retrograde', has: p => p.retrograde },
  { symbol: '^', label: 'Combust', has: p => p.combust },
  { symbol: '□', label: 'Vargottama', has: p => p.vargottama },
  { symbol: '↑', label: 'Exalted', has: p => p.dignity === 'exalted' },
  { symbol: '↓', label: 'Debilitated', has: p => p.dignity === 'debilitated' },
];
export const RETROGRADE_SYMBOL = CHART_SYMBOLS[0].symbol;

/** Degree and symbols of each graha (and the lagna, as "As") from the D1 positions. */
export function chartMarks(planets: PlanetPosition[]): ChartMarks {
  return Object.fromEntries(
    planets.map(p => [
      p.code,
      {
        degree: p.degree.slice(0, 2),
        symbols: CHART_SYMBOLS.filter(c => c.has(p))
          .map(c => c.symbol)
          .join(''),
      },
    ]),
  );
}

/** A drawable chart with its first-house label and caption. */
export interface ChartPick {
  chart: ChartView;
  firstHouseLabel: string;
  caption: string;
  /** Present for charts drawn from D1 positions, where degrees and dignities apply. */
  marks?: ChartMarks;
}

/** Gochar comes from its own query, not from the kundali. */
export const TRANSIT_CHOICE = 'transit';

interface FixedChart {
  value: string;
  label: string;
  firstHouseLabel?: string;
  caption?: string;
  pick?: (k: Kundali) => ChartView | undefined;
  /** Placements are D1 positions, so degree and dignity marks apply. */
  d1?: boolean;
}

/** Order of the picker; D-charts not listed here follow in table order. */
const FIXED: FixedChart[] = [
  {
    value: 'lagna',
    label: 'Lagna',
    firstHouseLabel: 'LAGNA',
    caption: 'D1 Rashi chart from the lagna',
    pick: k => k.charts.lagna,
    d1: true,
  },
  {
    value: 'moon',
    label: 'Chandra',
    firstHouseLabel: 'CHANDRA',
    caption: 'D1 placements counted from the Moon sign',
    pick: k => k.charts.moon,
    d1: true,
  },
  { value: 'D9', label: 'Navamsa' },
  {
    value: 'chalit',
    label: 'Chalit',
    firstHouseLabel: 'BHAVA 1',
    caption:
      'Bhava Chalit (Sripati): grahas placed by house cusps; each number is the sign of that bhava madhya',
    pick: k => k.chalit,
    d1: true,
  },
  { value: TRANSIT_CHOICE, label: 'Gochar' },
  {
    value: 'karakamsha',
    label: 'Karakamsha',
    firstHouseLabel: 'KARAKAMSHA',
    caption: "D1 placements from the Atmakaraka's navamsa sign",
    pick: k => k.jaimini.karakamsha,
    d1: true,
  },
  {
    value: 'swamsa',
    label: 'Swamsa',
    firstHouseLabel: 'SWAMSA',
    caption: 'D9 placements from the Karakamsha sign',
    pick: k => k.jaimini.swamsa,
  },
  {
    value: 'lalKitab',
    label: 'Lal Kitab',
    firstHouseLabel: 'LAL KITAB',
    caption:
      'Lal Kitab: Mesha fixed in house 1, grahas in the house of their D1 sign',
    pick: k => k.charts.lalKitab,
    d1: true,
  },
];

/** Every chart the picker offers: the fixed ones, then D2 … D60 (D1 is the Lagna chart). */
export function chartChoices(k: Pick<Kundali, 'vargas'>): ChartChoice[] {
  const fixed = FIXED.map(f => ({ value: f.value, label: f.label }));
  const taken = new Set(['D1', ...fixed.map(f => f.value)]);
  return fixed.concat(
    k.vargas
      .filter(v => !taken.has(v.code))
      .map(v => ({ value: v.code, label: `${v.code} ${v.name}` })),
  );
}

/** The chart for a choice, or null for Gochar (drawn by its own panel) or an unknown value. */
export function chartFor(k: Kundali, value: string): ChartPick | null {
  const fixed = FIXED.find(f => f.value === value);
  if (fixed?.pick) {
    const chart = fixed.pick(k);
    return chart
      ? {
          chart,
          firstHouseLabel: fixed.firstHouseLabel ?? '',
          caption: fixed.caption ?? '',
          marks: fixed.d1 ? chartMarks(k.planets) : undefined,
        }
      : null;
  }
  const varga = k.vargas.find(v => v.code === value);
  if (!varga) return null;
  return {
    chart: varga.chart,
    firstHouseLabel: `${varga.code} LAGNA`,
    caption: `${varga.code} ${varga.name} — ${varga.signifies}`,
  };
}

/** "Saturn 27°19′" rows for the chara karakas, Atmakaraka first. */
export const karakaRows = (j: Jaimini): DetailRow[] => [
  ...j.charaKarakas.map(c => ({
    label: `${c.roleName} (${c.role})`,
    value: `${c.grahaName} ${c.degree.slice(0, 6)}`,
  })),
  { label: 'Karakamsha', value: j.karakamshaSign },
];

/** Sarvashtakavarga reading: 28+ bindus is a strong sign, under 25 a weak one. */
export const SAV_BANDS = { strong: 28, weak: 25 };
export const savBand = (bindus: number): 'strong' | 'weak' | 'average' =>
  bindus >= SAV_BANDS.strong
    ? 'strong'
    : bindus < SAV_BANDS.weak
    ? 'weak'
    : 'average';
