/** Pure helpers for the Remedies section of the Kundali Yogas tab (K4). */
import type {
  RemedyItem,
  RemedyPlan,
  RemedyReason,
} from '@/services/api/modules/astrology/types';
import { bi, KundaliLang, sourceLine } from '@/utils/kundaliYogas';

type Tone = 'warning' | 'info' | 'neutral';

/** Badge per reason kind. */
export const REMEDY_KINDS: Record<
  RemedyReason['kind'],
  { en: string; hi: string; tone: Tone }
> = {
  dosha: { en: 'Dosha', hi: 'दोष', tone: 'warning' },
  dasha: { en: 'Dasha lord', hi: 'दशा स्वामी', tone: 'info' },
  weak: { en: 'Weak graha', hi: 'कमज़ोर ग्रह', tone: 'neutral' },
};

/** The distinct reason kinds of an item, in display order. */
export const remedyKinds = (i: RemedyItem): RemedyReason['kind'][] =>
  (['dosha', 'dasha', 'weak'] as const).filter(k =>
    i.reasons.some(r => r.kind === k),
  );

/** "3 grahas need care: Mars, Jupiter, Saturn" or the none-linked line. */
export function remedySummary(p: RemedyPlan, lang: KundaliLang): string {
  if (!p.items.length)
    return bi(
      lang,
      'No dosha or weak graha linked; simple daily practices',
      'कोई दोष या कमज़ोर ग्रह नहीं जुड़ा; सरल दैनिक साधना',
    );
  const names = p.items.map(i => bi(lang, i.name, i.nameHi)).join(', ');
  return bi(
    lang,
    `For ${p.items.length} grahas: ${names}`,
    `${p.items.length} ग्रहों के लिए: ${names}`,
  );
}

/** "Om Hrām … · 7,000 japa" → the count label. */
export const mantraCount = (i: RemedyItem, lang: KundaliLang) =>
  bi(
    lang,
    `${i.mantra.count.toLocaleString('en-IN')} japa`,
    `${i.mantra.count.toLocaleString('en-IN')} जप`,
  );

/** One line per distinct source (mantra, daan, practice, gemstone). */
export function remedySourceLines(p: RemedyPlan, lang: KundaliLang): string[] {
  const labels = {
    mantra: bi(lang, 'Mantra', 'मंत्र'),
    daan: bi(lang, 'Daan', 'दान'),
    practice: bi(lang, 'Practices', 'साधना'),
    gemstone: bi(lang, 'Gemstones', 'रत्न'),
  };
  return (Object.keys(labels) as (keyof typeof labels)[]).map(
    k => `${labels[k]} — ${sourceLine(p.sources[k], lang)}`,
  );
}
