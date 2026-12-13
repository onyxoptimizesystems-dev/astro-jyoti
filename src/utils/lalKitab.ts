import type {
  ChartView,
  GrahaCode,
  LkChart,
  LkNote,
  LkPlanet,
  LkRelationKind,
  LkText,
  LkTone,
} from '@/services/api/modules/astrology';
import { grahaName } from './kpPromises';
import { bi, KundaliLang } from './kundaliYogas';

/** Parts of the Lal Kitab tab in Janam Kundali. */
export type LkSection =
  | 'chart'
  | 'reading'
  | 'planetReadings'
  | 'houseReadings'
  | 'remedies'
  | 'rinPitri'
  | 'varshphal'
  | 'combinations'
  | 'lifeAreas'
  | 'makaan'
  | 'correction'
  | 'mind'
  | 'planets'
  | 'houses'
  | 'drishti'
  | 'facts';

export const LK_SECTIONS: { value: LkSection; label: string; labelHi: string }[] = [
  { value: 'chart', label: 'Chart', labelHi: 'कुंडली' },
  { value: 'reading', label: 'Reading', labelHi: 'फलादेश' },
  { value: 'planetReadings', label: 'Planet readings', labelHi: 'ग्रह फल' },
  { value: 'houseReadings', label: 'House readings', labelHi: 'खाना फल' },
  { value: 'remedies', label: 'Remedies', labelHi: 'उपाय' },
  { value: 'rinPitri', label: 'Family debts', labelHi: 'पितृ ऋण' },
  { value: 'varshphal', label: 'Varshphal', labelHi: 'वर्षफल' },
  { value: 'combinations', label: 'Planets together', labelHi: 'ग्रहों का योग' },
  { value: 'lifeAreas', label: 'Life areas', labelHi: 'जीवन के क्षेत्र' },
  { value: 'makaan', label: 'House', labelHi: 'मकान' },
  { value: 'correction', label: 'Chart check', labelHi: 'कुंडली जाँच' },
  { value: 'mind', label: 'Mind profile', labelHi: 'दिमाग़ी खाने' },
  { value: 'planets', label: 'Planets', labelHi: 'ग्रह' },
  { value: 'houses', label: 'Houses', labelHi: 'खाने' },
  { value: 'drishti', label: 'Aspects', labelHi: 'दृष्टि' },
  { value: 'facts', label: 'Chart facts', labelHi: 'टेवा की बातें' },
];

export const lkSectionOptions = (lang: KundaliLang) =>
  LK_SECTIONS.map(s => ({ value: s.value, label: bi(lang, s.label, s.labelHi) }));

/**
 * A Lal Kitab chart for KundaliChart: house 1 is always Aries (sign 1), so each house shows
 * its fixed sign number and planets sit by house only.
 */
export function lkChartView(
  placed: { planet: GrahaCode; house: number }[],
): Pick<ChartView, 'houseSigns' | 'placements'> {
  return {
    houseSigns: Array.from({ length: 12 }, (_, i) => i + 1),
    placements: placed.map(p => ({
      code: p.planet,
      sign: p.house,
      house: p.house,
      retrograde: false,
    })),
  };
}

export const birthChartPlacements = (lk: LkChart) =>
  lk.planets.map(p => ({ planet: p.code, house: p.house }));

export const noteText = (n: LkNote, lang: KundaliLang) =>
  n.source ? `${bi(lang, n.en, n.hi)} (${n.source})` : bi(lang, n.en, n.hi);

const TONE: Record<LkTone, { en: string; hi: string; badge: 'success' | 'danger' | 'warning' }> = {
  good: { en: 'Good', hi: 'शुभ', badge: 'success' },
  bad: { en: 'Weak', hi: 'मंदा', badge: 'danger' },
  mixed: { en: 'Mixed', hi: 'मिला-जुला', badge: 'warning' },
};

export const toneLabel = (t: LkTone, lang: KundaliLang) => bi(lang, TONE[t].en, TONE[t].hi);
export const toneBadge = (t: LkTone) => TONE[t].badge;

/** Short state labels for a planet card, most important first. */
export function planetBadges(p: LkPlanet, lang: KundaliLang): string[] {
  const out: [boolean, string, string][] = [
    [p.pakka, 'Pakka ghar', 'पक्का घर'],
    [p.uchch, 'Exalted', 'उच्च'],
    [p.neech, 'Debilitated', 'नीच'],
    [p.exaltedBy.length > 0, 'Acts exalted', 'उच्च जैसा'],
    [p.grahphal, 'Fixed result (grahphal)', 'ग्रहफल (पक्का फल)'],
    [!p.grahphal, 'Remediable (rashiphal)', 'राशिफल (उपाय से बदले)'],
    [p.kayam, 'Steady (kayam)', 'कायम'],
    [p.sleeping, 'Sleeping', 'सोया'],
  ];
  return out.filter(([on]) => on).map(([, en, hi]) => bi(lang, en, hi));
}

export const housesLabel = (n: number, lang: KundaliLang) =>
  bi(lang, `House ${n}`, `खाना ${n}`);

export const planetList = (gs: GrahaCode[], lang: KundaliLang) =>
  gs.length ? gs.map(g => grahaName(g, lang)).join(', ') : '—';

/** "Sleeping planet: wakes with …" line. */
export const wakeLine = (p: LkPlanet, lang: KundaliLang) =>
  bi(lang, `Sleeping — wakes with ${p.wakeEn}`, `सोया — जागेगा: ${p.wakeHi}`);

