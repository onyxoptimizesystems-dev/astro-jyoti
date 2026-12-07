import sampleMilanJson from '@/data/astrology/sample-milan.json';
import type {
  BirthProfile,
  Milan,
} from '@/services/api/modules/astrology/types';
import {
  defaultPair,
  doshaStatus,
  formatGuna,
  kootaTone,
  pairReady,
  personRows,
  scorePercent,
} from '../milan';

const m = sampleMilanJson.milan as unknown as Milan;
const profile = (id: string, gender: string) =>
  ({ id, gender } as unknown as BirthProfile);

describe('Kundli Milan sample', () => {
  it('has eight kootas summing to the total, out of 36', () => {
    expect(m.kootas).toHaveLength(8);
    expect(m.max).toBe(36);
    expect(m.kootas.reduce((s, k) => s + k.points, 0)).toBeCloseTo(m.total);
    expect(m.kootas.map(k => k.max)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});

describe('defaultPair / pairReady', () => {
  it('picks the first male and first female profile', () => {
    const pair = defaultPair([
      profile('a', 'female'),
      profile('b', 'male'),
      profile('c', 'male'),
    ]);
    expect(pair).toEqual({ boyId: 'b', girlId: 'a' });
    expect(pairReady(pair)).toBe(true);
  });
  it('is not ready with a missing side or the same person twice', () => {
    expect(pairReady(defaultPair([profile('b', 'male')]))).toBe(false);
    expect(pairReady({ boyId: 'x', girlId: 'x' })).toBe(false);
  });
});

describe('formatting', () => {
  it('shows halves with one decimal and whole numbers plainly', () => {
    expect(formatGuna(23.5)).toBe('23.5');
    expect(formatGuna(24)).toBe('24');
    expect(scorePercent({ total: 18, max: 36 })).toBe(50);
  });
  it('grades a koota by its share of the maximum', () => {
    expect(kootaTone({ points: 8, max: 8 })).toBe('success');
    expect(kootaTone({ points: 0.5, max: 1 })).toBe('warning');
    expect(kootaTone({ points: 0, max: 7 })).toBe('danger');
  });
  it('labels doshas as clear, cancelled or present', () => {
    const d = { name: 'Nadi dosha', note: '' };
    expect(doshaStatus({ ...d, present: false, cancelled: false }).label).toBe(
      'Clear',
    );
    expect(doshaStatus({ ...d, present: true, cancelled: true }).label).toBe(
      'Cancelled',
    );
    expect(doshaStatus({ ...d, present: true, cancelled: false }).tone).toBe(
      'danger',
    );
  });
  it('builds one comparison row per trait', () => {
    const rows = personRows(m);
    expect(rows[0]).toEqual(['Moon sign', m.boy.moonSign, m.girl.moonSign]);
    expect(rows.every(r => r.length === 3)).toBe(true);
  });
});
