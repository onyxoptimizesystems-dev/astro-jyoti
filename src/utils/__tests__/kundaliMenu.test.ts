import {
  activeMenuId,
  birthLine,
  coordLabel,
  KUNDALI_MENU,
  menuLabel,
  placeLine,
} from '../kundaliMenu';
import { TRANSIT_CHOICE } from '../kundaliCharts';

describe('kundaliMenu', () => {
  it('has unique ids and Hindi labels for every item', () => {
    const items = KUNDALI_MENU.flatMap(s => s.items);
    expect(new Set(items.map(i => i.id)).size).toBe(items.length);
    items.forEach(i => expect(i.labelHi.length).toBeGreaterThan(0));
    expect(menuLabel(items[0], 'hi')).toBe(items[0].labelHi);
  });

  it('finds the active item from tab and chart', () => {
    expect(
      activeMenuId({
        system: 'vedic',
        tab: 'chart',
        chartKey: 'lagna',
        kpSection: 'chart',
      }),
    ).toBe('chart');
    expect(
      activeMenuId({
        system: 'vedic',
        tab: 'chart',
        chartKey: 'D9',
        kpSection: 'chart',
      }),
    ).toBe('vargas');
    expect(
      activeMenuId({
        system: 'vedic',
        tab: 'chart',
        chartKey: 'D60',
        kpSection: 'chart',
      }),
    ).toBe('vargas');
    expect(
      activeMenuId({
        system: 'vedic',
        tab: 'chart',
        chartKey: TRANSIT_CHOICE,
        kpSection: 'chart',
      }),
    ).toBe('transit');
    expect(
      activeMenuId({
        system: 'vedic',
        tab: 'chart',
        chartKey: 'chalit',
        kpSection: 'chart',
      }),
    ).toBe('chart');
    expect(
      activeMenuId({
        system: 'lalKitab',
        tab: 'chart',
        chartKey: 'lagna',
        kpSection: 'chart',
        lkSection: 'chart',
      }),
    ).toBe('lalKitab');
    expect(
      activeMenuId({
        system: 'lalKitab',
        tab: 'chart',
        chartKey: 'lagna',
        kpSection: 'chart',
        lkSection: 'facts',
      }),
    ).toBe('lalKitabFacts');
    expect(
      activeMenuId({
        system: 'lalKitab',
        tab: 'chart',
        chartKey: 'lagna',
        kpSection: 'chart',
        lkSection: 'reading',
      }),
    ).toBe('lalKitabReading');
    expect(
      activeMenuId({
        system: 'lalKitab',
        tab: 'chart',
        chartKey: 'lagna',
        kpSection: 'chart',
        lkSection: 'remedies',
      }),
    ).toBe('lalKitabRemedies');
    expect(
      activeMenuId({
        system: 'lalKitab',
        tab: 'chart',
        chartKey: 'lagna',
        kpSection: 'chart',
        lkSection: 'rinPitri',
      }),
    ).toBe('lalKitabRin');
    expect(
      activeMenuId({
        system: 'lalKitab',
        tab: 'chart',
        chartKey: 'lagna',
        kpSection: 'chart',
        lkSection: 'varshphal',
      }),
    ).toBe('lalKitabVarshphal');
    expect(
      activeMenuId({
        system: 'lalKitab',
        tab: 'chart',
        chartKey: 'lagna',
        kpSection: 'chart',
        lkSection: 'lifeAreas',
      }),
    ).toBe('lalKitabLife');
    expect(
      activeMenuId({
        system: 'lalKitab',
        tab: 'chart',
        chartKey: 'lagna',
        kpSection: 'chart',
        lkSection: 'makaan',
      }),
    ).toBe('lalKitabMakaan');
    expect(
      activeMenuId({
        system: 'lalKitab',
        tab: 'chart',
        chartKey: 'lagna',
        kpSection: 'chart',
        lkSection: 'correction',
      }),
    ).toBe('lalKitabCorrection');
    expect(
      activeMenuId({
        system: 'lalKitab',
        tab: 'chart',
        chartKey: 'lagna',
        kpSection: 'chart',
        lkSection: 'mind',
      }),
    ).toBe('lalKitabMind');
    expect(
      activeMenuId({
        system: 'lalKitab',
        tab: 'chart',
        chartKey: 'lagna',
        kpSection: 'chart',
        lkSection: 'houses',
      }),
    ).toBe('lalKitab');
    expect(
      activeMenuId({
        system: 'kp',
        tab: 'chart',
        chartKey: 'lagna',
        kpSection: 'ruling',
      }),
    ).toBe('kpRuling');
    expect(
      activeMenuId({
        system: 'vedic',
        tab: 'dasha',
        chartKey: 'lagna',
        kpSection: 'chart',
      }),
    ).toBe('dasha');
  });

  it('formats birth details', () => {
    expect(coordLabel(32.2833, 75.65)).toBe('32°17′N 75°39′E');
    expect(coordLabel(-33.87, -151.21)).toBe('33°52′S 151°13′W');
    expect(birthLine('1981-12-23T09:40:00')).toBe('23 Dec 1981 · 09:40');
    expect(birthLine('1981-12-23T09:40:00', 'hi')).toBe(
      '23 दिसंबर 1981 · 09:40',
    );
    expect(
      placeLine({
        place: 'Pathankot',
        latitude: 32.2833,
        longitude: 75.65,
        timezone: 'Asia/Kolkata',
      }),
    ).toBe('Pathankot · 32°17′N 75°39′E · Asia/Kolkata');
  });
});
