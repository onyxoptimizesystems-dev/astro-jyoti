/**
 * Lal Kitab remedy tracker (plan §C.4): one remedy at a time, kept up for 40–43 days.
 * Pure date logic on local calendar days (YYYY-MM-DD); storage lives in hooks/useLkRemedyTracker.
 */

export interface LkTrackedRemedy {
  code: string;
  titleEn: string;
  titleHi: string;
  days: number;
  /** First day, local YYYY-MM-DD. */
  startedOn: string;
  /** Days marked done, local YYYY-MM-DD. */
  done: string[];
}

/** From this day on, a missed day means starting again (AS p44: day 39 or 40). */
export const LK_RESTART_FROM_DAY = 39;

export type LkTrackerStatus = 'running' | 'broken' | 'complete';

const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar day key. */
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const fromKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (k: string, n: number) => {
  const d = fromKey(k);
  d.setDate(d.getDate() + n);
  return dayKey(d);
};

/** Whole days from a to b (b − a). */
export const daysBetween = (a: string, b: string) =>
  Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 86_400_000);

export function startRemedy(
  pick: { code: string; days: number; title: { en: string; hi: string } },
  today: Date,
): LkTrackedRemedy {
  return {
    code: pick.code,
    titleEn: pick.title.en,
    titleHi: pick.title.hi,
    days: pick.days,
    startedOn: dayKey(today),
    done: [],
  };
}

/** Day number today (1 = first day). */
export const dayNumber = (t: LkTrackedRemedy, today: Date) =>
  daysBetween(t.startedOn, dayKey(today)) + 1;

export const lastDay = (t: LkTrackedRemedy) => addDays(t.startedOn, t.days - 1);

/** Day numbers before today that were not marked done. */
export function missedDays(t: LkTrackedRemedy, today: Date): number[] {
  const upTo = Math.min(dayNumber(t, today) - 1, t.days);
  const done = new Set(t.done);
  const out: number[] = [];
  for (let n = 1; n <= upTo; n++)
    if (!done.has(addDays(t.startedOn, n - 1))) out.push(n);
  return out;
}

export function trackerStatus(
  t: LkTrackedRemedy,
  today: Date,
): LkTrackerStatus {
  if (missedDays(t, today).some(n => n >= LK_RESTART_FROM_DAY)) return 'broken';
  if (t.done.length >= t.days || dayNumber(t, today) > t.days)
    return 'complete';
  return 'running';
}

export const doneToday = (t: LkTrackedRemedy, today: Date) =>
  t.done.includes(dayKey(today));

/** Mark today done, if today is inside the remedy's days. */
export function markDone(t: LkTrackedRemedy, today: Date): LkTrackedRemedy {
  const n = dayNumber(t, today);
  if (n < 1 || n > t.days || doneToday(t, today)) return t;
  return { ...t, done: [...t.done, dayKey(today)].sort() };
}

export const trackerProgress = (t: LkTrackedRemedy) =>
  Math.min(1, t.done.length / t.days);
