import { ALL_KP_SECTIONS, kpNeeds, kpSectionOptions } from '../kpSections';
import {
  fourFoldRows,
  NONE_IN_STAR_MARK,
  planetSignificatorRows,
} from '../kundaliSystems';

describe('kpSections', () => {
  it('fetches nothing while no KP section is shown', () => {
    expect(kpNeeds([])).toEqual({
      chart: false,
      promises: false,
      timeline: false,
      ruling: false,
    });
  });

  it('fetches only what a section needs', () => {
    expect(kpNeeds(['significators'])).toEqual({
      chart: true,
      promises: false,
      timeline: false,
      ruling: false,
    });
    expect(kpNeeds(['ruling'])).toEqual({
      chart: false,
      promises: false,
      timeline: true,
      ruling: true,
    });
    expect(Object.values(kpNeeds(ALL_KP_SECTIONS)).every(Boolean)).toBe(true);
  });

  it('labels sections in Hindi', () => {
    expect(kpSectionOptions('hi').map(o => o.label)).toContain('शासक ग्रह');
  });

  it('builds significator and four-step rows', () => {
    expect(
      planetSignificatorRows([
        { graha: 'Su', a: [9], b: [12], c: [7, 2], d: [], noneInStar: true },
      ]),
    ).toEqual([[`Su${NONE_IN_STAR_MARK}`, '9', '12', '2 7', '—']]);
    expect(
      fourFoldRows([
        {
          graha: 'Su',
          chain: [
            { level: 'planet', graha: 'Su', houses: [9, 1] },
            { level: 'star', graha: 'Ke', houses: [2] },
            { level: 'sub', graha: 'Ke', houses: [] },
            { level: 'subSub', graha: 'Mo', houses: [4] },
          ],
        },
      ]),
    ).toEqual([['Su', '1 9', 'Ke 2', 'Ke —', 'Mo 4']]);
  });
});
