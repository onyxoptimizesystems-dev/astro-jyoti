import kp from '@/data/astrology/sample-kp.json';
import kundali from '@/data/astrology/sample-kundali.json';
import varshphal from '@/data/astrology/sample-varshphal.json';
import type {
  KpChart,
  Kundali,
  Varshphal,
} from '@/services/api/modules/astrology/types';
import { chartFor } from '../kundaliCharts';
import {
  byRank,
  kpCuspRows,
  kpPlanetRows,
  officerRows,
  shadbalaParts,
  significatorRows,
  varshphalBounds,
} from '../kundaliSystems';

const k = kundali as unknown as Kundali;
const chart = kp as unknown as KpChart;
const years = varshphal as unknown as Varshphal[];

describe('KP tables', () => {
  it('lists twelve cusps and the lagna plus nine grahas, six columns each', () => {
    expect(kpCuspRows(chart.cusps)).toHaveLength(12);
    const planets = kpPlanetRows(chart.planets);
    expect(planets).toHaveLength(10);
    expect(planets.every(r => r.length === 6)).toBe(true);
    expect(planets[0][0]).toBe('As');
  });

  it('reads every planet significator back by house', () => {
    const rows = significatorRows(chart.houseSignificators);
    expect(rows).toHaveLength(12);
    // Each graha occupies exactly one house, so level B names all nine once.
    const levelB = rows.flatMap(r => (r[2] === '—' ? [] : r[2].split(' ')));
    expect(levelB.sort()).toEqual(
      chart.planetSignificators.map(p => p.graha).sort(),
    );
  });
});

describe('Varshphal', () => {
  it('exports consecutive years with five office-bearers each', () => {
    years.forEach((v, i) => {
      expect(v.year).toBe(years[0].year + i);
      expect(officerRows(v)).toHaveLength(5);
    });
  });

  it('bounds the year stepper from the birth year to 120 years on', () => {
    const v = years[0];
    expect(varshphalBounds(v)).toEqual({
      min: v.year - v.age,
      max: v.year - v.age + 120,
    });
  });
});

describe('Shad Bala and Lal Kitab', () => {
  it('ranks all seven grahas once and splits the total into six parts', () => {
    const ranked = byRank(k.shadbala.rows);
    expect(ranked.map(r => r.rank)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(shadbalaParts(ranked[0]).split(' · ')).toHaveLength(6);
  });

  it('draws the Lal Kitab chart with Mesha in house 1', () => {
    const pick = chartFor(k, 'lalKitab');
    expect(pick?.chart.houseSigns[0]).toBe(1);
    const sun = pick?.chart.placements.find(p => p.code === 'Su');
    expect(sun?.house).toBe(sun?.sign);
  });
});
