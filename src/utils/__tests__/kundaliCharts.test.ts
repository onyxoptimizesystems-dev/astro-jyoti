import kundali from '@/data/astrology/sample-kundali.json';
import type { Kundali } from '@/services/api/modules/astrology/types';
import {
  CHART_SYMBOLS,
  chartChoices,
  chartMarks,
  chartFor,
  karakaRows,
  savBand,
  TRANSIT_CHOICE,
} from '../kundaliCharts';

const k = kundali as unknown as Kundali;

describe('kundali chart picker', () => {
  it('offers the fixed charts first, then every varga but D1 and D9 once', () => {
    const values = chartChoices(k).map(c => c.value);
    expect(values.slice(0, 7)).toEqual([
      'lagna',
      'moon',
      'D9',
      'chalit',
      TRANSIT_CHOICE,
      'karakamsha',
      'swamsa',
    ]);
    expect(values).not.toContain('D1');
    // Lal Kitab is its own sub-module, never a Vedic chart.
    expect(values).not.toContain('lalKitab');
    expect(values.filter(v => v === 'D9')).toHaveLength(1);
    expect(values).toHaveLength(7 + 14);
  });

  it('finds a chart for every choice except Gochar', () => {
    for (const { value } of chartChoices(k)) {
      const pick = chartFor(k, value);
      if (value === TRANSIT_CHOICE) expect(pick).toBeNull();
      else expect(pick?.chart.houseSigns).toHaveLength(12);
    }
    expect(chartFor(k, 'D60')?.firstHouseLabel).toBe('D60 LAGNA');
    expect(chartFor(k, 'nope')).toBeNull();
  });

  it('draws the D9 choice as the Navamsa chart', () => {
    expect(chartFor(k, 'D9')?.chart.ascSign).toBe(k.charts.navamsa.ascSign);
  });

  it('lists the chara karakas then the Karakamsha', () => {
    const rows = karakaRows(k.jaimini);
    expect(rows).toHaveLength(8);
    expect(rows[0].label).toBe('Atmakaraka (AK)');
    expect(rows[7]).toEqual({
      label: 'Karakamsha',
      value: k.jaimini.karakamshaSign,
    });
  });

  it('bands Sarvashtakavarga bindus', () => {
    expect(savBand(28)).toBe('strong');
    expect(savBand(25)).toBe('average');
    expect(savBand(24)).toBe('weak');
    expect(k.ashtakavarga.sarva.reduce((a, b) => a + b, 0)).toBe(337);
  });
});

describe('chart marks', () => {
  const marks = chartMarks(k.planets);

  it('gives every graha and the lagna a two-digit degree', () => {
    for (const p of k.planets) {
      expect(marks[p.code]?.degree).toBe(p.degree.slice(0, 2));
    }
  });

  it('marks exactly the flagged grahas with each symbol', () => {
    for (const { symbol, has } of CHART_SYMBOLS) {
      for (const p of k.planets) {
        expect(marks[p.code]?.symbols.includes(symbol)).toBe(has(p));
      }
    }
  });

  it('adds marks only to charts drawn from D1 positions', () => {
    expect(chartFor(k, 'lagna')?.marks).toBeDefined();
    expect(chartFor(k, 'moon')?.marks).toBeDefined();
    expect(chartFor(k, 'D9')?.marks).toBeUndefined();
  });
});
