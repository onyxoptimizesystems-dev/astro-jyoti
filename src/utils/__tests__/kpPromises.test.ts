import promisesJson from '@/data/astrology/sample-kp-promises.json';
import type { KpPromises } from '@/services/api/modules/astrology/types';
import {
  KP_PROMISE_BADGES,
  kpCuspLine,
  kpSourceLine,
} from '@/utils/kpPromises';

const data = promisesJson as unknown as KpPromises;

describe('kpPromises utils', () => {
  it('has a badge for every status in the sample', () => {
    for (const p of data.promises)
      expect(KP_PROMISE_BADGES[p.status]).toBeTruthy();
  });

  it('writes the cusp line in both languages', () => {
    expect(kpCuspLine(7, 'Ra', 'en')).toBe('Cusp 7 · sub lord Rahu');
    expect(kpCuspLine(7, 'Ra', 'hi')).toBe('भाव 7 · उप-स्वामी राहु');
  });

  it('writes the book source with part and pages', () => {
    expect(
      kpSourceLine(
        { book: 'Astro Secrets & KP', part: 1, pages: '179–180' },
        'en',
      ),
    ).toBe('Source: Astro Secrets & KP, Part 1, p. 179–180');
  });

  it('the exported sample is bilingual with six matters', () => {
    expect(data.promises).toHaveLength(6);
    for (const p of data.promises) {
      expect(p.titleHi && p.summaryHi).toBeTruthy();
      for (const r of p.reasons) expect(r.textHi).toBeTruthy();
    }
  });
});
