import type { ChartView, GrahaCode, PlanetCode, PlanetPosition } from '../astrology/types';

/** Mirrors astro-backend modules/prashna/interfaces/prashna.interface.ts. */

/** Another pair of house lords whose applying link the books also accept for this question. */
export interface AlternateLink {
  houses: [number, number];
  text: string;
  textHi: string;
  source: RuleSource;
}

export interface PrashnaCategory {
  id: string;
  title: string;
  titleHi: string;
  /** Which house the question is judged from, e.g. 7th for marriage. */
  karyaBhava: number;
  /** Other houses the books also read for this question. */
  relatedHouses: number[];
  examples: string[];
  examplesHi: string[];
  /** Disclaimer code added to every answer in this category, if any. */
  topicNote: string | null;
  /** Read when the lagna lord and the lord of the matter do not connect. */
  alternateLinks: AlternateLink[];
  /** Sensitive topics (children, health): a "no" is shown as "mixed". */
  neverNo: boolean;
}

/** A topic we don't answer, with why and where to ask instead. */
export interface ExcludedTopic {
  code: string;
  title: string;
  titleHi: string;
  reason: string;
  reasonHi: string;
  redirect: string | null;
  redirectHi: string | null;
}

export type Verdict = 'yes' | 'no' | 'delayed' | 'mixed';
export type ReasonEffect = 'supports' | 'opposes' | 'neutral';
export type Dignity = PlanetPosition['dignity'];

export interface RuleSource {
  book: string;
  page?: number;
  chapter?: string;
  note?: string;
}

export interface PrashnaReason {
  ruleCode: string;
  text: string;
  textHi: string | null;
  effect: ReasonEffect;
  source: RuleSource;
}

export type TajakaYogaCode =
  | 'ITHASALA'
  | 'POORNA_ITHASALA'
  | 'EASARAPHA'
  | 'NAKTA'
  | 'YAMAYA'
  | 'KAMBOOLA'
  | 'DURDHURA';

export interface TajakaYoga {
  code: TajakaYogaCode;
  name: string;
  nameHi: string;
  planets: PlanetCode[];
  aspect: 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition' | null;
  nature: 'friendly' | 'secretly friendly' | 'unfriendly' | 'hostile' | null;
  orb: number | null;
  grade: string | null;
  effect: ReasonEffect;
  text: string;
  textHi: string;
  source: RuleSource;
}

export interface HouseScore {
  house: number;
  /** 0..100 */
  score: number;
  label: 'strong' | 'moderate' | 'weak';
  factors: { text: string; textHi: string; points: number }[];
  source: RuleSource;
}

export interface SuccessScale {
  percent: number;
  text: string;
  textHi: string;
  source: RuleSource;
}

export interface QuerentState {
  planet: GrahaCode;
  dignity: Dignity;
  combust: boolean;
  text: string;
  textHi: string;
  source: RuleSource;
}

export interface AskTimeNote {
  codes: string[];
  text: string;
  textHi: string;
  items: { code: string; text: string; textHi: string }[];
  source: RuleSource;
}

export interface PrashnaTiming {
  /** YYYY-MM-DD */
  from: string;
  to: string;
  methods: string[];
  text: string;
  textHi: string;
}

export interface Disclaimer {
  code: string;
  text: string;
  textHi: string;
}

/** The sign the querent is drawn to: chosen by the user, or the Moon's sign standing in. */
export interface Aroodha {
  sign: number;
  signName: string;
  source: 'moon' | 'chosen';
}

/** Where the lagna came from: the moment (default), a number 1–108 or a first letter. */
export type LagnaSource = 'time' | 'number' | 'letter';

/** One row of a category panel, e.g. "Direction to search: North-east". */
export interface InsightItem {
  code: string;
  label: string;
  labelHi: string;
  value: string;
  valueHi: string;
  text: string;
  textHi: string;
  source: RuleSource;
}

/** Extra answers for lost item, missing person, marriage and dispute questions. */
export interface CategoryInsight {
  title: string;
  titleHi: string;
  items: InsightItem[];
  note: string | null;
  noteHi: string | null;
}

export interface PrashnaChartView {
  lagna: string;
  moonSign: string;
  moonNakshatra: string;
  hora: string;
  ascendantDegree: string;
  d1: ChartView;
  d9: ChartView;
  planets: PlanetPosition[];
  panchang: { vara: string; tithi: string; nakshatra: string; yoga: string; karana: string; paksha: 'Shukla' | 'Krishna' };
  gulikaSign: number | null;
  signType: 'movable' | 'fixed' | 'dual';
  lagnaFacing: 'rising' | 'falling' | 'sideways';
  lagnaSource: LagnaSource;
  /** The number or letter given, when the lagna came from one. */
  lagnaInput: string | null;
}

