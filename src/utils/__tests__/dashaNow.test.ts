import kundaliJson from '@/data/astrology/sample-kundali.json';
import type { Kundali } from '@/services/api/modules/astrology/types';
import {
  chainLabel,
  DASHA_TONES,
  houseFromLord,
  lordMeaning,
  lordName,
  relationFor,
  runningDasha,
  yoginiWindow,
} from '@/utils/dashaNow';

const k = kundaliJson as unknown as Kundali;

describe('dashaNow', () => {
  it('finds one running period at each level, nested in its parent', () => {
    const { maha, antar, pratyantar, yogini, yoginiAntar } = runningDasha(k);
    expect(maha && antar && pratyantar && yogini && yoginiAntar).toBeTruthy();
    expect(antar!.start >= maha!.start && antar!.end <= maha!.end).toBe(true);
    expect(
      pratyantar!.start >= antar!.start && pratyantar!.end <= antar!.end,
    ).toBe(true);
    expect(yoginiAntar!.start >= yogini!.start).toBe(true);
  });

  it('ships pratyantars only for the running mahadasha', () => {
    for (const d of k.dashas)
      for (const a of d.antardashas)
        expect(Boolean(a.pratyantars?.length)).toBe(d.current);
  });

  it('has a bilingual reading with a known tone for every dasha lord', () => {
    for (const d of k.dashas) {
      const m = lordMeaning(k.dashaMeanings, d.lord)!;
      expect(m.text).toBeTruthy();
      expect(m.textHi).toBeTruthy();
      expect(DASHA_TONES[m.tone]).toBeDefined();
    }
    expect(lordName(k.dashaMeanings, 'Sa', 'hi')).toBe('शनि');
  });

  it('counts houses between lords and finds the relation group', () => {
    expect(houseFromLord(k.planets, 'Su', 'Su')).toBe(1);
    const { maha, antar } = runningDasha(k);
    const r = relationFor(k.dashaMeanings, k.planets, maha!.lord, antar!.lord)!;
    expect(r.houses).toContain(r.house);
    expect(r.house).toBe(houseFromLord(k.planets, maha!.lord, antar!.lord));
  });

  it('joins a chain in the chosen language', () => {
    const names = [
      { en: 'Moon', hi: 'चन्द्र' },
      { en: 'Rahu', hi: 'राहु' },
    ];
    expect(chainLabel(names, 'en')).toBe('Moon › Rahu');
    expect(chainLabel(names, 'hi')).toBe('चन्द्र › राहु');
  });

  it('keeps the Yogini list short: birth balance, running and the next three', () => {
    const w = yoginiWindow(k.yogini);
    const i = k.yogini.findIndex(y => y.current);
    expect(w[0]).toBe(k.yogini[0]);
    expect(w).toContain(k.yogini[i]);
    expect(w.length).toBe(Math.min(5, k.yogini.length - i + 1));
    expect(yoginiWindow([{ current: false }])).toHaveLength(1);
  });
});
