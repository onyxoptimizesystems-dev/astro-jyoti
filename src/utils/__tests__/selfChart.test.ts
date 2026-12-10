import kundaliJson from '@/data/astrology/sample-kundali.json';
import profileJson from '@/data/astrology/sample-profile.json';
import type {
  BirthProfile,
  Kundali,
} from '@/services/api/modules/astrology/types';
import {
  dashaLine,
  profileChanges,
  REPORT_LANG_CHOICES,
  selfState,
  splitBirthDateTime,
} from '@/utils/selfChart';

const k = kundaliJson as unknown as Kundali;
const me = profileJson as BirthProfile;
const other: BirthProfile = { ...me, id: 'bp_2', name: 'Diya', isSelf: false };

describe('selfChart', () => {
  it('picks the self profile, else asks to choose, else to add', () => {
    expect(me.isSelf).toBe(true);
    expect(selfState([other, me])).toEqual({ kind: 'self', profile: me });
    expect(selfState([other]).kind).toBe('choose');
    expect(selfState([])).toEqual({ kind: 'add' });
  });

  it('reads the running dasha chain in English and Hindi', () => {
    const en = dashaLine(k, 'en')!;
    expect(en.chain.split(' › ')).toHaveLength(3);
    expect(en.chain.startsWith('Moon › Rahu')).toBe(true);
    expect(en.until).toMatch(/^until /);
    const hi = dashaLine(k, 'hi')!;
    expect(hi.chain.startsWith('चन्द्र › राहु')).toBe(true);
    expect(hi.until).toMatch(/ तक$/);
  });

  it('prefills the form from a saved date-time', () => {
    expect(splitBirthDateTime('1994-08-17T06:40:00')).toEqual({
      date: '17/08/1994',
      time: '06:40',
    });
    expect(splitBirthDateTime('bad')).toEqual({ date: '', time: '' });
  });

  it('sends only what changed', () => {
    const same = {
      name: me.name,
      relation: me.relation,
      gender: me.gender,
      birthDateTime: '1994-08-17T06:40:00',
    };
    expect(profileChanges(me, same)).toEqual({});
    expect(
      profileChanges(me, {
        ...same,
        birthDateTime: '1994-08-17T18:40:00',
        placeId: '1275339',
      }),
    ).toEqual({ birthDateTime: '1994-08-17T18:40:00', placeId: '1275339' });
    expect(profileChanges(me, { ...same, name: 'Aarav S' })).toEqual({
      name: 'Aarav S',
    });
  });

  it('offers the PDF in English and Hindi', () => {
    expect(REPORT_LANG_CHOICES.map(c => c.value)).toEqual(['en', 'hi']);
  });
});
