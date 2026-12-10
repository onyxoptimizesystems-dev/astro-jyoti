import kundaliJson from '@/data/astrology/sample-kundali.json';
import type {
  Kundali,
  KundaliYoga,
} from '@/services/api/modules/astrology/types';
import {
  bi,
  doshaBadge,
  saturnPeriodRows,
  sortDoshas,
  sortYogas,
  sourceLine,
  yogaBadge,
  yogaSummary,
} from '@/utils/kundaliYogas';

const kundali = kundaliJson as unknown as Kundali;

const yoga = (over: Partial<KundaliYoga>): KundaliYoga => ({
  code: 'Y',
  category: 'other',
  effect: 'shubh',
  name: 'Y',
  nameHi: 'य',
  why: '',
  whyHi: '',
  result: '',
  resultHi: '',
  grahas: [],
  strong: true,
  source: { book: 'BPHS' },
  ...over,
});

describe('kundali yogas utils', () => {
  it('picks Hindi only when chosen and present', () => {
    expect(bi('hi', 'a', 'अ')).toBe('अ');
    expect(bi('hi', 'a', '')).toBe('a');
    expect(bi('en', 'a', 'अ')).toBe('a');
  });

  it('sorts strong good yogas first and difficult ones last', () => {
    const ys = [
      yoga({ code: 'bad', effect: 'ashubh' }),
      yoga({ code: 'weak', strong: false }),
      yoga({ code: 'good' }),
    ];
    expect(sortYogas(ys).map(y => y.code)).toEqual(['good', 'weak', 'bad']);
    expect(yogaBadge(ys[0], 'en').label).toBe('Needs care');
    expect(yogaSummary(ys, 'en')).toBe('2 good yogas · 1 needing care');
  });

  it('writes the source with the pending note', () => {
    expect(
      sourceLine({ book: 'BPHS', chapter: 'Ch. 75', note: 'to confirm' }, 'en'),
    ).toBe('Source: BPHS, Ch. 75 · to confirm');
  });

  it('labels Saturn periods', () => {
    const rows = saturnPeriodRows(
      [
        {
          kind: 'dhaiya',
          houses: [8],
          start: '2000-01-01',
          end: '2002-06-01',
          current: false,
        },
        {
          kind: 'sade-sati',
          houses: [12, 1, 2],
          start: '2022-04-29',
          end: '2030-04-17',
          current: true,
        },
      ],
      'en',
    );
    expect(rows.map(r => r.title)).toEqual(['Dhaiya (8th)', 'Sade Sati']);
    expect(rows[1].current).toBe(true);
  });

  it('names a running Dhaiya instead of "Mild"', () => {
    const sadeSati = kundali.doshas.find(d => d.code === 'sade-sati')!;
    const period = {
      kind: 'dhaiya' as const,
      houses: [8],
      start: '2024-01-01',
      end: '2027-01-01',
      current: true,
    };
    expect(
      doshaBadge({ ...sadeSati, status: 'mild', periods: [period] }).en,
    ).toBe('Dhaiya');
    expect(
      doshaBadge({ ...sadeSati, status: 'absent', periods: [] }).en,
    ).toBe('Not present');
  });

  it('the exported sample carries bilingual yogas and doshas with sources', () => {
    expect(kundali.yogas.length).toBeGreaterThan(0);
    for (const y of kundali.yogas) {
      expect(y.nameHi).toBeTruthy();
      expect(y.whyHi).not.toMatch(/\{\w+\}/);
      expect(y.source.book).toBeTruthy();
    }
    const doshas = sortDoshas(kundali.doshas);
    expect(doshas.map(d => d.code).sort()).toEqual([
      'grahan',
      'guru-chandal',
      'kaal-sarp',
      'manglik',
      'sade-sati',
    ]);
    expect(doshas[doshas.length - 1].status).toBe('absent');
    expect(
      kundali.doshas.find(d => d.code === 'sade-sati')?.periods?.length,
    ).toBeGreaterThan(0);
  });
});
