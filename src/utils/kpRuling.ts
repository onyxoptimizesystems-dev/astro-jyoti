/** Pure helpers for the KP Ruling Planets card: role labels, flags, day and time lines. */
import type {
  GrahaCode,
  KpLagnaWindow,
  KpRuler,
  KpRulerRole,
  KpRulingDay,
  KpRulingPlanets,
  KpTimingSignificator,
} from '@/services/api/modules/astrology/types';
import { formatCalendarDate } from '@/utils/format';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';

export const KP_ROLE_LABELS: Record<KpRulerRole, { en: string; hi: string }> = {
  'lagna-star': { en: 'lagna star', hi: 'लग्न नक्षत्र' },
  'lagna-sign': { en: 'lagna sign', hi: 'लग्न राशि' },
  'moon-star': { en: 'Moon star', hi: 'चंद्र नक्षत्र' },
  'moon-sign': { en: 'Moon sign', hi: 'चंद्र राशि' },
  day: { en: 'day', hi: 'वार' },
  'lagna-sub': { en: 'lagna sub', hi: 'लग्न उप' },
};

const VIA: Record<
  NonNullable<KpRuler['node']>['via'],
  { en: string; hi: string }
> = {
  conjunction: { en: 'joined with', hi: 'युति में' },
  sign: { en: 'in the sign of', hi: 'की राशि में' },
  aspect: { en: 'aspected by', hi: 'की दृष्टि में' },
};

const WEEKDAYS_HI: Record<string, string> = {
  Sunday: 'रविवार',
  Monday: 'सोमवार',
  Tuesday: 'मंगलवार',
  Wednesday: 'बुधवार',
  Thursday: 'गुरुवार',
  Friday: 'शुक्रवार',
  Saturday: 'शनिवार',
};

/** "lagna sign, lagna sub" — or, for a node, "stands for Venus (in the sign of Venus)". */
export function rulerRoleLine(r: KpRuler, lang: KundaliLang): string {
  if (r.node) {
    const g = grahaName(r.node.for, lang);
    const via = VIA[r.node.via];
    return bi(
      lang,
      `stands for ${g} (${via.en} ${g}), stronger than it`,
      `${g} का प्रतिनिधि (${g} ${via.hi}), उससे अधिक बलवान`,
    );
  }
  return r.roles
    .map(role => bi(lang, KP_ROLE_LABELS[role].en, KP_ROLE_LABELS[role].hi))
    .join(', ');
}

/** Warnings under a ruler: left out, or retrograde. */
export function rulerFlags(r: KpRuler, lang: KundaliLang): string[] {
  const out: string[] = [];
  if (r.rejected)
    out.push(
      bi(
        lang,
        "Left out: in a retrograde planet's star",
        'छोड़ा गया: वक्री ग्रह के नक्षत्र में',
      ),
    );
  if (r.retrograde)
    out.push(
      bi(
        lang,
        'Retrograde: results after it turns direct',
        'वक्री: मार्गी होने के बाद फल',
      ),
    );
  return out;
}

/** Significators of the matter that are also Ruling Planets, in Ruling Planet order. */
export function fruitfulSignificators(
  significators: KpTimingSignificator[],
  set: GrahaCode[],
): GrahaCode[] {
  const sig = new Set(significators.map(s => s.graha));
  return set.filter(g => sig.has(g));
}

/** "Thursday, 10 Dec 2026, 16:22 · Jaipur, Rajasthan" */
export function rulingAtLine(rp: KpRulingPlanets, lang: KundaliLang): string {
  const [date, time] = rp.at.split('T');
  const day = bi(lang, rp.weekday, WEEKDAYS_HI[rp.weekday] ?? rp.weekday);
  return `${day}, ${formatCalendarDate(date)}, ${time} · ${rp.place.name}`;
}

/** "17 Dec 2026 · from 09:09 — Jupiter day, Moon in Jupiter's star and sign" */
export function rulingDayLine(d: KpRulingDay, lang: KundaliLang): string {
  const g = (x: GrahaCode) => grahaName(x, lang);
  return bi(
    lang,
    `${formatCalendarDate(d.date)} · from ${d.from} — ${g(
      d.dayLord,
    )} day, Moon in ${g(d.moonStar)}'s star and ${g(d.moonSign)}'s sign`,
    `${formatCalendarDate(d.date)} · ${d.from} से — ${g(
      d.dayLord,
    )} का वार, चंद्र ${g(d.moonStar)} के नक्षत्र और ${g(
      d.moonSign,
    )} की राशि में`,
  );
}

/** "16:30–16:34 · Venus / Sun / Venus", with the date when it is not the judgement day. */
export function lagnaWindowLine(
  w: KpLagnaWindow,
  atDate: string,
  lang: KundaliLang,
): string {
  const [d1, t1] = w.start.split('T');
  const t2 = w.end.split('T')[1];
  const when =
    d1 === atDate ? `${t1}–${t2}` : `${formatCalendarDate(d1)}, ${t1}–${t2}`;
  return `${when} · ${[w.sign, w.star, w.sub]
    .map(g => grahaName(g, lang))
    .join(' / ')}`;
}
