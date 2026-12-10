import type { KpRuler } from '@/services/api/modules/astrology/types';
import sample from '@/data/astrology/sample-kp-ruling.json';
import {
  fruitfulSignificators,
  lagnaWindowLine,
  rulerFlags,
  rulerRoleLine,
  rulingDayLine,
} from '@/utils/kpRuling';

const ruler = (over: Partial<KpRuler>): KpRuler => ({
  graha: 'Ve',
  roles: ['lagna-sign', 'lagna-sub'],
  node: null,
  retrograde: false,
  rejected: false,
  ...over,
});

describe('kpRuling utils', () => {
  it('lists roles, or what a node stands for', () => {
    expect(rulerRoleLine(ruler({}), 'en')).toBe('lagna sign, lagna sub');
    expect(rulerRoleLine(ruler({}), 'hi')).toBe('लग्न राशि, लग्न उप');
    expect(
      rulerRoleLine(
        ruler({ graha: 'Ra', roles: [], node: { for: 'Ve', via: 'sign' } }),
        'en',
      ),
    ).toBe('stands for Venus (in the sign of Venus), stronger than it');
  });
  it('flags rejected and retrograde rulers only', () => {
    expect(rulerFlags(ruler({}), 'en')).toEqual([]);
    expect(
      rulerFlags(ruler({ rejected: true, retrograde: true }), 'en'),
    ).toHaveLength(2);
  });
  it('keeps significators that are Ruling Planets, in Ruling Planet order', () => {
    const sig = [
      { graha: 'Ju' as const, houses: [2], level: 'a' as const },
      { graha: 'Me' as const, houses: [7], level: 'b' as const },
      { graha: 'Ve' as const, houses: [11], level: 'c' as const },
    ];
    expect(fruitfulSignificators(sig, ['Su', 'Ve', 'Ke', 'Ju'])).toEqual([
      'Ve',
      'Ju',
    ]);
  });
  it('writes day and lagna lines', () => {
    const d = {
      date: '2026-12-17',
      dayLord: 'Ju' as const,
      moonStar: 'Ju' as const,
      moonSign: 'Ju' as const,
      from: '09:09',
    };
    expect(rulingDayLine(d, 'en')).toBe(
      "17 Dec 2026 · from 09:09 — Jupiter day, Moon in Jupiter's star and Jupiter's sign",
    );
    const w = {
      start: '2026-12-10T16:30',
      end: '2026-12-10T16:34',
      sign: 'Ve' as const,
      star: 'Su' as const,
      sub: 'Ve' as const,
    };
    expect(lagnaWindowLine(w, '2026-12-10', 'en')).toBe(
      '16:30–16:34 · Venus / Sun / Venus',
    );
    expect(lagnaWindowLine(w, '2026-12-09', 'en')).toBe(
      '10 Dec 2026, 16:30–16:34 · Venus / Sun / Venus',
    );
  });
  it('sample data has usable rulers', () => {
    expect(sample.set.length).toBeGreaterThan(0);
  });
});