const RELATION: Record<LkRelationKind, { en: string; hi: string }> = {
  help: { en: 'Help', hi: 'मदद' },
  ordinary: { en: 'Ordinary', hi: 'आम' },
  takkar: { en: 'Clash', hi: 'टकराव' },
  buniyad: { en: 'Foundation', hi: 'बुनियाद' },
  dhokha: { en: 'Deceit', hi: 'धोखा' },
  wall: { en: 'Shared wall', hi: 'साझी दीवार' },
  sudden: { en: 'Sudden hit', hi: 'अचानक चोट' },
};

export const relationLabel = (k: LkRelationKind, lang: KundaliLang) =>
  bi(lang, RELATION[k].en, RELATION[k].hi);

const FRIEND = {
  friend: { en: 'Friends', hi: 'मित्र' },
  enemy: { en: 'Enemies', hi: 'शत्रु' },
  equal: { en: 'Equal', hi: 'सम' },
} as const;

/** Relation table rows: from (house) → to (house), kinds, friendship. */
export const relationRows = (lk: LkChart, lang: KundaliLang): string[][] =>
  lk.relations.map(r => [
    // One cell for the pair: DataTable keys rows by the first cell, and each ordered pair is unique.
    `${grahaName(r.from, lang)} ${r.fromHouse} → ${grahaName(r.to, lang)} ${r.toHouse}`,
    r.kinds.map(k => relationLabel(k, lang)).join(', '),
    bi(lang, FRIEND[r.friendship].en, FRIEND[r.friendship].hi),
  ]);

/** Aspect table rows: from house → to house, strength, planets on each side. */
export const aspectRows = (lk: LkChart, lang: KundaliLang): string[][] =>
  lk.aspects.map(a => [
    `${a.from} → ${a.to}`,
    `${a.pct}%`,
    planetList(a.planets, lang),
    planetList(a.targets, lang),
  ]);

const WEEKDAYS = [
  ['Sunday', 'रविवार'],
  ['Monday', 'सोमवार'],
  ['Tuesday', 'मंगलवार'],
  ['Wednesday', 'बुधवार'],
  ['Thursday', 'गुरुवार'],
  ['Friday', 'शुक्रवार'],
  ['Saturday', 'शनिवार'],
] as const;

export const weekdayName = (d: number, lang: KundaliLang) =>
  bi(lang, WEEKDAYS[d]?.[0] ?? '', WEEKDAYS[d]?.[1]);

/** Summary rows for the chart section. */
export function summaryRows(lk: LkChart, lang: KundaliLang) {
  const f = lk.fortune;
  const fortune = (x: LkChart['fortune']['birth']) =>
    x.planet ? `${bi(lang, x.en, x.hi)} · ${housesLabel(x.house ?? 0, lang)}` : bi(lang, x.en, x.hi);
  return [
    { label: bi(lang, 'Planet of fortune', 'किस्मत का ग्रह'), value: fortune(f.birth) },
    { label: bi(lang, 'Fortune (Moon chart)', 'किस्मत (चंद्र कुंडली)'), value: fortune(f.moonChart) },
    {
      label: bi(lang, 'Birthday planet', 'जन्म दिन का ग्रह'),
      value: `${grahaName(lk.birthday.planet, lang)} · ${weekdayName(lk.birthday.weekday, lang)}`,
    },
    {
      label: bi(lang, 'Birth-time planet', 'जन्म समय का ग्रह'),
      value: `${grahaName(lk.birthTime.planet, lang)} · ${bi(lang, 'acts from', 'असर')} ${housesLabel(lk.birthTime.actsFromHouse, lang)}`,
    },
    {
      label: bi(lang, 'Mars', 'मंगल'),
      value: lk.mars.kind === 'nek' ? bi(lang, 'Good (nek)', 'नेक') : bi(lang, 'Bad', 'बद'),
    },
    {
      label: bi(lang, 'Closed fist (1, 4, 7, 10)', 'बंद मुट्ठी (1, 4, 7, 10)'),
      value: lk.fist.empty ? bi(lang, 'Empty', 'खाली') : planetList(lk.fist.planets, lang),
    },
  ];
}

/** Sections served by the readings (predictions) endpoint rather than the chart facts. */
const READING_SECTIONS: LkSection[] = ['reading', 'planetReadings', 'houseReadings'];
export const isLkReadingSection = (s: LkSection) => READING_SECTIONS.includes(s);

/** Pick the language of a bilingual reading text. */
export const lkText = (t: LkText, lang: KundaliLang) => bi(lang, t.en, t.hi);

/** Title line of a house reading: house number and who sits there. */
export const khanaTitle = (house: number, planets: GrahaCode[], lang: KundaliLang) =>
  `${housesLabel(house, lang)} · ${planets.length ? planetList(planets, lang) : bi(lang, 'empty', 'खाली')}`;

/** Sections served by the life endpoint (combinations and life areas). */
const LIFE_SECTIONS: LkSection[] = ['combinations', 'lifeAreas'];
export const isLkLifeSection = (s: LkSection) => LIFE_SECTIONS.includes(s);

const REMEDY_SECTIONS: LkSection[] = ['remedies', 'rinPitri'];
export const isLkRemedySection = (s: LkSection) => REMEDY_SECTIONS.includes(s);

/** The steps of a remedy in the chosen language. */
export const lkSteps = (steps: { en: string[]; hi: string[] }, lang: KundaliLang) =>
  lang === 'hi' ? steps.hi : steps.en;
