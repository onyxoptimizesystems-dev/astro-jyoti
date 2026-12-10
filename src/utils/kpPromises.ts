/** Pure helpers for KP promise cards: status badge, graha names and the source line. */
import type {
  GrahaCode,
  KpPromiseStatus,
  KpSource,
} from '@/services/api/modules/astrology/types';
import { bi, KundaliLang } from '@/utils/kundaliYogas';

type Tone = 'success' | 'warning' | 'info';

export const KP_PROMISE_BADGES: Record<
  KpPromiseStatus,
  { en: string; hi: string; tone: Tone }
> = {
  promised: { en: 'Promised', hi: 'योग है', tone: 'success' },
  mixed: { en: 'With obstacles', hi: 'बाधाओं के साथ', tone: 'info' },
  'not-promised': { en: 'Not clear', hi: 'स्पष्ट नहीं', tone: 'warning' },
};

const GRAHA_EN: Record<GrahaCode, string> = {
  Su: 'Sun',
  Mo: 'Moon',
  Ma: 'Mars',
  Me: 'Mercury',
  Ju: 'Jupiter',
  Ve: 'Venus',
  Sa: 'Saturn',
  Ra: 'Rahu',
  Ke: 'Ketu',
};
const GRAHA_HI: Record<GrahaCode, string> = {
  Su: 'सूर्य',
  Mo: 'चन्द्र',
  Ma: 'मंगल',
  Me: 'बुध',
  Ju: 'गुरु',
  Ve: 'शुक्र',
  Sa: 'शनि',
  Ra: 'राहु',
  Ke: 'केतु',
};

export const grahaName = (g: GrahaCode, lang: KundaliLang) =>
  bi(lang, GRAHA_EN[g], GRAHA_HI[g]);

/** "Cusp 7 · sub lord Rahu" in the chosen language. */
export function kpCuspLine(
  cusp: number,
  subLord: GrahaCode,
  lang: KundaliLang,
): string {
  return bi(
    lang,
    `Cusp ${cusp} · sub lord ${grahaName(subLord, lang)}`,
    `भाव ${cusp} · उप-स्वामी ${grahaName(subLord, lang)}`,
  );
}

/** "Source: Astro Secrets & KP, Part 1, p. 179–180". */
export function kpSourceLine(s: KpSource, lang: KundaliLang): string {
  return `${bi(lang, 'Source', 'स्रोत')}: ${s.book}, ${bi(
    lang,
    'Part',
    'भाग',
  )} ${s.part}, ${bi(lang, 'p.', 'पृ.')} ${s.pages}`;
}
