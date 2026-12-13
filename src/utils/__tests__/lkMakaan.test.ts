import sample from '@/data/astrology/sample-lal-kitab-makaan.json';
import type { LkMakaan } from '@/services/api/modules/astrology';
import {
  lkAnswerLines,
  lkChecklistGroups,
  lkRoomLine,
  lkSeatLine,
  lkSeatRows,
  parseCount,
  parseRooms,
  toggleCode,
} from '../lkMakaan';

const m = sample as unknown as LkMakaan;

describe('lkMakaan', () => {
  it('reads room sizes, tolerating × and spaces', () => {
    expect(parseRooms('15x7, 12 × 10')).toEqual({
      rooms: [
        { length: 15, width: 7 },
        { length: 12, width: 10 },
      ],
      invalid: false,
    });
    expect(parseRooms('15 by 7').invalid).toBe(true);
    expect(parseRooms('0x7').invalid).toBe(true);
    expect(parseRooms('')).toEqual({ rooms: [], invalid: false });
  });

  it('reads whole counts in range only', () => {
    expect(parseCount('9', 500)).toBe(9);
    expect(parseCount('0', 500)).toBeUndefined();
    expect(parseCount('9.5', 500)).toBeUndefined();
    expect(parseCount('501', 500)).toBeUndefined();
  });

  it('toggles a checklist code', () => {
    expect(toggleCode(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleCode(['a', 'b'], 'a')).toEqual(['b']);
  });

  it('groups the checklist by planet without losing items', () => {
    const groups = lkChecklistGroups(m.checklist);
    expect(groups.flatMap(g => g.items)).toHaveLength(m.checklist.length);
    expect(new Set(groups.map(g => g.planet)).size).toBe(groups.length);
  });

  it('sample has no answer readings and right/left rooms', () => {
    expect(lkAnswerLines(m, 'en')).toEqual([]);
    expect(
      m.rooms.every(r => r.side === (r.house <= 9 ? 'right' : 'left')),
    ).toBe(true);
    expect(lkRoomLine(m.rooms[0], 'en')).toMatch(/^Right side · house 1: /);
  });

  it('seat plan is three rows with Mercury in the centre', () => {
    const rows = lkSeatRows(m.seats);
    expect(rows.map(r => r.length)).toEqual([3, 3, 3]);
    expect(rows[1][1]).toMatchObject({ dir: 'c', ruler: 'Me', houses: [9] });
    expect(rows[0][2]).toMatchObject({ dir: 'ne', ruler: 'Mo' });
  });

  it('a seat line names hostile planets and what suits the part', () => {
    const ne = m.seats.find(s => s.dir === 'ne')!;
    expect(lkSeatLine(ne, 'en')).toMatch(
      /^North-east: keep out things of .*Saturn.*\. Suits: water, worship, milk, peace\.$/,
    );
  });

  it('the south-west allows gold and silver but not other hostile things', () => {
    const sw = m.seats.find(s => s.dir === 'sw')!;
    expect(lkSeatLine(sw, 'en')).toBe(
      'South-west: good for wealth, including gold and silver. Keep out other things of Sun, Moon, Jupiter, Rahu.',
    );
    expect(lkSeatLine({ ...sw, allows: null }, 'en')).toMatch(
      /^South-west: keep out things of .*Jupiter.*Suits: wealth\.$/,
    );
  });

  it('answer lines include a south-door remedy', () => {
    const withDoor: LkMakaan = {
      ...m,
      door: {
        dir: 'south',
        rank: 4,
        text: { en: 'Hard.', hi: 'कठिन।' },
        remedy: { en: 'Give.', hi: 'दें।' },
      },
    };
    expect(lkAnswerLines(withDoor, 'en')).toEqual([
      'Main door South: Hard.',
      'Remedy: Give.',
    ]);
  });
});
