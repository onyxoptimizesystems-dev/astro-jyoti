/** Pure helpers for the KP birth-time check: check labels, times, offsets and verdict lines. */
import type {
  KpLords,
  KpRectification,
  KpRectifyChecks,
  KpRectifyClock,
} from '@/services/api/modules/astrology/types';
import { formatDegrees, signNameHi } from '@/utils/astrology';
import { formatCalendarDate } from '@/utils/format';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';

/** Search widths the screen offers, in minutes either side of the saved time. */
export const RECTIFY_WINDOWS = [15, 30, 60] as const;
export type RectifyWindow = (typeof RECTIFY_WINDOWS)[number];
export const DEFAULT_RECTIFY_WINDOW: RectifyWindow = 30;

type CheckKey = Exclude<keyof KpRectifyChecks, 'retrograde'>;

const CHECK_LABELS: Record<CheckKey, { en: string; hi: string }> = {
  sign: { en: 'Sign', hi: 'राशि' },
  star: { en: 'Star', hi: 'नक्षत्र' },
  sub: { en: 'Sub', hi: 'उप' },
  subSub: { en: 'Sub-sub', hi: 'उप-उप' },
  birthStar: { en: 'Birth star', hi: 'जन्म नक्षत्र' },
};

/** Each check as a label and whether it passed, in reading order. */
export function checkItems(
  c: KpRectifyChecks,
  lang: KundaliLang,
): { key: CheckKey; label: string; ok: boolean }[] {
  return (Object.keys(CHECK_LABELS) as CheckKey[]).map(key => ({
    key,
    label: bi(lang, CHECK_LABELS[key].en, CHECK_LABELS[key].hi),
    ok: c[key],
  }));
}

/** "1994-08-17T06:42:35" → "06:42:35" */
export const clockOf = (t: string) => t.slice(11, 19);

/** "1994-08-17T06:42:35" → "17 Aug 1994, 06:42:35" */
export const dateTimeOf = (t: string) =>
  `${formatCalendarDate(t.slice(0, 10))}, ${clockOf(t)}`;

/** +3 → "3 min later"; −17 → "17 min earlier"; 0 → "same minute". */
export function offsetLabel(minutes: number, lang: KundaliLang): string {
  if (minutes === 0) return bi(lang, 'same minute', 'वही मिनट');
  const n = Math.abs(minutes);
  return minutes > 0
    ? bi(lang, `${n} min later`, `${n} मिनट बाद`)
    : bi(lang, `${n} min earlier`, `${n} मिनट पहले`);
}

/** Only war-time readings get a label; the saved clock is the default. */
export function clockNote(
  clock: KpRectifyClock,
  lang: KundaliLang,
): string | null {
  return clock === 'war-standard'
    ? bi(
        lang,
        'If the time was written in standard IST',
        'यदि समय मानक IST में लिखा गया हो',
      )
    : null;
}

/** "Sun / Ketu / Jupiter / Moon" (sign, star, sub, sub-sub). */
export const lordsLine = (l: KpLords, lang: KundaliLang) =>
  [l.sign, l.star, l.sub, l.subSub].map(g => grahaName(g, lang)).join(' / ');

/** "Simha 26°23′54″" (Hindi: "सिंह 26°23′54″") */
export const lagnaLine = (
  sign: string,
  longitude: number,
  lang: KundaliLang = 'en',
) => `${bi(lang, sign, signNameHi(sign))} ${formatDegrees(longitude % 30)}`;

/** One line on the saved time: fits, or a nearby time fits better. */
export function verdictLine(r: KpRectification, lang: KundaliLang): string {
  const inside = r.candidates.find(c => c.includesRecorded);
  if (r.recorded.verdict === 'doubtful')
    return bi(
      lang,
      'A nearby time fits the Ruling Planets better than the saved one. Compare it with past events before changing anything.',
      'सहेजे गए समय से पास का कोई समय शासक ग्रहों से अधिक मेल खाता है। कुछ बदलने से पहले उसे पिछली घटनाओं से मिलाएँ।',
    );
  if (inside && inside.offsetMinutes !== 0)
    return bi(
      lang,
      `The saved time fits. The closest moment is ${offsetLabel(
        inside.offsetMinutes,
        lang,
      )}.`,
      `सहेजा गया समय मेल खाता है। सबसे सटीक क्षण ${offsetLabel(
        inside.offsetMinutes,
        lang,
      )} है।`,
    );
  return bi(
    lang,
    'The saved time fits the Ruling Planets.',
    'सहेजा गया समय शासक ग्रहों से मेल खाता है।',
  );
}

/** "Ruling planets: Moon, Venus, Ketu · Thursday, 16:22 at Jaipur" */
export function judgementLine(r: KpRectification, lang: KundaliLang): string {
  const names = r.judgement.set.map(g => grahaName(g, lang)).join(', ');
  return bi(
    lang,
    `Ruling planets now: ${names} · ${r.judgement.at.slice(11, 16)} at ${
      r.judgement.place.name
    }`,
    `अभी के शासक ग्रह: ${names} · ${r.judgement.at.slice(11, 16)}, ${
      r.judgement.place.name
    }`,
  );
}