export interface PrashnaAnswer {
  id: string;
  categoryId: string;
  categoryTitle: string;
  categoryTitleHi: string;
  question: string;
  askedAt: string;
  location: string;
  locationSource: 'device' | 'profile';
  status: 'ready';
  verdict: Verdict;
  /** "Chart support" for the matter, 0..100. */
  confidence: number;
  summary: string;
  summaryHi: string;
  chart: PrashnaChartView;
  yogas: TajakaYoga[];
  houseScore: HouseScore;
  successScale: SuccessScale;
  querentState: QuerentState;
  askTimeNote: AskTimeNote | null;
  timing: PrashnaTiming | null;
  /** Null on answers saved before P2. */
  aroodha: Aroodha | null;
  insight: CategoryInsight | null;
  /** Last week and the coming week by weekday; only when the user chose a sign. */
  weekCheck: CategoryInsight | null;
  /** Ritual mode panel, only when the user cast the three numbers. */
  ashtamangala: CategoryInsight | null;
  /** Null on answers saved before P5. */
  horaVisitor: HoraVisitor | null;
  reasons: PrashnaReason[];
  /** SHORT first (answer card), GENERAL last (report footer). */
  disclaimers: Disclaimer[];
}

export interface AskPrashnaRequest {
  categoryId: string;
  question: string;
  /** Device location; without it the server uses the first saved profile's city. */
  latitude?: number;
  longitude?: number;
  /** Optional: the sign (1 = Aries … 12 = Pisces) the user feels drawn to. */
  aroodhaSign?: number;
  /** Optional: a number 1–108 that sets the lagna instead of the time. Not with firstLetter. */
  number?: number;
  /** Optional: the first letter of the question (Devanagari). Not with number. */
  firstLetter?: string;
  /** Optional ritual mode: three numbers 1–8 (left, middle, right heap). Never changes the verdict. */
  ashtamangala?: number[];
}

/** Who may come by soon, from the lord of the hour you asked in. */
export interface HoraVisitor {
  planet: string;
  text: string;
  textHi: string;
  source: RuleSource;
}

/** The reading part of an answer (no id, question, time or place). */
export type PrashnaReadingPart = Omit<
  PrashnaAnswer,
  'id' | 'categoryId' | 'categoryTitle' | 'categoryTitleHi' | 'question' | 'askedAt' | 'location' | 'locationSource' | 'status'
>;

/**
 * Engine readings with one optional input, for the mock (generated: data/prashna/answers-variants.json).
 * Repeated pieces live once in `table`; elsewhere they appear as {"$": index}.
 */
export interface AnswerVariantsData {
  askedAt: string;
  lagnaSignOf: { numbers: number[]; letters: Record<string, number> };
  /** The "lagna from your number/letter" reason, with "{input}" to fill in. */
  lagnaReasons: Record<'number' | 'letter', PrashnaReason>;
  week: {
    panel: Omit<CategoryInsight, 'items'>;
    pastBySign: unknown[];
    nextByLagna: unknown[];
  };
  table: unknown[];
  /** Per category: lagna[sign - 1] and aroodha[sign - 1], packed readings. */
  categories: Record<string, { lagna: unknown[]; aroodha: unknown[] }>;
}

/** Ritual-mode pieces (generated: data/prashna/ashtamangala.json): rows[heap][number - 1]. */
export interface AshtamangalaData {
  title: { en: string; hi: string };
  rows: InsightItem[][];
  notes: Record<'odd' | 'even' | 'mixed', { en: string; hi: string }>;
}

/** Good-dream meanings (generated: data/prashna/dreams.json). */
export interface DreamSymbol {
  code: string;
  title: string;
  titleHi: string;
  meaning: string;
  meaningHi: string;
}

export interface DreamWatch {
  code: string;
  title: string;
  titleHi: string;
  when: string;
  whenHi: string;
}

export interface DreamData {
  symbols: DreamSymbol[];
  watches: DreamWatch[];
  note: { text: string; textHi: string };
  source: RuleSource;
}

/** Options for the optional inputs (generated: data/prashna/inputs.json). */
export interface PrashnaInputOptions {
  numberMax: number;
  ashtamangalaMax: number;
  letterGroups: { label: string; letters: string[] }[];
}
