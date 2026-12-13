import type { LkMind, LkMindQuality } from '@/services/api/modules/astrology';
import { grahaName } from './kpPromises';
import { bi, KundaliLang } from './kundaliYogas';
import { lkText } from './lalKitab';

/** "★ Sympathy (21): Kindness and compassion for others." */
export function lkMindLine(q: LkMindQuality, lang: KundaliLang): string {
  return `${q.strong ? '★ ' : ''}${lkText(q.quality, lang)} (${q.no}): ${lkText(
    q.text,
    lang,
  )}`;
}

/** "House 3 · Jupiter, Rahu" */
export function lkMindHouseTitle(
  h: LkMind['houses'][number],
  lang: KundaliLang,
): string {
  return `${bi(lang, 'House', 'खाना')} ${h.house} · ${h.planets
    .map(g => grahaName(g, lang))
    .join(', ')}`;
}

/** Lines for one house: the main brain houses first, then their results (27–42). */
export function lkMindHouseLines(
  h: LkMind['houses'][number],
  lang: KundaliLang,
): string[] {
  const main = h.qualities.filter(q => !q.result);
  const results = h.qualities.filter(q => q.result);
  return [
    ...main.map(q => lkMindLine(q, lang)),
    ...results.map(
      q => `${bi(lang, 'Shows as', 'नतीजा')} — ${lkMindLine(q, lang)}`,
    ),
  ];
}
