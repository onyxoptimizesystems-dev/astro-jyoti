/** Pure helpers for KP horary by number: options, number parsing, verdict badges and summary lines. */
import optionsJson from '@/data/astrology/kp-horary-options.json';
import type {
  KpHorary,
  KpHoraryOptions,
  KpHoraryVerdict,
} from '@/services/api/modules/astrology/types';
import { formatDegrees, signNameHi } from '@/utils/astrology';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';

/** Topics and relations from the backend (export script). */
export const HORARY_OPTIONS = optionsJson as KpHoraryOptions;
export const DEFAULT_HORARY_TOPIC = 'job';
export const DEFAULT_HORARY_RELATION = 'self';

/** Topic chips in the chosen language. */
export const topicOptions = (lang: KundaliLang) =>
  HORARY_OPTIONS.topics.map(t => ({
    value: t.matter,
    label: bi(lang, t.title, t.titleHi),
  }));

/** "Whose question" chips in the chosen language. */
export const relationOptions = (lang: KundaliLang) =>
  HORARY_OPTIONS.relations.map(r => ({
    value: r.key,
    label: bi(lang, r.title, r.titleHi),
  }));

/** The topic's one-line rule, for the hint under the chips. */
export function topicNote(matter: string, lang: KundaliLang): string {
  const t = HORARY_OPTIONS.topics.find(x => x.matter === matter);
  return t ? bi(lang, t.note, t.noteHi) : '';
}

/** "108" → 108; anything that is not a whole number from 1 to 249 → null. */
export function parseHoraryNumber(
  text: string,
  count = HORARY_OPTIONS.count,
): number | null {
  const s = text.trim();
  if (!/^\d{1,3}$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= count ? n : null;
}

/** A number from 1 to 249 for someone who cannot think of one. */
export const randomHoraryNumber = (
  rand: () => number = Math.random,
  count = HORARY_OPTIONS.count,
) => Math.min(count, Math.floor(rand() * count) + 1);

type Tone = 'success' | 'warning' | 'danger' | 'neutral';

export const VERDICT_BADGES: Record<
  KpHoraryVerdict,
  { en: string; hi: string; tone: Tone }
> = {
  yes: { en: 'Yes', hi: 'हाँ', tone: 'success' },
  delayed: { en: 'With delay', hi: 'देरी से', tone: 'warning' },
  no: { en: 'Not now', hi: 'अभी नहीं', tone: 'danger' },
  unclear: { en: 'Ask later', hi: 'बाद में पूछें', tone: 'neutral' },
};

/** "Number 108 · lagna Kanya 3°00′00″ · Sun star, Saturn sub" */
export function horaryLagnaLine(h: KpHorary, lang: KundaliLang): string {
  const { lagna } = h;
  const sign = bi(lang, lagna.sign, signNameHi(lagna.sign));
  const deg = formatDegrees(lagna.start % 30);
  const star = grahaName(lagna.lords.star, lang);
  const sub = grahaName(lagna.lords.sub, lang);
  return bi(
    lang,
    `Number ${h.number} · lagna ${sign} ${deg} · ${star} star, ${sub} sub`,
    `संख्या ${h.number} · लग्न ${sign} ${deg} · ${star} नक्षत्र, ${sub} उप`,
  );
}

/** "Asked for: Spouse or partner" — empty for one's own question. */
export function horaryForLine(h: KpHorary, lang: KundaliLang): string {
  if (h.relation.house === 1) return '';
  return bi(
    lang,
    `Asked for: ${h.relation.title}`,
    `किसके लिए: ${h.relation.titleHi}`,
  );
}

/** "Judged 16:52 at Jaipur, Rajasthan · Ruling planets: Sun, Venus, Ketu" */
export function horaryJudgedLine(h: KpHorary, lang: KundaliLang): string {
  const names = h.set.map(g => grahaName(g, lang)).join(', ');
  const time = h.at.slice(11, 16);
  return bi(
    lang,
    `Judged ${time} at ${h.place.name} · Ruling planets: ${names}`,
    `${time} पर ${h.place.name} में देखा गया · शासक ग्रह: ${names}`,
  );
}
