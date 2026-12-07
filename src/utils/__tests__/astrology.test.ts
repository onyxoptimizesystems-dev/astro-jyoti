import kundali from '@/data/astrology/sample-kundali.json';
import transit from '@/data/astrology/sample-transit.json';
import dailyPanchang from '@/data/astrology/sample-panchang.json';
import { formatCalendarDate } from '@/utils/format';
import type {
  DailyPanchang,
  Kundali,
  Transit,
} from '@/services/api/modules/astrology/types';
import {
  avakhadaRows,
  clockLabel,
  formatDegrees,
  ghatakRows,
  ordinal,
  panchangRows,
  placeDescription,
  placeLabel,
  searchKey,
  timeRangeLabel,
  signName,
  transitLine,
} from '../astrology';

describe('astrology utils', () => {
  it('folds accents and case for place search', () => {
    expect(searchKey('  Pathānkot ')).toBe('pathankot');
    expect(searchKey('Delémont')).toBe('delemont');
  });

  it('labels a place with or without a region', () => {
    expect(placeLabel({ name: 'Pathānkot', region: 'Punjab' })).toBe(
      'Pathānkot, Punjab',
    );
    expect(placeLabel({ name: 'Singapore', region: '' })).toBe('Singapore');
  });

  it('mentions the old name a place was found by', () => {
    const mumbai = {
      region: 'Maharashtra',
      latitude: 19.07283,
      longitude: 72.88261,
    };
    expect(placeDescription({ ...mumbai, alsoKnownAs: 'Bombay' })).toBe(
      'also known as Bombay · Maharashtra · 19.07°, 72.88°',
    );
    expect(placeDescription({ ...mumbai, alsoKnownAs: null })).toBe(
      'Maharashtra · 19.07°, 72.88°',
    );
    expect(placeDescription({ ...mumbai, region: '' })).toBe('19.07°, 72.88°');
  });

  it('names signs and formats degrees', () => {
    expect(signName(1)).toBe('Mesha');
    expect(signName(12)).toBe('Meena');
    expect(formatDegrees(23.605289)).toBe('23°36′19″');
  });

  it('turns the birth details into labelled rows', () => {
    const k = kundali as unknown as Kundali;
    const panchang = panchangRows(k.panchang);
    expect(panchang[0]).toEqual({
      label: 'Day',
      value: `${k.panchang.weekday} (${k.panchang.vara})`,
    });
    expect(panchang.find(r => r.label === 'Tithi')?.value).toBe(
      k.panchang.tithi,
    );
    expect(avakhadaRows(k.avakhada)).toHaveLength(16);
    expect(
      avakhadaRows(k.avakhada).every(r => r.value && r.value !== 'undefined'),
    ).toBe(true);
    expect(ghatakRows(k.ghatak).find(r => r.label === 'Prahar')?.value).toBe(
      String(k.ghatak.prahar),
    );
  });

  it('labels the daily panchang times', () => {
    const p = dailyPanchang as DailyPanchang;
    expect(timeRangeLabel(p.rahuKaal)).toMatch(/^\d{2}:\d{2} – \d{2}:\d{2}$/);
    expect(timeRangeLabel(null)).toBe('—');
    expect(clockLabel(p.sunrise)).toBe(p.sunrise);
    expect(clockLabel(null)).toBe('—');
  });

  it('formats a calendar day the same in every time zone', () => {
    expect(formatCalendarDate('2026-12-03')).toBe('3 Dec 2026');
    expect(formatCalendarDate('bad')).toBe('');
  });

  it('shows a missing sunrise as a dash', () => {
    const k = kundali as unknown as Kundali;
    const rows = panchangRows({ ...k.panchang, sunrise: null });
    expect(rows.find(r => r.label === 'Sunrise')?.value).toBe('—');
  });

  it('describes a transiting graha against the natal houses', () => {
    expect(ordinal(1)).toBe('1st');
    expect(ordinal(2)).toBe('2nd');
    expect(ordinal(3)).toBe('3rd');
    expect(ordinal(11)).toBe('11th');
    expect(ordinal(12)).toBe('12th');
    const t = transit as unknown as Transit;
    const p = {
      ...t.planets[0],
      sign: 'Simha',
      degree: '08°32′58″',
      houseFromLagna: 8,
      houseFromMoon: 10,
    };
    expect(transitLine(p)).toBe('Simha 08°32′ · house 8 · 10th from Moon');
  });
});
