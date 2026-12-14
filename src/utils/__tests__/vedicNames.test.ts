import namesHi from '@/data/astrology/names-hi.json';
import kundali from '@/data/astrology/sample-kundali.json';
import milan from '@/data/astrology/sample-milan.json';
import transit from '@/data/astrology/sample-transit.json';
import varshphal from '@/data/astrology/sample-varshphal.json';
import type {
  Kundali,
  Milan,
  Transit,
  Varshphal,
} from '@/services/api/modules/astrology/types';
import {
  avakhadaRows,
  ghatakRows,
  panchangRows,
  transitLine,
} from '../astrology';
import { formatDate } from '../format';
import { chartChoices, chartFor, karakaRows } from '../kundaliCharts';
import { sourceLine } from '../kundaliYogas';
import { officerRows, shadbalaParts, varshphalRows } from '../kundaliSystems';
import { doshaStatus, personRows } from '../milan';
import {
  grahaCode,
  nameSyllable,
  tithiName,
  vargaText,
  vedicName,
} from '../vedicNames';

const k = kundali as unknown as Kundali;
const m = milan.milan as unknown as Milan;
const t = transit as unknown as Transit;
const years = varshphal as unknown as Varshphal[];

/** Two or more Roman letters in a row, except the D1 … D60 chart codes. */
const roman = /[A-Za-z]{2,}/;
const allHindi = (texts: string[]) => texts.filter(x => !x || roman.test(x));

describe('Hindi names', () => {
  it('translates by kind and leaves English alone', () => {
    expect(vedicName('sign', 'Simha', 'hi')).toBe('सिंह');
    expect(vedicName('sign', 'Simha', 'en')).toBe('Simha');
    expect(vedicName('nakshatra', 'Magha', 'hi')).toBe('मघा');
    expect(vedicName('month', 'Magha', 'hi')).toBe('माघ');
    expect(vedicName('sign', 'Unknown', 'hi')).toBe('Unknown');
    expect(tithiName('Shukla Ekadashi', 'hi')).toBe('शुक्ल एकादशी');
    expect(grahaCode('Su', 'hi')).toBe('सू');
    expect(formatDate('1994-08-17T06:40:00', 'hi')).toBe('17 अगस्त 1994');
  });

  it('tells apart syllables that share a Roman spelling', () => {
    expect(nameSyllable('Purva Phalguni', 2, 'Ta', 'hi')).toBe('टा');
    expect(nameSyllable('Swati', 4, 'Ta', 'hi')).toBe('ता');
  });

  it('covers every nakshatra and varga', () => {
    expect(Object.keys(namesHi.nakshatra)).toHaveLength(27);
    expect(Object.keys(namesHi.syllables)).toEqual(
      Object.keys(namesHi.nakshatra),
    );
    for (const v of k.vargas) {
      const text = vargaText(v, 'hi');
      expect(allHindi([text.name, text.signifies])).toEqual([]);
    }
  });
});

describe('Hindi screens leave no English behind', () => {
  it('birth details and karakas', () => {
    const rows = [
      ...panchangRows(k.panchang, 'hi'),
      ...avakhadaRows(k.avakhada, 'hi'),
      ...ghatakRows(k.ghatak, 'hi'),
      ...karakaRows(k.jaimini, 'hi'),
    ];
    expect(allHindi(rows.flatMap(r => [r.label, r.value]))).toEqual([]);
  });

  it('every graha row: name, sign, nakshatra, lords and dignity', () => {
    for (const p of [...k.planets, ...years.flatMap(v => v.planets)])
      expect(
        allHindi([
          grahaCode(p.code, 'hi'),
          vedicName('graha', p.name, 'hi'),
          vedicName('sign', p.sign, 'hi'),
          vedicName('nakshatra', p.nakshatra, 'hi'),
          vedicName('graha', p.nakshatraLord, 'hi'),
          vedicName('dignity', p.dignity, 'hi'),
        ]),
      ).toEqual([]);
  });

  it('every source line in the kundali', () => {
    const lines: string[] = [];
    const walk = (o: unknown): void => {
      if (!o || typeof o !== 'object') return;
      if ('book' in o)
        lines.push(sourceLine(o as Parameters<typeof sourceLine>[0], 'hi'));
      Object.values(o).forEach(walk);
    };
    walk(k);
    expect(lines.length).toBeGreaterThan(0);
    expect(allHindi(lines)).toEqual([]);
  });

  it('chart picker, captions and gochar', () => {
    for (const c of chartChoices(k, 'hi')) {
      const pick = chartFor(k, c.value, 'hi');
      expect(allHindi([c.label])).toEqual([]);
      if (pick)
        expect(allHindi([pick.caption, pick.firstHouseLabel])).toEqual([]);
    }
    expect(allHindi(t.planets.map(p => transitLine(p, 'hi')))).toEqual([]);
  });

  it('Shad Bala and Varshphal', () => {
    expect(
      allHindi([
        ...k.shadbala.rows.map(r => shadbalaParts(r, 'hi')),
        ...k.shadbala.notesHi,
      ]),
    ).toEqual([]);
    for (const v of years) {
      const rows = [...officerRows(v, 'hi'), ...varshphalRows(v, 'hi')];
      expect(allHindi(rows.flatMap(r => [r.label, r.value]))).toEqual([]);
      expect(v.notesHi).toHaveLength(v.notes.length);
    }
  });

  it('Kundli Milan', () => {
    const texts = [
      m.verdict.labelHi,
      m.verdict.textHi,
      ...m.notesHi,
      ...personRows(m, 'hi').flat(),
      ...m.kootas.flatMap(x => [
        x.nameHi,
        x.meaningHi,
        x.boyHi,
        x.girlHi,
        x.noteHi,
      ]),
      ...m.doshas.flatMap(d => [d.nameHi, doshaStatus(d, 'hi').label]),
    ];
    expect(allHindi(texts)).toEqual([]);
  });
});
