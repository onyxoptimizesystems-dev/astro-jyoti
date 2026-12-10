import kundaliJson from '@/data/astrology/sample-kundali.json';
import type { Kundali } from '@/services/api/modules/astrology/types';
import {
  mantraCount,
  remedyKinds,
  remedySourceLines,
  remedySummary,
} from '@/utils/remedies';

const k = kundaliJson as unknown as Kundali;
const p = k.remedies;
const devanagari = /[ऀ-ॿ]/;

describe('remedies', () => {
  it('serves the sample chart remedies in the expected order with reasons', () => {
    expect(p.items.map(i => i.graha)).toEqual(['Ma', 'Ju', 'Sa', 'Ra', 'Me']);
    expect(remedyKinds(p.items[0])).toEqual(['dosha']);
    expect(p.items.find(i => i.graha === 'Me')!.reasons[0].code).toBe('combust');
  });

  it('gives every item a bilingual set with the mantra in Devanagari', () => {
    for (const i of p.items) {
      expect(i.mantra.deva).toMatch(devanagari);
      expect(i.mantra.latin).toMatch(/^Om /);
      for (const t of [i.mantra, i.daan, i.fast, ...i.practices, ...i.reasons]) {
        expect(t.text).toBeTruthy();
        expect(t.textHi).toMatch(devanagari);
      }
      expect(i.gemstone || i.gemstoneNote).toBeTruthy();
    }
  });

  it('never suggests a gemstone for the sample chart', () => {
    expect(p.items.every(i => !i.gemstone)).toBe(true);
    expect(p.items.find(i => i.graha === 'Ju')!.gemstoneNote!.text).toMatch(
      /house 8/,
    );
  });

  it('labels summary, japa count and sources in both languages', () => {
    expect(remedySummary(p, 'en')).toBe(
      'For 5 grahas: Mars, Jupiter, Saturn, Rahu, Mercury',
    );
    expect(remedySummary(p, 'hi')).toMatch(/^5 ग्रहों के लिए/);
    expect(mantraCount(p.items[0], 'en')).toBe('10,000 japa');
    expect(remedySourceLines(p, 'en')).toHaveLength(4);
    expect(remedySourceLines(p, 'hi')[0]).toMatch(/^मंत्र — स्रोत:/);
    expect(p.disclaimer.textHi).toMatch(devanagari);
  });
});
