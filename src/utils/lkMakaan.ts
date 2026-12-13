import type {
  GrahaCode,
  LkDoorDir,
  LkMakaan,
  LkMakaanMeasure,
  LkMakaanSeat,
  LkPlotShapeKind,
} from '@/services/api/modules/astrology';
import { grahaName } from './kpPromises';
import { bi, KundaliLang } from './kundaliYogas';

export const LK_DOOR_OPTIONS: { value: LkDoorDir; en: string; hi: string }[] = [
  { value: 'east', en: 'East', hi: 'पूर्व' },
  { value: 'west', en: 'West', hi: 'पश्चिम' },
  { value: 'north', en: 'North', hi: 'उत्तर' },
  { value: 'south', en: 'South', hi: 'दक्षिण' },
];

export const LK_SHAPE_OPTIONS: {
  value: LkPlotShapeKind;
  en: string;
  hi: string;
}[] = [
  { value: 'regular', en: 'Regular', hi: 'सामान्य' },
  { value: 'bulge', en: 'Bulges in the middle', hi: 'बीच से उठा' },
  { value: 'armless', en: 'A side cut off', hi: 'एक भुजा कटी' },
];

/** Corner counts the book reads (AS p421–422). */
export const LK_CORNER_OPTIONS = [3, 4, 5, 8, 13, 18] as const;

export const lkOptions = <T extends string>(
  opts: { value: T; en: string; hi: string }[],
  lang: KundaliLang,
) => opts.map(o => ({ value: o.value, label: bi(lang, o.en, o.hi) }));

export const toggleCode = (codes: string[], code: string) =>
  codes.includes(code) ? codes.filter(c => c !== code) : [...codes, code];

/** A whole number 1–max from typed text, else undefined. */
export function parseCount(text: string, max: number): number | undefined {
  const t = text.trim();
  if (!/^\d+$/.test(t)) return undefined;
  const n = Number(t);
  return n >= 1 && n <= max ? n : undefined;
}

/**
 * "15x7, 12 × 10" → rooms (whole hand-lengths 1–999, at most 12).
 * `invalid` is true when any typed part could not be read.
 */
export function parseRooms(text: string) {
  const parts = text
    .split(/[,;\n]/)
    .map(p => p.trim())
    .filter(Boolean);
  const rooms: { length: number; width: number }[] = [];
  let invalid = parts.length > 12;
  for (const p of parts.slice(0, 12)) {
    const m = /^([1-9]\d{0,2})\s*[x×*]\s*([1-9]\d{0,2})$/i.exec(p);
    if (m) rooms.push({ length: Number(m[1]), width: Number(m[2]) });
    else invalid = true;
  }
  return { rooms, invalid };
}

/** "Right side · house 3: Jupiter, Rahu" */
export const lkRoomLine = (r: LkMakaan['rooms'][number], lang: KundaliLang) =>
  `${bi(
    lang,
    r.side === 'right' ? 'Right side' : 'Left side',
    r.side === 'right' ? 'दाईं ओर' : 'बाईं ओर',
  )} · ${bi(lang, 'house', 'खाना')} ${r.house}: ${r.planets
    .map(p => grahaName(p.code, lang))
    .join(', ')}`;

/** The nine seats as three rows of three, north at the top. */
export const lkSeatRows = (seats: LkMakaanSeat[]) =>
  [0, 3, 6].map(i => seats.slice(i, i + 3));

/**
 * "North-east: keep out things of Saturn, Ketu. Suits: water, worship, milk, peace."
 * or, where the book allows some back, "South-west: good for wealth, including gold and silver. …"
 */
export const lkSeatLine = (s: LkMakaanSeat, lang: KundaliLang) => {
  const hostile = s.hostile.map(g => grahaName(g, lang)).join(', ');
  const suitsEn = s.suits?.en.toLowerCase();
  if (s.suits && s.allows)
    return bi(
      lang,
      `${s.place.en}: good for ${suitsEn}, including ${s.allows.en}. Keep out other things of ${hostile}.`,
      `${s.place.hi}: ${s.suits.hi} के लिए अच्छा, ${s.allows.hi} भी। ${hostile} की बाकी चीज़ें न रखें।`,
    );
  const line = bi(
    lang,
    `${s.place.en}: keep out things of ${hostile}.`,
    `${s.place.hi}: ${hostile} की चीज़ें न रखें।`,
  );
  return s.suits
    ? `${line} ${bi(lang, `Suits: ${suitsEn}.`, `अच्छा: ${s.suits.hi}।`)}`
    : line;
};

/** "Room 15 × 7 → remainder 1 (good): …" */
export const lkMeasureLine = (m: LkMakaanMeasure, lang: KundaliLang) =>
  `${m.length} × ${m.width} → ${bi(lang, 'remainder', 'शेष')} ${m.remainder} (${
    m.good ? bi(lang, 'good', 'नेक') : bi(lang, 'not good', 'मंदा')
  }): ${bi(lang, m.effect.en, m.effect.hi)}`;

/** Checklist grouped by planet, in book order. */
export function lkChecklistGroups(checklist: LkMakaan['checklist']) {
  const groups: { planet: GrahaCode; items: LkMakaan['checklist'] }[] = [];
  for (const c of checklist) {
    const g = groups.find(x => x.planet === c.planet);
    if (g) g.items.push(c);
    else groups.push({ planet: c.planet, items: [c] });
  }
  return groups;
}

/** Readings for the answers given (door, plot, rooms, beams), one line each. */
export function lkAnswerLines(m: LkMakaan, lang: KundaliLang): string[] {
  const t = (x: { en: string; hi: string }) => bi(lang, x.en, x.hi);
  const lines: string[] = [];
  if (m.door) {
    const dir = LK_DOOR_OPTIONS.find(d => d.value === m.door!.dir)!;
    lines.push(
      `${bi(lang, 'Main door', 'मुख्य दरवाज़ा')} ${bi(
        lang,
        dir.en,
        dir.hi,
      )}: ${t(m.door.text)}`,
    );
    if (m.door.remedy)
      lines.push(`${bi(lang, 'Remedy', 'उपाय')}: ${t(m.door.remedy)}`);
  }
  if (m.plot)
    m.plot.lines.forEach(l =>
      lines.push(`${bi(lang, 'Plot', 'प्लॉट')}: ${t(l)}`),
    );
  m.measures.forEach(x => lines.push(lkMeasureLine(x, lang)));
  if (m.beams) {
    lines.push(
      `${bi(lang, 'Beams', 'कड़ियाँ')} ${m.beams.count}: ${t(m.beams.text)}`,
    );
    lines.push(t(m.beams.direction));
  }
  return lines;
}
