import type {
  PlotDimensions,
  VastuPlan,
} from '@/services/api/modules/vastu/types';

/** Floors a property can have plans for: ground (0) to third (3), one plan each. */
export const MAX_FLOOR_NUMBER = 3;
export const FLOORS = [
  { number: 0, label: 'Ground floor', short: 'G' },
  { number: 1, label: 'First floor', short: '1' },
  { number: 2, label: 'Second floor', short: '2' },
  { number: 3, label: 'Third floor', short: '3' },
] as const;

export const floorLabel = (n: number) => FLOORS[n]?.label ?? `Floor ${n}`;

export const PLOT_SIDES = ['north', 'east', 'south', 'west'] as const;
export type PlotSide = (typeof PLOT_SIDES)[number];

/** True when at least one side length was entered. */
export const hasPlotSize = (d?: PlotDimensions | null): d is PlotDimensions =>
  !!d && PLOT_SIDES.some(s => typeof d[s] === 'number');

/** "N 30′ · E 40′ · S 30′ · W 40′" (feet) or "N 9 m · …" (metres). */
export function formatPlotDimensions(d: PlotDimensions): string {
  const unit = d.unit === 'ft' ? '′' : ' m';
  return PLOT_SIDES.filter(s => typeof d[s] === 'number')
    .map(s => `${s[0].toUpperCase()} ${d[s]}${unit}`)
    .join(' · ');
}

/**
 * Approximate area when all four sides are known (average of opposite sides,
 * exact for rectangles). Returns null when a side is missing.
 */
export function approxPlotArea(d: PlotDimensions): number | null {
  if (PLOT_SIDES.some(s => typeof d[s] !== 'number')) return null;
  return Math.round((((d.north! + d.south!) / 2) * (d.east! + d.west!)) / 2);
}

/** What the plot size form edits: text per side so partial input is kept. */
export interface PlotSizeDraft {
  unit: PlotDimensions['unit'];
  north: string;
  east: string;
  south: string;
  west: string;
}

export const toPlotSizeDraft = (d?: PlotDimensions | null): PlotSizeDraft => ({
  unit: d?.unit ?? 'ft',
  north: d?.north?.toString() ?? '',
  east: d?.east?.toString() ?? '',
  south: d?.south?.toString() ?? '',
  west: d?.west?.toString() ?? '',
});

/** Parses one side; '' is "not entered", anything else must be 1–10000. */
export function parseSide(text: string): number | undefined | 'invalid' {
  const t = text.trim().replace(',', '.');
  if (!t) return undefined;
  const n = Number(t);
  if (!Number.isFinite(n) || n < 1 || n > 10000) return 'invalid';
  return Math.round(n * 100) / 100;
}

/** Sides with an invalid number, so the form can mark them. */
export const invalidSides = (draft: PlotSizeDraft): PlotSide[] =>
  PLOT_SIDES.filter(s => parseSide(draft[s]) === 'invalid');

/** The API value, or undefined when nothing (valid) was entered. */
export function toPlotDimensions(
  draft: PlotSizeDraft,
): PlotDimensions | undefined {
  const out: PlotDimensions = { unit: draft.unit };
  for (const s of PLOT_SIDES) {
    const v = parseSide(draft[s]);
    if (typeof v === 'number') out[s] = v;
  }
  return hasPlotSize(out) ? out : undefined;
}

/** "Plot size · about 2,400 sq ft", or null until all four sides are known. */
export function plotAreaText(d: PlotDimensions): string | null {
  const area = approxPlotArea(d);
  if (area === null) return null;
  return `Plot size · about ${area.toLocaleString('en-IN')} ${
    d.unit === 'ft' ? 'sq ft' : 'sq m'
  }`;
}

/** Plans whose uploaded file the server can read again (POST /vastu/plans/:id/parse): DXF / PDF, not mid-upload or parsing. */
export const canReparse = (
  plan: Pick<VastuPlan, 'fileType' | 'status'>,
): boolean =>
  (plan.fileType === 'dxf' || plan.fileType === 'pdf') &&
  plan.status !== 'awaiting_upload' &&
  plan.status !== 'parsing';
