import sample from '@/data/astrology/sample-lal-kitab-mind.json';
import type { LkMind } from '@/services/api/modules/astrology';
import { lkMindHouseLines, lkMindHouseTitle, lkMindLine } from '../lkMind';

const m = sample as unknown as LkMind;

describe('lkMind', () => {
  it('titles a house with its planets', () => {
    const h3 = m.houses.find(h => h.house === 3)!;
    expect(lkMindHouseTitle(h3, 'en')).toBe('House 3 · Jupiter, Rahu');
  });

  it('lists main brain houses before their results', () => {
    const lines = lkMindHouseLines(m.houses.find(h => h.house === 3)!, 'en');
    const firstResult = lines.findIndex(l => l.startsWith('Shows as'));
    expect(firstResult).toBeGreaterThan(0);
    expect(lines.slice(firstResult).every(l => l.startsWith('Shows as'))).toBe(
      true,
    );
  });

  it('stars strong qualities only', () => {
    const q = m.houses[0].qualities[0];
    expect(lkMindLine({ ...q, strong: true }, 'en').startsWith('★ ')).toBe(
      true,
    );
    expect(lkMindLine({ ...q, strong: false }, 'en').startsWith('★')).toBe(
      false,
    );
  });
});
