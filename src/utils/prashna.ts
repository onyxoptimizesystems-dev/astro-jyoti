/**
 * Prashna helpers (pure). The excluded-topic match mirrors the backend's
 * modules/prashna/engine/excluded-topic.matcher.ts so the mock declines the same questions.
 */
import type {
  Aroodha,
  AnswerVariantsData,
  AshtamangalaData,
  AskPrashnaRequest,
  CategoryInsight,
  Disclaimer,
  DreamData,
  ExcludedTopic,
  HouseScore,
  LagnaSource,
  InsightItem,
  PrashnaAnswer,
  PrashnaReadingPart,
} from '@/services/api/modules/prashna';

export interface ExcludedTopicWithKeywords extends ExcludedTopic {
  keywords: string[];
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function matchExcludedTopic<T extends ExcludedTopicWithKeywords>(question: string, topics: T[]): T | null {
  const text = question.toLowerCase().replace(/\s+/g, ' ');
  return (
    topics.find(t =>
      t.keywords.some(k =>
        /^[a-z]+$/.test(k) ? new RegExp(`\\b${escape(k)}\\b`).test(text) : text.includes(k.toLowerCase()),
      ),
    ) ?? null
  );
}

/** The message the server sends when it declines a question. */
export const declineMessage = (t: ExcludedTopic) =>
  [`We don't answer questions about ${t.title.toLowerCase()}. ${t.reason}`, t.redirect].filter(Boolean).join(' ');

/** Short line for the answer card and the full text for the report footer. */
export function splitDisclaimers(list: Disclaimer[]) {
  return {
    short: list.find(d => d.code === 'SHORT') ?? null,
    general: list.find(d => d.code === 'GENERAL') ?? null,
    notes: list.filter(d => d.code !== 'SHORT' && d.code !== 'GENERAL'),
  };
}

/** Bilingual text pick. */
export const pick = (lang: 'en' | 'hi', en: string, hi: string | null | undefined) => (lang === 'hi' && hi ? hi : en);

export const HOUSE_LABELS: Record<HouseScore['label'], string> = {
  strong: 'Strong',
  moderate: 'Moderate',
  weak: 'Weak',
};

export const SIGN_TYPE_LABELS: Record<PrashnaAnswer['chart']['signType'], string> = {
  movable: 'Movable (chara)',
  fixed: 'Fixed (sthira)',
  dual: 'Dual (dvisvabhava)',
};

export const FACING_LABELS: Record<PrashnaAnswer['chart']['lagnaFacing'], string> = {
  rising: 'Rising-faced (urdhvamukha)',
  falling: 'Downward-faced (adhomukha)',
  sideways: 'Sideways (tiryakmukha)',
};

/** "PT p.197" style short citation. */
export function citation(source: { book: string; page?: number; chapter?: string }): string {
  const book = source.book.startsWith('Prasna Tantra') ? 'Prasna Tantra' : source.book.startsWith('Jyotish Prashna') ? 'Prashna Kundali Vichar' : source.book;
  return [book, source.page ? `p.${source.page}` : null, source.chapter].filter(Boolean).join(', ');
}

/** Rows under the prashna chart: moment, panchang, lagna nature. */
/** "Number 42", "First letter क" — null when the lagna came from the time. */
export function lagnaSourceLabel(c: Pick<PrashnaAnswer['chart'], 'lagnaSource' | 'lagnaInput'>): string | null {
  if (c.lagnaSource === 'number') return `Number ${c.lagnaInput}`;
  if (c.lagnaSource === 'letter') return `First letter ${c.lagnaInput}`;
  return null;
}

export const aroodhaLabel = (a: Aroodha) =>
  a.source === 'chosen' ? `${a.signName} (the sign you chose)` : `${a.signName} (Moon's sign, standing in)`;

export function chartRows(
  c: PrashnaAnswer['chart'],
  aroodha: Aroodha | null = null,
): { label: string; value: string }[] {
  const nameOf = (code: string) => c.planets.find(p => p.code === code)?.name ?? code;
  const from = lagnaSourceLabel(c);
  return [
    { label: 'Lagna', value: `${c.lagna} ${c.ascendantDegree}` },
    ...(from ? [{ label: 'Lagna from', value: from }] : []),
    ...(aroodha ? [{ label: 'Aroodha', value: aroodhaLabel(aroodha) }] : []),
    { label: 'Lagna nature', value: SIGN_TYPE_LABELS[c.signType] },
    { label: 'Lagna facing', value: FACING_LABELS[c.lagnaFacing] },
    { label: 'Moon', value: `${c.moonSign}, ${c.moonNakshatra}` },
    { label: 'Hora lord', value: nameOf(c.hora) },
    { label: 'Vara', value: c.panchang.vara },
    { label: 'Tithi', value: c.panchang.tithi },
    { label: 'Yoga', value: c.panchang.yoga },
    { label: 'Karana', value: c.panchang.karana },
  ];
}

// ── Optional inputs (P4) ─────────────────────────────────────

/** What the user filled in on the ask screen. */
export interface PrashnaInputsDraft {
  aroodhaSign: number | null;
  lagnaFrom: LagnaSource;
  /** As typed. */
  number: string;
  letter: string | null;
  /** Ritual mode: left, middle and right heap, each 1..max or not yet cast. */
  ashtamangala: (number | null)[];
}

export const EMPTY_INPUTS: PrashnaInputsDraft = {
  aroodhaSign: null,
  lagnaFrom: 'time',
  number: '',
  letter: null,
  ashtamangala: [null, null, null],
};

/** Ritual mode is either untouched or fully cast. */
const ritualStarted = (d: PrashnaInputsDraft) => d.ashtamangala.some(n => n !== null);
const ritualDone = (d: PrashnaInputsDraft) => d.ashtamangala.every(n => n !== null);

/** Three heaps cast by chance (rng returns 0 ≤ x < 1; injectable for tests). */
export const castAshtamangala = (max: number, rng: () => number = Math.random): number[] =>
  [0, 1, 2].map(() => Math.floor(rng() * max) + 1);

/** The number typed, if it is a whole number from 1 to max. */
export function parseLagnaNumber(text: string, max: number): number | null {
  if (!/^\d{1,3}$/.test(text.trim())) return null;
  const n = Number(text.trim());
  return n >= 1 && n <= max ? n : null;
}

/** Ready to send: a chosen lagna source must have its number or letter. */
export function inputsComplete(d: PrashnaInputsDraft, max: number): boolean {
  if (ritualStarted(d) && !ritualDone(d)) return false;
  if (d.lagnaFrom === 'number') return parseLagnaNumber(d.number, max) !== null;
  if (d.lagnaFrom === 'letter') return d.letter !== null;
  return true;
}

/** The request fields for the inputs (only what the user gave). */
export function inputsRequest(
  d: PrashnaInputsDraft,
  max: number,
): Pick<AskPrashnaRequest, 'aroodhaSign' | 'number' | 'firstLetter' | 'ashtamangala'> {
  const n = d.lagnaFrom === 'number' ? parseLagnaNumber(d.number, max) : null;
  return {
    ...(d.aroodhaSign !== null ? { aroodhaSign: d.aroodhaSign } : {}),
    ...(n !== null ? { number: n } : {}),
    ...(d.lagnaFrom === 'letter' && d.letter ? { firstLetter: d.letter } : {}),
    ...(ritualDone(d) ? { ashtamangala: d.ashtamangala as number[] } : {}),
  };
}

// ── Dreams (P5) ──────────────────────────────────────────────

/** The reading for a pleasant dream: its meaning and when it bears fruit. */
export function dreamReading(data: DreamData, symbolCode: string, watchCode: string, lang: 'en' | 'hi') {
  const symbol = data.symbols.find(s => s.code === symbolCode);
  const watch = data.watches.find(w => w.code === watchCode);
  if (!symbol || !watch) return null;
  return lang === 'hi'
    ? { meaning: symbol.meaningHi, when: `ऐसे स्वप्न का फल ${watch.whenHi} मिलता है।` }
    : { meaning: symbol.meaning, when: `The book says such a dream bears fruit ${watch.when}.` };
}

// ── Ritual mode (P5) ─────────────────────────────────────────

/** The ritual panel for three numbers, from the backend's exported rows (same shape the API sends). */
export function ashtamangalaPanel(data: AshtamangalaData, numbers: number[]): CategoryInsight | null {
  const rows = numbers.map((n, heap) => data.rows[heap]?.[n - 1]);
  if (numbers.length !== 3 || rows.some(r => !r)) return null;
  const odd = numbers.filter(n => n % 2 === 1).length;
  const note = data.notes[odd === 3 ? 'odd' : odd === 0 ? 'even' : 'mixed'];
  return {
    title: data.title.en,
    titleHi: data.title.hi,
    items: rows as CategoryInsight['items'],
    note: note.en,
    noteHi: note.hi,
  };
}

// ── Mock readings for the optional inputs (P4) ───────────────

/** Resolves {"$": index} references into the shared table (answers-variants.json). */
export function unpackShared<T>(table: unknown[], node: unknown): T {
  if (node === null || typeof node !== 'object') return node as T;
  if (!Array.isArray(node) && typeof (node as { $?: unknown }).$ === 'number') {
    return unpackShared<T>(table, table[(node as { $: number }).$]);
  }
  if (Array.isArray(node)) return node.map(n => unpackShared(table, n)) as T;
  return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, unpackShared(table, v)])) as T;
}

