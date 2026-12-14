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
import { bi, KundaliLang } from './kundaliYogas';
import { vargaText, vedicName } from './vedicNames';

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
  labelHi: string;
  has: (p: PlanetPosition) => boolean;
}[] = [
  { symbol: '*', label: 'Retrograde', labelHi: 'वक्री', has: p => p.retrograde },
  { symbol: '^', label: 'Combust', labelHi: 'अस्त', has: p => p.combust },
  { symbol: '□', label: 'Vargottama', labelHi: 'वर्गोत्तम', has: p => p.vargottama },
  { symbol: '↑', label: 'Exalted', labelHi: 'उच्च', has: p => p.dignity === 'exalted' },
  { symbol: '↓', label: 'Debilitated', labelHi: 'नीच', has: p => p.dignity === 'debilitated' },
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
  labelHi: string;
  firstHouseLabel?: string;
  firstHouseLabelHi?: string;
  caption?: string;
  captionHi?: string;
  pick?: (k: Kundali) => ChartView | undefined;
  /** Placements are D1 positions, so degree and dignity marks apply. */
  d1?: boolean;
}

/** Order of the picker; D-charts not listed here follow in table order. */
const FIXED: FixedChart[] = [
  {
    value: 'lagna',
    label: 'Lagna',
    labelHi: 'लग्न',
    firstHouseLabel: 'LAGNA',
    firstHouseLabelHi: 'लग्न',
    caption: 'D1 Rashi chart from the lagna',
    captionHi:
      'लग्न से D1 राशि चक्र',
    pick: k => k.charts.lagna,
    d1: true,
  },
  {
    value: 'moon',
    label: 'Chandra',
    labelHi: 'चन्द्र',
    firstHouseLabel: 'CHANDRA',
    firstHouseLabelHi: 'चन्द्र',
    caption: 'D1 placements counted from the Moon sign',
    captionHi:
      'D1 के ग्रह, चन्द्र राशि से गिने हुए',
    pick: k => k.charts.moon,
    d1: true,
  },
  { value: 'D9', label: 'Navamsa', labelHi: 'नवांश' },
  {
    value: 'chalit',
    label: 'Chalit',
    labelHi: 'चलित',
    firstHouseLabel: 'BHAVA 1',
    firstHouseLabelHi: 'भाव 1',
    caption:
      'Bhava Chalit (Sripati): grahas placed by house cusps; each number is the sign of that bhava madhya',
    captionHi:
      'भाव चलित (श्रीपति): ग्रह भाव-सन्धि के अनुसार रखे हैं; हर अंक उस भाव मध्य की राशि है',
    pick: k => k.chalit,
    d1: true,
  },
  { value: TRANSIT_CHOICE, label: 'Gochar', labelHi: 'गोचर' },
  {
    value: 'karakamsha',
    label: 'Karakamsha',
    labelHi: 'कारकांश',
    firstHouseLabel: 'KARAKAMSHA',
    firstHouseLabelHi: 'कारकांश',
    caption: "D1 placements from the Atmakaraka's navamsa sign",
    captionHi:
      'आत्मकारक की नवांश राशि से D1 के ग्रह',
    pick: k => k.jaimini.karakamsha,
    d1: true,
  },
  {
    value: 'swamsa',
    label: 'Swamsa',
    labelHi: 'स्वांश',
    firstHouseLabel: 'SWAMSA',
    firstHouseLabelHi: 'स्वांश',
    caption: 'D9 placements from the Karakamsha sign',
    captionHi:
      'कारकांश राशि से D9 के ग्रह',
    pick: k => k.jaimini.swamsa,
  },
];

/** Every chart the picker offers: the fixed ones, then D2 … D60 (D1 is the Lagna chart). */
export function chartChoices(
  k: Pick<Kundali, 'vargas'>,
  lang: KundaliLang = 'en',
): ChartChoice[] {
  const fixed = FIXED.map(f => ({
    value: f.value,
    label: bi(lang, f.label, f.labelHi),
  }));
  const taken = new Set(['D1', ...fixed.map(f => f.value)]);
  return fixed.concat(
    k.vargas
      .filter(v => !taken.has(v.code))
      .map(v => ({
        value: v.code,
        label: `${v.code} ${vargaText(v, lang).name}`,
      })),
  );
}

/** The chart for a choice, or null for Gochar (drawn by its own panel) or an unknown value. */
export function chartFor(
  k: Kundali,
  value: string,
  lang: KundaliLang = 'en',
): ChartPick | null {
  const fixed = FIXED.find(f => f.value === value);
  if (fixed?.pick) {
    const chart = fixed.pick(k);
    return chart
      ? {
          chart,
          firstHouseLabel: bi(
            lang,
            fixed.firstHouseLabel ?? '',
            fixed.firstHouseLabelHi,
          ),
          caption: bi(lang, fixed.caption ?? '', fixed.captionHi),
          marks: fixed.d1 ? chartMarks(k.planets) : undefined,
        }
      : null;
  }
  const varga = k.vargas.find(v => v.code === value);
  if (!varga) return null;
  const text = vargaText(varga, lang);
  return {
    chart: varga.chart,
    firstHouseLabel: `${varga.code} ${bi(lang, 'LAGNA', 'लग्न')}`,
    caption: `${varga.code} ${text.name} — ${text.signifies}`,
  };
}

/** "Saturn 27°19′" rows for the chara karakas, Atmakaraka first. */
export const karakaRows = (
  j: Jaimini,
  lang: KundaliLang = 'en',
): DetailRow[] => [
  ...j.charaKarakas.map(c => ({
    label: bi(
      lang,
      `${c.roleName} (${c.role})`,
      vedicName('charaKaraka', c.role, lang),
    ),
    value: `${vedicName('graha', c.grahaName, lang)} ${c.degree.slice(0, 6)}`,
  })),
  {
    label: bi(lang, 'Karakamsha', 'कारकांश'),
    value: vedicName('sign', j.karakamshaSign, lang),
  },
];

/** Sarvashtakavarga reading: 28+ bindus is a strong sign, under 25 a weak one. */
export const SAV_BANDS = { strong: 28, weak: 25 };
export const savBand = (bindus: number): 'strong' | 'weak' | 'average' =>
  bindus >= SAV_BANDS.strong
    ? 'strong'
    : bindus < SAV_BANDS.weak
    ? 'weak'
    : 'average';
