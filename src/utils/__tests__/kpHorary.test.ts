import type { KpHorary } from '@/services/api/modules/astrology/types';
import sample from '@/data/astrology/sample-kp-horary.json';
import { lagnaLine } from '@/utils/kpRectify';
import {
  HORARY_OPTIONS,
  horaryForLine,
  horaryJudgedLine,
  horaryLagnaLine,
  parseHoraryNumber,
  randomHoraryNumber,
  relationOptions,
  topicNote,
  topicOptions,
  VERDICT_BADGES,
} from '@/utils/kpHorary';

const s = sample as unknown as {
  base: Omit<KpHorary, 'topic'>;
  byTopic: Record<string, Partial<KpHorary>>;
};
const job = { ...s.base, ...s.byTopic.job } as KpHorary;

describe('kpHorary utils', () => {
  it('offers the backend topics and relations, 249 numbers, bilingual', () => {
    expect(HORARY_OPTIONS.count).toBe(249);
    expect(topicOptions('en').map(o => o.value)).toContain('job');
    expect(topicOptions('hi').every(o => /[\u0900-\u097F]/.test(o.label))).toBe(
      true,
    );
    expect(relationOptions('en')[0]).toEqual({
      value: 'self',
      label: 'Myself',
    });
    expect(topicNote('job', 'hi')).toMatch(/[\u0900-\u097F]/);
    expect(topicNote('nope', 'en')).toBe('');
  });

  it('accepts only whole numbers from 1 to 249', () => {
    expect(parseHoraryNumber(' 108 ')).toBe(108);
    expect(parseHoraryNumber('1')).toBe(1);
    expect(parseHoraryNumber('249')).toBe(249);
    for (const bad of ['0', '250', '', '12.5', '-3', 'abc', '1e2'])
      expect(parseHoraryNumber(bad)).toBeNull();
  });

  it('picks a random number inside 1–249', () => {
    expect(randomHoraryNumber(() => 0)).toBe(1);
    expect(randomHoraryNumber(() => 0.999999)).toBe(249);
  });

  it('has a badge for every verdict', () => {
    expect(Object.keys(VERDICT_BADGES).sort()).toEqual([
      'delayed',
      'no',
      'unclear',
      'yes',
    ]);
  });

  it('describes the number, the lagna and the judgement', () => {
    expect(horaryLagnaLine(job, 'en')).toBe(
      'Number 108 · lagna Kanya 3°00′00″ · Sun star, Saturn sub',
    );
    expect(horaryLagnaLine(job, 'hi')).toContain('कन्या');
    expect(horaryForLine(job, 'en')).toBe('');
    expect(
      horaryForLine(
        {
          ...job,
          relation: {
            key: 'spouse',
            title: 'Spouse or partner',
            titleHi: 'जीवनसाथी या साथी',
            house: 7,
          },
        },
        'en',
      ),
    ).toBe('Asked for: Spouse or partner');
    expect(horaryJudgedLine(job, 'en')).toMatch(/^Judged \d\d:\d\d at Jaipur/);
  });

  it('shows Hindi sign names in the lagna line', () => {
    expect(lagnaLine('Simha', 128.5, 'hi')).toBe('सिंह 8°30′00″');
    expect(lagnaLine('Simha', 128.5)).toBe('Simha 8°30′00″');
  });
});
