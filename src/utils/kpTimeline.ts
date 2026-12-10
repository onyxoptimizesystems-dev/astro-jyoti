/** Pure helpers for the KP timing panel: matter picker, period and date lines. */
import type {
  KpPromise,
  KpTimeline,
  KpTimingWindow,
} from '@/services/api/modules/astrology/types';
import { formatCalendarDate } from '@/utils/format';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';

type Tone = 'success' | 'info';

export const KP_STRENGTH_BADGES: Record<
  KpTimingWindow['strength'],
  { en: string; hi: string; tone: Tone }
> = {
  strong: { en: 'Strong', hi: 'प्रबल', tone: 'success' },
  partial: { en: 'Partial', hi: 'आंशिक', tone: 'info' },
};

/** Chip options for the matters the promises list, in its order. */
export function kpMatterOptions(promises: KpPromise[], lang: KundaliLang) {
  return promises.map(p => ({
    value: p.matter,
    label: bi(lang, p.title, p.titleHi),
  }));
}

/** "Moon › Jupiter › Venus" */
export function kpPeriodLine(
  p: Pick<KpTimingWindow, 'dasa' | 'bhukti' | 'antara'>,
  lang: KundaliLang,
): string {
  return [p.dasa, p.bhukti, p.antara].map(g => grahaName(g, lang)).join(' › ');
}

/** "19 Dec 2026 – 22 Feb 2027" */
export const kpRangeLine = (w: Pick<KpTimingWindow, 'start' | 'end'>) =>
  `${formatCalendarDate(w.start)} – ${formatCalendarDate(w.end)}`;

/** Extra lines under a window: Sun date and retrograde lords. */
export function kpWindowNotes(w: KpTimingWindow, lang: KundaliLang): string[] {
  const out: string[] = [];
  if (w.sunDate)
    out.push(
      bi(
        lang,
        `Likely from ${formatCalendarDate(w.sunDate)} (Sun's transit)`,
        `${formatCalendarDate(w.sunDate)} से संभावना (सूर्य गोचर)`,
      ),
    );
  if (w.retrograde.length > 0) {
    const names = w.retrograde.map(g => grahaName(g, lang)).join(', ');
    out.push(
      bi(
        lang,
        `${names} retrograde at the start — results after it turns direct`,
        `आरंभ में ${names} वक्री — मार्गी होने के बाद फल`,
      ),
    );
  }
  return out;
}

/** One line about the period running today. */
export function kpNowLine(t: KpTimeline, lang: KundaliLang): string | null {
  if (!t.now) return null;
  const period = kpPeriodLine(t.now, lang);
  const end = formatCalendarDate(t.now.end);
  return t.now.active
    ? bi(
        lang,
        `Running now: ${period} (until ${end}) — supports this matter.`,
        `अभी चल रहा: ${period} (${end} तक) — इस विषय के अनुकूल।`,
      )
    : bi(
        lang,
        `Running now: ${period} (until ${end}) — not linked to this matter.`,
        `अभी चल रहा: ${period} (${end} तक) — इस विषय से जुड़ा नहीं।`,
      );
}
