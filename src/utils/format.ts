import { Band } from './theme';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const MONTHS_HI = [
  'जनवरी',
  'फ़रवरी',
  'मार्च',
  'अप्रैल',
  'मई',
  'जून',
  'जुलाई',
  'अगस्त',
  'सितंबर',
  'अक्टूबर',
  'नवंबर',
  'दिसंबर',
];

/** "1 Dec 2026", or "1 दिसंबर 2026" in Hindi. */
export const formatDate = (iso: string, lang: 'en' | 'hi' = 'en'): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const months = lang === 'hi' ? MONTHS_HI : MONTHS;
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

/** Calendar day "2026-12-03" → "3 Dec 2026", the same in every time zone. */
export const formatCalendarDate = (
  date: string,
  lang: 'en' | 'hi' = 'en',
): string => {
  const months = lang === 'hi' ? MONTHS_HI : MONTHS;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return '';
  return `${Number(m[3])} ${months[Number(m[2]) - 1] ?? ''} ${m[1]}`;
};

/** "1 Dec, 14:05" */
export const formatDateTime = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${hh}:${mm}`;
};

/** ₹1,499 (Indian digit grouping). */
export const formatINR = (amount: number): string =>
  `₹${Math.round(amount).toLocaleString('en-IN')}`;

export const scoreBand = (score: number): Band =>
  score >= 75 ? 'green' : score >= 50 ? 'amber' : 'red';

export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('');

export const capitalize = (s: string): string =>
  s ? s[0].toUpperCase() + s.slice(1) : s;

/** "master_bedroom" → "Master bedroom" */
export const humanize = (s: string): string => capitalize(s.replace(/_/g, ' '));
