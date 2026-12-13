import sample from '@/data/astrology/sample-lal-kitab-correction.json';
import type {
  LkCorrection,
  LkCorrectionCandidate,
} from '@/services/api/modules/astrology';
import {
  lkCandidateLines,
  lkMarkPlace,
  lkMoveLines,
  lkShiftLabel,
  toggleLife,
} from '../lkCorrection';

const c = sample as unknown as LkCorrection;

const cand = (
  shift: number,
  matched: number,
  ju: number,
  ok: boolean,
): LkCorrectionCandidate => ({
  shift,
  matched,
  checked: 2,
  houses: [
    { planet: 'Ju', house: ju },
    { planet: 'Sa', house: 7 },
  ],
  checks: [{ kind: 'life', code: 'good', planet: 'Ju', house: ju, ok }],
});

describe('lkCorrection', () => {
  it('sets, changes and clears a life answer', () => {
    const a = toggleLife({}, 'Ju', 'good');
    expect(a).toEqual({ Ju: 'good' });
    expect(toggleLife(a, 'Ju', 'bad')).toEqual({ Ju: 'bad' });
    expect(toggleLife(a, 'Ju', 'good')).toEqual({});
  });

  it('describes where a mark places planets', () => {
    const fish = c.marks.find(m => m.code === 'fish')!;
    expect(lkMarkPlace(fish, 'en')).toBe('Saturn 12');
    const elephant = c.marks.find(m => m.code === 'elephant')!;
    expect(lkMarkPlace(elephant, 'en')).toBe('Rahu 3–6');
    const padma = c.marks.find(m => m.code === 'padma')!;
    expect(lkMarkPlace(padma, 'en')).toBe('Read by count');
  });

  it('labels lagna shifts', () => {
    expect(lkShiftLabel(0, 'en')).toBe('Birth chart');
    expect(lkShiftLabel(2, 'en')).toBe('Lagna 2 later');
    expect(lkShiftLabel(-1, 'hi')).toBe('लग्न 1 राशि पीछे');
  });

  it('has no result lines before any answer', () => {
    expect(c.candidates).toEqual([]);
    expect(lkCandidateLines(c, 'en')).toEqual([]);
    expect(lkMoveLines(c, 'en')).toEqual([]);
  });

  it('stars the best chart and lists how planets move', () => {
    const scored: LkCorrection = {
      ...c,
      best: 1,
      candidates: [cand(0, 0, 9, false), cand(1, 1, 8, true)],
    };
    expect(lkCandidateLines(scored, 'en')).toEqual([
      'Birth chart: 0 of 2 match',
      'Lagna 1 later: 1 of 2 match ★',
    ]);
    expect(lkMoveLines(scored, 'en')).toEqual([
      'Jupiter: house 9 → 8 ✓',
      'Saturn: house 7 → 7',
    ]);
    expect(lkMoveLines({ ...scored, best: 0 }, 'en')).toEqual([]);
  });
});
