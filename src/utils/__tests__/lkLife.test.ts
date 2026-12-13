import sample from '@/data/astrology/sample-lal-kitab-life.json';
import type { LkLife } from '@/services/api/modules/astrology';
import {
  lkComboTitle,
  lkGroupState,
  lkGroupTitle,
  lkHouseLine,
  lkMarriageYears,
  lkPairSubtitle,
  lkRajYogaLine,
  lkWealthLines,
} from '../lkLife';

const l = sample as unknown as LkLife;

describe('lkLife', () => {
  it('titles a combination by house and planets', () => {
    expect(
      lkComboTitle(
        {
          house: 1,
          planets: ['Su', 'Me'],
          groups: [],
          pairs: [],
          note: null,
        },
        'en',
      ),
    ).toBe('House 1 · Sun and Mercury');
    expect(
      lkComboTitle(
        {
          house: 4,
          planets: ['Su', 'Mo', 'Me'],
          groups: [],
          pairs: [],
          note: null,
        },
        'en',
      ),
    ).toBe('House 4 · Sun, Moon and Mercury');
  });

  it('titles a group and labels its state', () => {
    const g = {
      planets: ['Su' as const, 'Mo' as const, 'Ve' as const],
      state: 'mixed' as const,
      lines: [],
      source: 'AS p328',
    };
    expect(lkGroupTitle(g, 'en')).toBe('Sun + Moon + Venus together');
    expect(lkGroupState(g.state, 'en')).toEqual({
      label: 'Mixed',
      tone: 'warning',
    });
  });

  it('describes a pair with friendship and state', () => {
    const p = l.combos[0].pairs[0];
    expect(lkPairSubtitle(p, 'en')).toMatch(/·.*·/);
    expect(lkPairSubtitle({ ...p, state: 'troubled' }, 'en')).toContain(
      'troubled state',
    );
  });

  it('labels the house line only when it speaks for the other side', () => {
    const p = {
      ...l.combos[0].pairs[0],
      state: 'good' as const,
      houseLine: {
        side: 'good' as const,
        text: { en: 'Trade pays.', hi: 'व्यापार।' },
      },
    };
    expect(lkHouseLine(p, 3, 'en')).toBe('In house 3: Trade pays.');
    expect(lkHouseLine({ ...p, state: 'troubled' }, 3, 'en')).toBe(
      'In house 3, when well placed: Trade pays.',
    );
    expect(lkHouseLine({ ...p, houseLine: null }, 3, 'en')).toBeNull();
  });

  it('writes a raj yoga as planets by house', () => {
    const y = {
      no: 22,
      houses: [
        { house: 1, planets: ['Me' as const] },
        { house: 9, planets: ['Ju' as const, 'Sa' as const] },
      ],
      rest: [2, 3],
    };
    expect(lkRajYogaLine(y, 'en')).toBe(
      'Mercury in 1, Jupiter and Saturn in 9, all others in 2, 3',
    );
  });

  it('lists marriage years or a gentle empty line', () => {
    expect(lkMarriageYears([24, 30], 'en')).toBe('Years of life: 24, 30');
    expect(lkMarriageYears([], 'en')).toContain('No year');
  });

  it('sample wealth lines keep the strongest first', () => {
    const w = l.wealth.sources.map(s => s.weight);
    expect([...w].sort((a, b) => b - a)).toEqual(w);
    expect(lkWealthLines(l.wealth, 'en')).toHaveLength(w.length);
  });

  it('sample never predicts a child’s sex', () => {
    expect(JSON.stringify(l.children)).not.toMatch(
      /\b(boy|girl|son will|daughter will)\b/i,
    );
  });
});
