/** Pure helpers for the user's own chart (Home card), profile edit and the PDF language (K5). */
import type {
  BirthProfile,
  Kundali,
  ReportLang,
} from '@/services/api/modules/astrology/types';
import { lordName, runningDasha, untilLabel } from '@/utils/dashaNow';
import { formatDate } from '@/utils/format';
import { bi, KundaliLang } from '@/utils/kundaliYogas';

export const REPORT_LANG_CHOICES: { value: ReportLang; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
];

/** What Home shows: the self chart, a prompt to choose one, or a prompt to add one. */
export type SelfState =
  | { kind: 'self'; profile: BirthProfile }
  | { kind: 'choose'; profiles: BirthProfile[] }
  | { kind: 'add' };

export function selfState(profiles: BirthProfile[]): SelfState {
  const self = profiles.find(p => p.isSelf);
  if (self) return { kind: 'self', profile: self };
  return profiles.length ? { kind: 'choose', profiles } : { kind: 'add' };
}

/** "Moon › Rahu › Mars" and "until 5 Feb 2027" for the running Vimshottari periods. */
export function dashaLine(
  k: Pick<Kundali, 'dashas' | 'yogini' | 'dashaMeanings'>,
  lang: KundaliLang,
): { chain: string; until: string } | null {
  const { maha, antar, pratyantar } = runningDasha(k);
  if (!maha) return null;
  const levels = [maha, antar, pratyantar].filter(
    (l): l is NonNullable<typeof l> => !!l,
  );
  const last = levels[levels.length - 1];
  return {
    chain: levels.map(l => lordName(k.dashaMeanings, l.lord, lang)).join(' › '),
    until: untilLabel(formatDate(last.end, lang), lang),
  };
}

/** "1994-08-17T06:40:00" → the form's "17/08/1994" and "06:40". */
export function splitBirthDateTime(iso: string): {
  date: string;
  time: string;
} {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
  if (!m) return { date: '', time: '' };
  return { date: `${m[3]}/${m[2]}/${m[1]}`, time: `${m[4]}:${m[5]}` };
}

/** Only the fields that changed, for PATCH (birth date-time compared to the minute). */
export function profileChanges(
  before: BirthProfile,
  after: {
    name: string;
    relation: BirthProfile['relation'];
    gender: BirthProfile['gender'];
    birthDateTime: string;
    placeId?: string;
  },
) {
  const out: Partial<typeof after> = {};
  if (after.name !== before.name) out.name = after.name;
  if (after.relation !== before.relation) out.relation = after.relation;
  if (after.gender !== before.gender) out.gender = after.gender;
  if (after.birthDateTime.slice(0, 16) !== before.birthDateTime.slice(0, 16))
    out.birthDateTime = after.birthDateTime;
  if (after.placeId) out.placeId = after.placeId;
  return out;
}

/** The home card's title in the chosen language. */
export const selfCardTitle = (lang: KundaliLang) =>
  bi(lang, 'Your dasha now', 'आपकी चल रही दशा');
