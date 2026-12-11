import sampleRemedies from '@/data/astrology/sample-lal-kitab-remedies.json';
import type { LkRemedies } from '@/services/api/modules/astrology';
import { isLkRemedySection, lkSteps } from '@/utils/lalKitab';
import {
  addDays,
  dayKey,
  dayNumber,
  doneToday,
  markDone,
  missedDays,
  startRemedy,
  trackerProgress,
  trackerStatus,
} from '@/utils/lkRemedyTracker';

const r = sampleRemedies as unknown as LkRemedies;
const pick = { code: 'cell-Sa-7', days: 43, title: { en: 'Saturn in house 7', hi: 'शनि खाना 7 में' } };
const day = (n: number) => new Date(2026, 0, n);

/** Start on Jan 1 and tick every day up to and including `upTo`. */
function ticked(upTo: number, skip: number[] = []) {
  let t = startRemedy(pick, day(1));
  for (let n = 1; n <= upTo; n++) if (!skip.includes(n)) t = markDone(t, day(n));
  return t;
}

describe('Lal Kitab remedy tracker', () => {
  it('counts local days and day numbers', () => {
    expect(dayKey(day(5))).toBe('2026-01-05');
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    const t = startRemedy(pick, day(1));
    expect(dayNumber(t, day(1))).toBe(1);
    expect(dayNumber(t, day(10))).toBe(10);
  });

  it('marks today once, only inside the remedy days', () => {
    let t = startRemedy(pick, day(1));
    t = markDone(markDone(t, day(1)), day(1));
    expect(t.done).toEqual(['2026-01-01']);
    expect(doneToday(t, day(1))).toBe(true);
    expect(markDone(t, day(60)).done).toHaveLength(1);
  });

  it('keeps running after an early miss, but warns', () => {
    const t = ticked(10, [4]);
    expect(missedDays(t, day(11))).toEqual([4]);
    expect(trackerStatus(t, day(11))).toBe('running');
  });

  it('asks to start again when day 39 or later is missed', () => {
    const t = ticked(40, [39]);
    expect(trackerStatus(t, day(41))).toBe('broken');
  });

  it('is complete after all 43 days', () => {
    const t = ticked(43);
    expect(trackerProgress(t)).toBe(1);
    expect(trackerStatus(t, day(43))).toBe('complete');
  });
});

describe('Lal Kitab remedies sample', () => {
  it('has remedy sections', () => {
    expect(isLkRemedySection('remedies')).toBe(true);
    expect(isLkRemedySection('rinPitri')).toBe(true);
    expect(isLkRemedySection('reading')).toBe(false);
  });

  it('matches the backend shape and rules', () => {
    expect(r.active.length).toBeGreaterThan(0);
    expect(r.active.length).toBeLessThanOrEqual(3);
    expect(r.rules[0].code).toBe('rule-one');
    for (const p of [...r.active, ...r.combos]) {
      expect(lkSteps(p.steps, 'en').length).toBeGreaterThan(0);
      expect(lkSteps(p.steps, 'hi').length).toBeGreaterThan(0);
      expect(p.days).toBe(43);
    }
    expect(r.rinPitri.map(d => d.planet)).toEqual(['Ju', 'Ma', 'Sa']);
  });
});