/**
 * The engine's reading for the inputs given, from the exported variants: the lagna sign from a number
 * or letter, or a chosen sign. With both, the lagna reading is used with the chosen sign and its week
 * panel put in; the sutra line is missing there, so verdict and support can differ a little from the API.
 * Null when no input applies (use the plain sample).
 */
export function readingForInputs(
  data: AnswerVariantsData,
  categoryId: string,
  inputs: Pick<AskPrashnaRequest, 'aroodhaSign' | 'number' | 'firstLetter'>,
): PrashnaReadingPart | null {
  const variants = data.categories[categoryId];
  if (!variants) return null;
  const unpack = <T>(n: unknown) => unpackShared<T>(data.table, n);
  const source = inputs.number !== undefined ? 'number' : inputs.firstLetter !== undefined ? 'letter' : null;
  const label = source === 'number' ? String(inputs.number) : inputs.firstLetter ?? '';
  const lagnaSign =
    source === 'number'
      ? data.lagnaSignOf.numbers[(inputs.number ?? 0) - 1]
      : source === 'letter'
        ? data.lagnaSignOf.letters[label]
        : undefined;
  const sign = inputs.aroodhaSign;
  const chosen = sign !== undefined ? unpack<PrashnaReadingPart>(variants.aroodha[sign - 1]) : null;
  if (!source || !lagnaSign) return chosen;

  const base = unpack<PrashnaReadingPart>(variants.lagna[lagnaSign - 1]);
  const template = data.lagnaReasons[source];
  const reasons = base.reasons.map(r =>
    r.ruleCode.startsWith('PRASHNA-LAGNA-')
      ? {
          ...template,
          text: template.text.replace('{input}', label),
          textHi: template.textHi?.replace('{input}', label) ?? null,
        }
      : r,
  );
  const reading: PrashnaReadingPart = {
    ...base,
    chart: { ...base.chart, lagnaSource: source, lagnaInput: label },
    reasons,
  };
  if (!chosen || sign === undefined) return reading;
  const items = [
    ...unpack<InsightItem[]>(data.week.pastBySign[sign - 1]),
    ...unpack<InsightItem[]>(data.week.nextByLagna[lagnaSign - 1]),
  ];
  return {
    ...reading,
    aroodha: chosen.aroodha,
    weekCheck: items.length ? { ...data.week.panel, items } : null,
  };
}
