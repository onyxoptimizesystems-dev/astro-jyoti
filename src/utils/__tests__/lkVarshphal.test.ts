import sample from '@/data/astrology/sample-lal-kitab-varshphal.json';
import type { LkVarshphal } from '@/services/api/modules/astrology';
import {
  dayBefore,
  lkYearMoves,
  lkYearRange,
  lkYearTitle,
  stepLkAge,
} from '../lkVarshphal';

const v = sample as unknown as LkVarshphal;

describe('lkVarshphal', () => {
  it('keeps the year of life inside 1–120', () => {
    expect(stepLkAge(1, -1)).toBe(1);
    expect(stepLkAge(120, 1)).toBe(120);
    expect(stepLkAge(33, 1)).toBe(34);
  });

  it('ends the year the day before the next birthday', () => {
    expect(dayBefore('2027-03-01')).toBe('2027-02-28');
    expect(dayBefore('2027-01-01')).toBe('2026-12-31');
    expect(lkYearRange('2026-08-17', '2027-08-17')).toBe(
      '17 Aug 2026 – 16 Aug 2027',
    );
  });

  it('marks the year running now', () => {
    expect(lkYearTitle({ age: 33, currentAge: 33 }, 'en')).toBe(
      'Year 33 of life · running now',
    );
    expect(lkYearTitle({ age: 34, currentAge: 33 }, 'en')).toBe(
      'Year 34 of life',
    );
  });

  it('sample matches the 120-year table row for its age', () => {
    expect(v.houseMap).toHaveLength(12);
    for (const p of v.planets)
      expect(p.house).toBe(v.houseMap[p.birthHouse - 1]);
    expect(lkYearMoves(v, 'en')).toHaveLength(9);
  });
});
