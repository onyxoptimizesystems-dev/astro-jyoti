/**
 * Hindi for the Sanskrit names the engine returns in Roman letters (signs, nakshatras, grahas,
 * tithis …). The names come from the backend's names-hi export, so the app and the PDF agree.
 * Each kind is looked up on its own: "Magha" is a nakshatra (मघा) and a month (माघ).
 */
import namesHi from '@/data/astrology/names-hi.json';
import { bi, KundaliLang } from './kundaliYogas';

type Names = typeof namesHi;
type NameKind = Exclude<keyof Names, 'syllables' | 'varga'>;

/** "Simha" → "सिंह" in Hindi; unknown names and English come back unchanged. */
export const vedicName = (
  kind: NameKind,
  name: string,
  lang: KundaliLang,
): string => bi(lang, name, (namesHi[kind] as Record<string, string>)[name]);

/** "Shukla Ekadashi" → "शुक्ल एकादशी": a tithi name is translated word by word. */
export const tithiName = (tithi: string, lang: KundaliLang): string =>
  tithi
    .split(' ')
    .map(word => vedicName('tithi', word, lang))
    .join(' ');

/** Short code of a graha: "Su" / "सू" ("As" / "ल" for the lagna). */
export const grahaCode = (code: string, lang: KundaliLang): string =>
  vedicName('grahaAbbr', code, lang);

/** First syllable of a name for a nakshatra pada ("Ye" / "ये"). */
export const nameSyllable = (
  nakshatra: string,
  pada: number,
  english: string,
  lang: KundaliLang,
): string =>
  bi(
    lang,
    english,
    (namesHi.syllables as Record<string, string[]>)[nakshatra]?.[pada - 1],
  );

/** A divisional chart's name and what it is read for. */
export function vargaText(
  v: { code: string; name: string; signifies: string },
  lang: KundaliLang,
): { name: string; signifies: string } {
  const hi = (namesHi.varga as Record<string, Omit<typeof v, 'code'>>)[v.code];
  return {
    name: bi(lang, v.name, hi?.name),
    signifies: bi(lang, v.signifies, hi?.signifies),
  };
}
