import sample from '@/data/astrology/sample-lal-kitab.json';
import samplePredictions from '@/data/astrology/sample-lal-kitab-predictions.json';
import type { LkChart, LkPredictions } from '@/services/api/modules/astrology';
import {
  aspectRows,
  isLkReadingSection,
  khanaTitle,
  lkText,
  birthChartPlacements,
  lkChartView,
  lkSectionOptions,
  noteText,
  planetBadges,
  relationRows,
  summaryRows,
  toneBadge,
  weekdayName,
} from '../lalKitab';

const lk = sample as unknown as LkChart;

describe('lalKitab', () => {
  it('draws house 1 as Aries with planets by house only', () => {
    const view = lkChartView(birthChartPlacements(lk));
    expect(view.houseSigns).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(view.placements).toHaveLength(9);
    view.placements.forEach(p => expect(p.sign).toBe(p.house));
  });

  it('puts the Moon in house 1 of the Moon chart', () => {
    const moon = lkChartView(lk.moonChart).placements.find(p => p.code === 'Mo');
    expect(moon?.house).toBe(1);
  });

  it('labels sections and notes in both languages', () => {
    expect(lkSectionOptions('hi').map(o => o.label)).toContain('दृष्टि');
    expect(noteText({ code: 'x', en: 'A', hi: 'अ', source: 'AS p1' }, 'hi')).toBe('अ (AS p1)');
    expect(noteText({ code: 'x', en: 'A', hi: 'अ', source: '' }, 'en')).toBe('A');
  });

  it('marks a planet fixed or remediable, never both', () => {
    lk.planets.forEach(p => {
      const b = planetBadges(p, 'en');
      const fixed = b.includes('Fixed result (grahphal)');
      const remediable = b.includes('Remediable (rashiphal)');
      expect(fixed).not.toBe(remediable);
    });
    expect(toneBadge('bad')).toBe('danger');
  });

  it('builds aspect, relation and summary rows', () => {
    expect(aspectRows(lk, 'en').every(r => r.length === 4)).toBe(true);
    expect(relationRows(lk, 'en')).toHaveLength(lk.relations.length);
    // DataTable keys rows by the first cell, so it must be unique.
    expect(new Set(relationRows(lk, 'en').map(r => r[0])).size).toBe(lk.relations.length);
    expect(new Set(aspectRows(lk, 'en').map(r => r[0])).size).toBe(lk.aspects.length);
    const rows = summaryRows(lk, 'hi');
    expect(rows[0].label).toBe('किस्मत का ग्रह');
    expect(rows).toHaveLength(6);
    expect(weekdayName(1, 'en')).toBe('Monday');
  });

  it('routes the reading sections to the predictions query', () => {
    expect(isLkReadingSection('reading')).toBe(true);
    expect(isLkReadingSection('planetReadings')).toBe(true);
    expect(isLkReadingSection('houseReadings')).toBe(true);
    expect(isLkReadingSection('planets')).toBe(false);
    expect(isLkReadingSection('chart')).toBe(false);
  });

  it('reads the sample predictions in both languages', () => {
    const pr = samplePredictions as unknown as LkPredictions;
    expect(pr.grahPhal).toHaveLength(9);
    expect(pr.khanaPhal).toHaveLength(12);
    const sun = pr.grahPhal.find(p => p.code === 'Su')!;
    expect(lkText(sun.title, 'en')).toBe('King of a golden age');
    expect(lkText(sun.title, 'hi')).toBe('सतयुग का राजा');
    expect(khanaTitle(4, [], 'en')).toBe('House 4 · empty');
    expect(khanaTitle(1, ['Su', 'Me'], 'hi')).toContain('सूर्य');
  });
});
