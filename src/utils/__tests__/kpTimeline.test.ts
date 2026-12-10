import type {
  KpTimeline,
  KpTimingWindow,
} from '@/services/api/modules/astrology/types';
import {
  kpNowLine,
  kpPeriodLine,
  kpRangeLine,
  kpWindowNotes,
} from '@/utils/kpTimeline';

const w: KpTimingWindow = {
  dasa: 'Mo',
  bhukti: 'Ju',
  antara: 'Ve',
  start: '2027-08-15',
  end: '2027-11-04',
  covers: [2, 7],
  strength: 'partial',
  sunDate: '2027-08-20',
  retrograde: ['Ju'],
  text: '',
  textHi: '',
};

describe('kpTimeline utils', () => {
  it('names the three lords in order', () => {
    expect(kpPeriodLine(w, 'en')).toBe('Moon › Jupiter › Venus');
    expect(kpPeriodLine(w, 'hi')).toBe('चन्द्र › गुरु › शुक्र');
  });
  it('formats the date range', () => {
    expect(kpRangeLine(w)).toBe('15 Aug 2027 – 4 Nov 2027');
  });
  it('adds Sun and retrograde notes only when present', () => {
    expect(kpWindowNotes(w, 'en')).toHaveLength(2);
    expect(
      kpWindowNotes({ ...w, sunDate: null, retrograde: [] }, 'en'),
    ).toEqual([]);
  });
  it('describes the running period', () => {
    const t = {
      now: {
        dasa: 'Mo',
        bhukti: 'Ra',
        antara: 'Ma',
        active: true,
        end: '2026-12-19',
      },
    } as KpTimeline;
    expect(kpNowLine(t, 'en')).toContain('supports this matter');
    expect(kpNowLine({ ...t, now: null }, 'en')).toBeNull();
  });
});
