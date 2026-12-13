import type {
  LkCombo,
  LkLife,
  LkPairReading,
  LkRajYoga,
} from '@/services/api/modules/astrology';
import { grahaName } from './kpPromises';
import { bi, KundaliLang } from './kundaliYogas';

/** "House 1 · Sun and Mercury" */
export const lkComboTitle = (c: LkCombo, lang: KundaliLang) =>
  `${bi(lang, `House ${c.house}`, `खाना ${c.house}`)} · ${c.planets
    .map(g => grahaName(g, lang))
    .join(bi(lang, ' and ', ' और '))}`;

/** "Sun + Mercury · friends · good state" */
export function lkPairSubtitle(p: LkPairReading, lang: KundaliLang) {
  const names = p.planets.map(g => grahaName(g, lang)).join(' + ');
  const rel = {
    friend: bi(lang, 'friends', 'मित्र'),
    enemy: bi(lang, 'enemies', 'शत्रु'),
    equal: bi(lang, 'neutral', 'सम'),
  }[p.friendship];
  const state =
    p.state === 'good'
      ? bi(lang, 'good state', 'नेक हालत')
      : bi(lang, 'troubled state', 'मंदी हालत');
  return `${names} · ${rel} · ${state}`;
}

/** "In house 3: …", or "In house 3, when troubled: …" if the book gives only the other side. */
export function lkHouseLine(
  p: LkPairReading,
  house: number,
  lang: KundaliLang,
) {
  if (!p.houseLine) return null;
  const { side, text } = p.houseLine;
  const when =
    side === p.state
      ? ''
      : side === 'good'
      ? bi(lang, ', when well placed', ', नेक हालत में')
      : bi(lang, ', when troubled', ', मंदी हालत में');
  return `${bi(lang, `In house ${house}`, `खाना ${house}`)}${when}: ${bi(
    lang,
    text.en,
    text.hi,
  )}`;
}

/** "Sun in 1, Jupiter in 4, Saturn in 7, Mars in 10" */
export function lkRajYogaLine(y: LkRajYoga, lang: KundaliLang) {
  const parts = y.houses.map(
    h =>
      `${h.planets
        .map(g => grahaName(g, lang))
        .join(bi(lang, ' and ', ' और '))} ${bi(
        lang,
        `in ${h.house}`,
        `खाना ${h.house} में`,
      )}`,
  );
  if (y.rest)
    parts.push(
      bi(
        lang,
        `all others in ${y.rest.join(', ')}`,
        `बाक़ी सब खाना ${y.rest.join(', ')} में`,
      ),
    );
  return parts.join(', ');
}

/** Favourable marriage years as a readable list, or a gentle empty line. */
export function lkMarriageYears(years: number[], lang: KundaliLang) {
  if (!years.length)
    return bi(
      lang,
      'No year between 18 and 45 is marked; follow the remedies for Venus.',
      '18 से 45 के बीच कोई साल नहीं दिखता; शुक्र के उपाय करें।',
    );
  return bi(
    lang,
    `Years of life: ${years.join(', ')}`,
    `उम्र के साल: ${years.join(', ')}`,
  );
}

/** "Jupiter in house 3 — brothers and sisters" */
export const lkWealthLines = (w: LkLife['wealth'], lang: KundaliLang) =>
  w.sources.map(
    s =>
      `${grahaName(s.planet, lang)} ${bi(
        lang,
        `in house ${s.house}`,
        `खाना ${s.house} में`,
      )} — ${bi(lang, s.source.en, s.source.hi)} (${s.weight})`,
  );
