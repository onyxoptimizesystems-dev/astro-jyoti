/**
 * Trace over photo — pure helpers. Pixel ↔ real-unit maths mirrors
 * astro-backend vastu-trace.service.ts (saveTrace / northFrom).
 */
import type {
  PlanModel,
  Point,
  TraceNorth,
  TracePlanInput,
  TraceSetup,
  TraceSuggestions,
} from '@/services/api/modules/vastu/types';

/** Order the user taps the plot corners in (RectifyPhotoDto.corners). */
export const CORNER_LABELS = [
  'Top-left',
  'Top-right',
  'Bottom-right',
  'Bottom-left',
] as const;

const round = (n: number, dp = 3) => {
  const k = 10 ** dp;
  return Math.round(n * k) / k + 0;
};

/** A tap on the image as shown on screen → pixel of the image at its natural size. */
export function toImagePoint(
  tap: Point,
  shown: { width: number; height: number },
  natural: { width: number; height: number },
): Point {
  return {
    x: round((tap.x / shown.width) * natural.width, 1),
    y: round((tap.y / shown.height) * natural.height, 1),
  };
}

/** Image pixel → position on screen (for drawing markers over the image). */
export function toShownPoint(
  p: Point,
  shown: { width: number; height: number },
  natural: { width: number; height: number },
): Point {
  return {
    x: (p.x / natural.width) * shown.width,
    y: (p.y / natural.height) * shown.height,
  };
}

/** North as the PlanModel wants it: degrees clockwise from the image "up". */
export function northFrom(north: TraceNorth): number {
  if (north.source === 'drawing') return north.northAngleDeg % 360;
  const heading = north.headingDeg + (north.declinationDeg ?? 0);
  return round(((-heading % 360) + 360) % 360, 1);
}

type TraceMapping = Pick<TraceSetup, 'unit' | 'plotRect' | 'unitsPerPixel'>;

/** Pixel of the corrected image → plan coordinates (origin bottom-left of the plot, y up). */
export function pixelToReal(p: Point, s: TraceMapping): Point {
  return {
    x: round((p.x - s.plotRect.x) * s.unitsPerPixel),
    y: round((s.plotRect.y + s.plotRect.height - p.y) * s.unitsPerPixel),
  };
}

/** Plan coordinates → pixel of the corrected image (inverse of pixelToReal). */
export function realToPixel(p: Point, s: TraceMapping): Point {
  return {
    x: round(s.plotRect.x + p.x / s.unitsPerPixel, 1),
    y: round(s.plotRect.y + s.plotRect.height - p.y / s.unitsPerPixel, 1),
  };
}

/** The PlanModel the server builds from a saved trace. */
export function traceToModel(
  setup: TraceMapping,
  trace: TracePlanInput,
): PlanModel {
  const toReal = (p: Point) => pixelToReal(p, setup);
  const w = round(setup.plotRect.width * setup.unitsPerPixel);
  const d = round(setup.plotRect.height * setup.unitsPerPixel);
  return {
    unit: setup.unit,
    northAngleDeg: northFrom(trace.north),
    plot: {
      boundary: trace.plotBoundary?.length
        ? trace.plotBoundary.map(toReal)
        : [
            { x: 0, y: 0 },
            { x: w, y: 0 },
            { x: w, y: d },
            { x: 0, y: d },
          ],
    },
    rooms: trace.rooms.map(r => ({ ...r, polygon: r.polygon.map(toReal) })),
    fixtures: trace.fixtures.map(f => ({ ...f, point: toReal(f.point) })),
    entrance: trace.entrance
      ? { point: toReal(trace.entrance.point), label: trace.entrance.label }
      : null,
    plotDetails: trace.plotDetails ?? {},
  };
}

export interface PlotSizeForm {
  unit: 'ft' | 'm';
  width: string;
  depth: string;
}

/** Parsed plot size, or null while either side is missing / out of range (1–10000). */
export function parsePlotSize(
  form: PlotSizeForm,
): { plotWidth: number; plotDepth: number } | null {
  const w = Number(form.width);
  const d = Number(form.depth);
  const ok = (n: number) => Number.isFinite(n) && n >= 1 && n <= 10000;
  return ok(w) && ok(d) ? { plotWidth: w, plotDepth: d } : null;
}

/** "3 rooms · 1 fixture · entrance" summary of an AI suggestion. */
export function suggestionSummary(s: TraceSuggestions): string {
  const parts = [
    `${s.rooms.length} ${s.rooms.length === 1 ? 'room' : 'rooms'}`,
  ];
  if (s.fixtures.length)
    parts.push(
      `${s.fixtures.length} ${
        s.fixtures.length === 1 ? 'fixture' : 'fixtures'
      }`,
    );
  if (s.entrance) parts.push('main door');
  return parts.join(' · ');
}

/** The trace body to PUT from an AI draft, with north filled in (draft north wins when present). */
export function draftToTrace(
  draft: Omit<TracePlanInput, 'north' | 'plotBoundary'> & {
    north: TraceNorth | null;
  },
  northAngleDeg: number,
): TracePlanInput {
  return {
    ...draft,
    north: draft.north ?? { source: 'drawing', northAngleDeg },
  };
}

/** Average of a polygon's points — where to put its label. */
export function polygonCenter(poly: Point[]): Point {
  if (!poly.length) return { x: 0, y: 0 };
  const s = poly.reduce((a, p) => ({ x: a.x + p.x, y: a.y + p.y }), {
    x: 0,
    y: 0,
  });
  return { x: s.x / poly.length, y: s.y / poly.length };
}

/** Prefill the photo's plot size from the property's measured sides (top = north, side = east/west). */
export function plotSizeFormFrom(
  d?: {
    unit: 'ft' | 'm';
    north?: number;
    south?: number;
    east?: number;
    west?: number;
  } | null,
): PlotSizeForm {
  const width = d?.north ?? d?.south;
  const depth = d?.east ?? d?.west;
  return {
    unit: d?.unit ?? 'ft',
    width: width ? String(width) : '',
    depth: depth ? String(depth) : '',
  };
}
