import type { KpRectification } from '@/services/api/modules/astrology/types';
import sample from '@/data/astrology/sample-kp-rectify.json';
import {
  checkItems,
  clockNote,
  dateTimeOf,
  lagnaLine,
  lordsLine,
  offsetLabel,
  verdictLine,
} from '@/utils/kpRectify';

const data = sample as unknown as KpRectification;
const checks = {
  sign: true,
  star: true,
  sub: false,
  subSub: true,
  birthStar: false,
  retrograde: false,
};

describe('kpRectify utils', () => {
  it('lists the five checks in order, without the retrograde flag', () => {
    const items = checkItems(checks, 'en');
    expect(items.map(i => i.label)).toEqual([
      'Sign',
      'Star',
      'Sub',
      'Sub-sub',
      'Birth star',
    ]);
    expect(items.filter(i => i.ok)).toHaveLength(3);
    expect(checkItems(checks, 'hi')[4].label).toBe('जन्म नक्षत्र');
  });
  it('words offsets both ways', () => {
    expect(offsetLabel(3, 'en')).toBe('3 min later');
    expect(offsetLabel(-17, 'en')).toBe('17 min earlier');
    expect(offsetLabel(0, 'en')).toBe('same minute');
    expect(offsetLabel(-2, 'hi')).toBe('2 मिनट पहले');
  });
  it('labels only the war-time clock', () => {
    expect(clockNote('recorded', 'en')).toBeNull();
    expect(clockNote('war-standard', 'en')).toContain('standard IST');
  });
  it('formats times, lords and the lagna degree', () => {
    expect(dateTimeOf('1994-08-17T06:42:35')).toBe('17 Aug 1994, 06:42:35');
    expect(
      lordsLine({ sign: 'Su', star: 'Ke', sub: 'Ju', subSub: 'Mo' }, 'en'),
    ).toBe('Sun / Ketu / Jupiter / Moon');
    expect(lagnaLine('Simha', 146.398333)).toBe('Simha 26°23′54″');
  });
  it('gives a verdict line for the sample', () => {
    expect(verdictLine(data, 'en').length).toBeGreaterThan(10);
    const doubtful = {
      ...data,
      recorded: { ...data.recorded, verdict: 'doubtful' as const },
    };
    expect(verdictLine(doubtful, 'en')).toContain('nearby time');
  });
});
