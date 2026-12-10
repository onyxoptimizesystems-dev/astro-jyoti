import kundaliJson from '@/data/astrology/sample-kundali.json';
import type { Kundali } from '@/services/api/modules/astrology/types';
import {
  houseSourceLines,
  houseSubtitle,
  houseTitle,
  occupiedSummary,
} from '@/utils/houseReadings';
import { PREDICTION_TONES } from '@/utils/predictions';

const k = kundaliJson as unknown as Kundali;
const r = k.houseReadings;
const devanagari = /[ऀ-ॿ]/;

describe('houseReadings', () => {
  it('serves 12 houses in order, each with a bilingual lord reading', () => {
    expect(r.houses.map(h => h.house)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ]);
    for (const h of r.houses) {
      expect(h.lordText).toBeTruthy();
      expect(h.lordTextHi).toMatch(devanagari);
      for (const o of h.occupants) expect(o.textHi).toMatch(devanagari);
    }
    expect(r.houses.flatMap(h => h.occupants)).toHaveLength(9);
  });

  it('labels a house in both languages', () => {
    const h10 = r.houses[9];
    expect(houseTitle(h10, 'en')).toBe(`House 10 · ${h10.name}`);
    expect(houseTitle(h10, 'hi')).toBe(`भाव 10 · ${h10.nameHi}`);
    expect(houseSubtitle(h10, 'en')).toBe(
      `${h10.signName} · lord ${h10.lordName} in house ${h10.lordHouse}`,
    );
    expect(houseSubtitle(h10, 'hi')).toMatch(devanagari);
  });

  it('gives two provisional source lines and a summary', () => {
    const lines = houseSourceLines(r, 'en');
    expect(lines).toHaveLength(2);
    for (const l of lines) expect(l).toMatch(/Provisional/);
    expect(occupiedSummary(r, 'en')).toMatch(/of 12 houses/);
  });

  it('area readings carry Hindi and a source', () => {
    expect(k.predictions).toHaveLength(5);
    for (const p of k.predictions) {
      expect(p.titleHi).toMatch(devanagari);
      expect(p.textHi).toMatch(devanagari);
      expect(p.citation.book).toBeTruthy();
      for (const f of p.factors) expect(f.textHi).toMatch(devanagari);
    }
    expect(k.predictionNotesHi).toHaveLength(k.predictionNotes.length);
    for (const t of Object.values(PREDICTION_TONES))
      expect(t.labelHi).toMatch(devanagari);
  });
});
