import type {
  Direction8,
  InteriorItem,
  PlanModel,
  PlanType,
  PlotDimensions,
  Point,
} from '@/services/api/modules/vastu/types';

/**
 * Hand-drawn plan editor model. The plot is a W × D rectangle with its
 * bottom-left corner at (0, 0); y grows upwards (same as the backend's
 * drawing coordinates). Rooms are axis-aligned rectangles.
 * `northAngleDeg` is where north points on the drawing, clockwise from up
 * (0 = north is up, 90 = north is to the right) — the backend rotates the
 * drawing counter-clockwise by this angle to bring north up.
 */
export interface EditorRoom {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Furniture inside the room, in plot coordinates (moves with the room). */
  interior?: InteriorItem[];
  /**
   * Interior items only: rotation on the drawing, 0–359° clockwise from up,
   * around the box centre (x/y/w/h stay the unrotated box). The item's front
   * (bed head, the way you face at a stove…) points this way. null = not set.
   */
  facingDeg?: number | null;
}

export interface EditorPlan {
  unit: 'ft' | 'm';
  width: number;
  depth: number;
  northAngleDeg: number;
  rooms: EditorRoom[];
  entrance: Point | null;
  /** The model this was opened from, to keep fixtures and plot details. */
  base: PlanModel | null;
  /** True when the opened plot/rooms were not plain rectangles and got squared off. */
  simplified: boolean;
  /** Snap step override (room interiors use a finer grid than the floor plan). */
  grid?: number;
  /** Smallest box size allowed (defaults to minRoomSize). */
  minSize?: number;
  /** Room interiors only: the room's type and the side of the plan's main door. */
  context?: { roomType: string; entranceSide: Direction8 | null };
}

export type EditorMode = 'plot' | 'rooms' | 'door' | 'north';

const DIRS: Direction8[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const DIRECTION_NAMES: Record<Direction8, string> = {
  N: 'North',
  NE: 'North-east',
  E: 'East',
  SE: 'South-east',
  S: 'South',
  SW: 'South-west',
  W: 'West',
  NW: 'North-west',
};

/** Grid snap: 1 ft, or 0.5 m. */
export const snapStep = (unit: EditorPlan['unit']) => (unit === 'ft' ? 1 : 0.5);
export const snap = (v: number, unit: EditorPlan['unit']) => {
  const s = snapStep(unit);
  return Math.round(v / s) * s;
};
export const minRoomSize = (unit: EditorPlan['unit']) =>
  unit === 'ft' ? 3 : 1;
/** Snap step for this plan (finer for room interiors). */
export const planStep = (plan: Pick<EditorPlan, 'unit' | 'grid'>) =>
  plan.grid ?? snapStep(plan.unit);
export const snapTo = (v: number, step: number) =>
  Math.round(Math.round(v / step) * step * 100) / 100;

export const normalizeAngle = (deg: number) =>
  ((Math.round(deg) % 360) + 360) % 360;

/** Compass direction a drawing vector (y up) points to, given where north is. */
export function directionOf(v: Point, northAngleDeg: number): Direction8 {
  const bearing = normalizeAngle(
    (Math.atan2(v.x, v.y) * 180) / Math.PI - northAngleDeg,
  );
  return DIRS[Math.round(bearing / 45) % 8];
}

/** Direction each plot side faces (its outward normal), for the side labels. */
export const sideDirections = (northAngleDeg: number) => ({
  top: directionOf({ x: 0, y: 1 }, northAngleDeg),
  right: directionOf({ x: 1, y: 0 }, northAngleDeg),
  bottom: directionOf({ x: 0, y: -1 }, northAngleDeg),
  left: directionOf({ x: -1, y: 0 }, northAngleDeg),
});

/** Nearest point on the plot outline (for the main door). */
export function nearestOnBoundary(
  p: Point,
  width: number,
  depth: number,
): Point {
  const x = Math.min(Math.max(p.x, 0), width);
  const y = Math.min(Math.max(p.y, 0), depth);
  const d = [
    { dist: y, pt: { x, y: 0 } },
    { dist: depth - y, pt: { x, y: depth } },
    { dist: x, pt: { x: 0, y } },
    { dist: width - x, pt: { x: width, y } },
  ].sort((a, b) => a.dist - b.dist);
  return d[0].pt;
}

/** Size of the axis-aligned box around a w × h box turned by `deg`. */
export function rotatedExtent(w: number, h: number, deg?: number | null) {
  const a = ((deg ?? 0) * Math.PI) / 180;
  return {
    w: Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a)),
    h: Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a)),
  };
}

/** The item's footprint (its rotated box's bounding box), in plan coordinates. */
export function footprint(
  r: Pick<EditorRoom, 'x' | 'y' | 'w' | 'h' | 'facingDeg'>,
) {
  const e = rotatedExtent(r.w, r.h, r.facingDeg);
  return { x: r.x + (r.w - e.w) / 2, y: r.y + (r.h - e.h) / 2, w: e.w, h: e.h };
}

/** Keep a room inside the plot and at least the minimum size. */
export function clampRoom(
  r: EditorRoom,
  plan: Pick<EditorPlan, 'width' | 'depth' | 'unit' | 'minSize'>,
): EditorRoom {
  const min = plan.minSize ?? minRoomSize(plan.unit);
  if (r.facingDeg) {
    // Rotated item: keep its footprint inside, moving the centre.
    const w = Math.max(r.w, min);
    const h = Math.max(r.h, min);
    const e = rotatedExtent(w, h, r.facingDeg);
    const cx = Math.min(Math.max(r.x + r.w / 2, e.w / 2), plan.width - e.w / 2);
    const cy = Math.min(Math.max(r.y + r.h / 2, e.h / 2), plan.depth - e.h / 2);
    return { ...r, w, h, x: round2(cx - w / 2), y: round2(cy - h / 2) };
  }
  const w = Math.min(Math.max(r.w, min), plan.width);
  const h = Math.min(Math.max(r.h, min), plan.depth);
  return {
    ...r,
    w,
    h,
    x: Math.min(Math.max(r.x, 0), plan.width - w),
    y: Math.min(Math.max(r.y, 0), plan.depth - h),
  };
}

// ---------------------------------------------------------------- room catalog

export type RoomGroup =
  | 'Living & bedrooms'
  | 'Kitchen & dining'
  | 'Bath & utility'
  | 'Work'
  | 'Industrial'
  | 'Outdoor & other';

export interface RoomKind {
  type: string;
  label: string;
  /** Section heading in the picker (RoomGroup for rooms, free text for interiors). */
  group: string;
  /** Typical size in feet (w × h). */
  size: [number, number];
}

const HOME: RoomKind[] = [
  {
    type: 'living_room',
    label: 'Living',
    group: 'Living & bedrooms',
    size: [14, 12],
  },
  {
    type: 'master_bedroom',
    label: 'Master bed',
    group: 'Living & bedrooms',
    size: [14, 12],
  },
  {
    type: 'bedroom',
    label: 'Bedroom',
    group: 'Living & bedrooms',
    size: [12, 10],
  },
  {
    type: 'children_bedroom',
    label: 'Kids room',
    group: 'Living & bedrooms',
    size: [10, 10],
  },
  {
    type: 'guest_room',
    label: 'Guest room',
    group: 'Living & bedrooms',
    size: [10, 10],
  },
  { type: 'study', label: 'Study', group: 'Living & bedrooms', size: [10, 8] },
  {
    type: 'pooja_room',
    label: 'Pooja',
    group: 'Living & bedrooms',
    size: [5, 5],
  },
  {
    type: 'kitchen',
    label: 'Kitchen',
    group: 'Kitchen & dining',
    size: [10, 8],
  },
  {
    type: 'dining',
    label: 'Dining',
    group: 'Kitchen & dining',
    size: [10, 10],
  },
  {
    type: 'balcony',
    label: 'Balcony',
    group: 'Outdoor & other',
    size: [10, 4],
  },
  {
    type: 'garage',
    label: 'Parking',
    group: 'Outdoor & other',
    size: [10, 16],
  },
  { type: 'shop', label: 'Shop', group: 'Outdoor & other', size: [12, 10] },
];
const COMMON: RoomKind[] = [
  { type: 'toilet', label: 'Toilet', group: 'Bath & utility', size: [5, 7] },
  {
    type: 'bathroom',
    label: 'Bathroom',
    group: 'Bath & utility',
    size: [6, 8],
  },
  { type: 'utility', label: 'Utility', group: 'Bath & utility', size: [6, 5] },
  { type: 'store_room', label: 'Store', group: 'Bath & utility', size: [6, 6] },
  {
    type: 'staircase',
    label: 'Staircase',
    group: 'Outdoor & other',
    size: [10, 6],
  },
  {
    type: 'open_area',
    label: 'Open area',
    group: 'Outdoor & other',
    size: [10, 10],
  },
  { type: 'other', label: 'Other', group: 'Outdoor & other', size: [8, 8] },
];
const COMMERCIAL: RoomKind[] = [
  { type: 'owner_cabin', label: 'Owner cabin', group: 'Work', size: [12, 10] },
  { type: 'cash_room', label: 'Cash', group: 'Work', size: [6, 6] },
  { type: 'reception', label: 'Reception', group: 'Work', size: [10, 8] },
  { type: 'server_room', label: 'Server room', group: 'Work', size: [6, 6] },
  { type: 'pantry', label: 'Pantry', group: 'Kitchen & dining', size: [8, 6] },
  { type: 'shop', label: 'Shop floor', group: 'Work', size: [15, 12] },
  { type: 'security_room', label: 'Security', group: 'Work', size: [6, 6] },
];
const INDUSTRIAL: RoomKind[] = [
  {
    type: 'machinery',
    label: 'Machinery',
    group: 'Industrial',
    size: [30, 20],
  },
  { type: 'boiler', label: 'Boiler', group: 'Industrial', size: [12, 10] },
  {
    type: 'raw_material',
    label: 'Raw material',
    group: 'Industrial',
    size: [20, 15],
  },
  {
    type: 'finished_goods',
    label: 'Finished goods',
    group: 'Industrial',
    size: [20, 15],
  },
  { type: 'loading', label: 'Loading', group: 'Industrial', size: [20, 10] },
  { type: 'etp', label: 'ETP', group: 'Industrial', size: [10, 10] },
  {
    type: 'labour_quarters',
    label: 'Labour quarters',
    group: 'Work',
    size: [20, 12],
  },
  { type: 'owner_cabin', label: 'Owner cabin', group: 'Work', size: [12, 10] },
  {
    type: 'admin_office',
    label: 'Admin office',
    group: 'Work',
    size: [15, 12],
  },
  { type: 'security_room', label: 'Security', group: 'Work', size: [6, 6] },
];

export function roomKinds(planType?: PlanType): RoomKind[] {
  if (planType === 'office' || planType === 'shop')
    return [...COMMERCIAL, ...COMMON];
  if (planType === 'industrial') return [...INDUSTRIAL, ...COMMON];
  return [...HOME, ...COMMON];
}

/** Room kinds in display groups, keeping the catalog order inside each group. */
export function groupRoomKinds(
  kinds: RoomKind[],
): { group: string; kinds: RoomKind[] }[] {
  const out: { group: string; kinds: RoomKind[] }[] = [];
  for (const k of kinds) {
    const g = out.find(x => x.group === k.group);
    if (g) g.kinds.push(k);
    else out.push({ group: k.group, kinds: [k] });
  }
  return out;
}

/** Typical size in the plan's unit, e.g. "14 × 12 ft" or "4.5 × 3.5 m". */
export function kindSizeText(kind: RoomKind, unit: EditorPlan['unit']): string {
  if (unit === 'ft') return `${kind.size[0]} × ${kind.size[1]} ft`;
  return `${snapTo(kind.size[0] / FT_PER_M, 0.1)} × ${snapTo(
    kind.size[1] / FT_PER_M,
    0.1,
  )} m`;
}

export const FT_PER_M = 3.2808;

/** A new room of this kind in the middle of the plot, sized for the unit. */
export function newRoom(kind: RoomKind, plan: EditorPlan): EditorRoom {
  const step = planStep(plan);
  const toUnit = (ft: number) =>
    plan.unit === 'ft' ? ft : Math.max(snapTo(ft / FT_PER_M, step), step);
  const w = toUnit(kind.size[0]);
  const h = toUnit(kind.size[1]);
  const n = plan.rooms.filter(r => r.type === kind.type).length + 1;
  const ids = new Set(plan.rooms.map(r => r.id));
  let id = `${kind.type}-${n}`;
  for (let i = n + 1; ids.has(id); i++) id = `${kind.type}-${i}`;
  return clampRoom(
    {
      id,
      type: kind.type,
      label: n > 1 ? `${kind.label} ${n}` : kind.label,
      w,
      h,
      x: snapTo((plan.width - w) / 2, step),
      y: snapTo((plan.depth - h) / 2, step),
    },
    plan,
  );
}

// ---------------------------------------------------------------- conversions

const bbox = (pts: Point[]) => {
  const xs = pts.map(p => p.x);
  const ys = pts.map(p => p.y);
  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
};

const isAxisRect = (pts: Point[]) => {
  if (pts.length !== 4) return false;
  const b = bbox(pts);
  return pts.every(
    p =>
      (p.x === b.minX || p.x === b.maxX) && (p.y === b.minY || p.y === b.maxY),
  );
};

function round2(v: number) {
  return Math.round(v * 100) / 100;
}

/** Blank plot, sized from the property's plot size (assuming north is up) or 30 × 40 ft. */
export function blankPlan(dims?: PlotDimensions | null): EditorPlan {
  const width = dims?.north ?? dims?.south ?? (dims?.unit === 'm' ? 9 : 30);
  const depth = dims?.west ?? dims?.east ?? (dims?.unit === 'm' ? 12 : 40);
  return {
    unit: dims?.unit ?? 'ft',
    width,
    depth,
    northAngleDeg: 0,
    rooms: [],
    entrance: null,
    base: null,
    simplified: false,
  };
}

export function fromModel(model: PlanModel): EditorPlan {
  const b = bbox(model.plot.boundary);
  const shift = (p: Point): Point => ({
    x: round2(p.x - b.minX),
    y: round2(p.y - b.minY),
  });
  let simplified = !isAxisRect(model.plot.boundary);
  const rooms = model.rooms.map(r => {
    if (!isAxisRect(r.polygon)) simplified = true;
    const rb = bbox(r.polygon.map(shift));
    return {
      id: r.id,
      type: r.type,
      label: r.label ?? r.type,
      x: rb.minX,
      y: rb.minY,
      w: round2(rb.maxX - rb.minX),
      h: round2(rb.maxY - rb.minY),
      interior: (r.interior?.items ?? []).map(it => ({
        ...it,
        rect: {
          ...it.rect,
          x: round2(it.rect.x - b.minX),
          y: round2(it.rect.y - b.minY),
        },
      })),
    };
  });
  return {
    unit: model.unit,
    width: round2(b.maxX - b.minX),
    depth: round2(b.maxY - b.minY),
    northAngleDeg: normalizeAngle(model.northAngleDeg),
    rooms,
    entrance: model.entrance ? shift(model.entrance.point) : null,
    base: model,
    simplified,
  };
}

const rect = (x0: number, y0: number, x1: number, y1: number): Point[] => [
  { x: x0, y: y0 },
  { x: x1, y: y0 },
  { x: x1, y: y1 },
  { x: x0, y: y1 },
];

export function toModel(plan: EditorPlan): PlanModel {
  const b = plan.base ? bbox(plan.base.plot.boundary) : { minX: 0, minY: 0 };
  const inside = (p: Point) =>
    p.x >= 0 && p.y >= 0 && p.x <= plan.width && p.y <= plan.depth;
  return {
    unit: plan.unit,
    northAngleDeg: plan.northAngleDeg,
    plot: { boundary: rect(0, 0, plan.width, plan.depth) },
    rooms: plan.rooms.map(r => ({
      id: r.id,
      type: r.type,
      label: r.label.trim() || undefined,
      polygon: rect(r.x, r.y, r.x + r.w, r.y + r.h),
      ...(r.interior?.length ? { interior: { items: r.interior } } : {}),
    })),
    // Fixtures can't be edited here yet; keep the ones still inside the plot.
    fixtures: (plan.base?.fixtures ?? [])
      .map(f => ({
        ...f,
        point: { x: round2(f.point.x - b.minX), y: round2(f.point.y - b.minY) },
      }))
      .filter(f => inside(f.point)),
    entrance: plan.entrance
      ? {
          point: plan.entrance,
          label: plan.base?.entrance?.label ?? 'Main door',
        }
      : null,
    plotDetails: plan.base?.plotDetails ?? {},
  };
}

const ZONE_GRID: (Direction8 | 'Centre')[][] = [
  ['SW', 'S', 'SE'],
  ['W', 'Centre', 'E'],
  ['NW', 'N', 'NE'],
];

/**
 * Vastu zone of a room's centre: rotate the drawing so north is up (same as
 * the backend and ZoneMap), split the plot into a 3 × 3 grid and read the cell.
 * 'Centre' is the Brahmasthan.
 */
export function roomZone(
  room: EditorRoom,
  plan: EditorPlan,
): Direction8 | 'Centre' {
  const t = (plan.northAngleDeg * Math.PI) / 180;
  const rot = (p: Point): Point => ({
    x: p.x * Math.cos(t) - p.y * Math.sin(t),
    y: p.x * Math.sin(t) + p.y * Math.cos(t),
  });
  const corners = [
    { x: 0, y: 0 },
    { x: plan.width, y: 0 },
    { x: plan.width, y: plan.depth },
    { x: 0, y: plan.depth },
  ].map(rot);
  const b = bbox(corners);
  const c = rot({ x: room.x + room.w / 2, y: room.y + room.h / 2 });
  const cell = (v: number, min: number, max: number) =>
    Math.min(2, Math.max(0, Math.floor(((v - min) / (max - min)) * 3)));
  return ZONE_GRID[cell(c.y, b.minY, b.maxY)][cell(c.x, b.minX, b.maxX)];
}

export interface ZoneCell {
  zone: Direction8 | 'Centre';
  /** Label position (drawing coordinates) inside the plot, or null when the zone barely touches it. */
  label: Point | null;
  /** Cell outline in drawing coordinates (may run past the plot when north is tilted). */
  polygon: Point[];
}

/**
 * The 3 × 3 Vastu grid (8 directions + Brahmasthan) laid over the drawing.
 * Same construction as roomZone, the backend and ZoneMap: rotate so north is
 * up, split the rotated plot's bounding box into thirds, rotate back.
 */
export function zoneGrid(plan: EditorPlan): {
  lines: [Point, Point][];
  cells: ZoneCell[];
} {
  const t = (plan.northAngleDeg * Math.PI) / 180;
  const rot = (p: Point): Point => ({
    x: p.x * Math.cos(t) - p.y * Math.sin(t),
    y: p.x * Math.sin(t) + p.y * Math.cos(t),
  });
  const unrot = (p: Point): Point => ({
    x: p.x * Math.cos(t) + p.y * Math.sin(t),
    y: -p.x * Math.sin(t) + p.y * Math.cos(t),
  });
  const b = bbox(
    [
      { x: 0, y: 0 },
      { x: plan.width, y: 0 },
      { x: plan.width, y: plan.depth },
      { x: 0, y: plan.depth },
    ].map(rot),
  );
  const w = (b.maxX - b.minX) / 3;
  const h = (b.maxY - b.minY) / 3;

  const lines: [Point, Point][] = [];
  for (const k of [1, 2]) {
    lines.push([
      unrot({ x: b.minX + k * w, y: b.minY }),
      unrot({ x: b.minX + k * w, y: b.maxY }),
    ]);
    lines.push([
      unrot({ x: b.minX, y: b.minY + k * h }),
      unrot({ x: b.maxX, y: b.minY + k * h }),
    ]);
  }

  const cells: ZoneCell[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x0 = b.minX + col * w;
      const y0 = b.minY + row * h;
      const polygon = [
        { x: x0, y: y0 },
        { x: x0 + w, y: y0 },
        { x: x0 + w, y: y0 + h },
        { x: x0, y: y0 + h },
      ].map(unrot);
      // Label the part of the zone that lies on the plot, pushed a little
      // towards the plot edge so it sits clear of room names.
      const visible = clipToPlot(polygon, plan.width, plan.depth);
      const area = polygonArea(visible);
      let label: Point | null = null;
      if (area > plan.width * plan.depth * 0.002) {
        const c = polygonCentroid(visible);
        const mid = { x: plan.width / 2, y: plan.depth / 2 };
        const pushed =
          row === 1 && col === 1
            ? c
            : { x: c.x + (c.x - mid.x) * 0.2, y: c.y + (c.y - mid.y) * 0.2 };
        // Keep the label pill clear of the walls (and the wall labels outside them).
        const m = Math.min(plan.width, plan.depth) * 0.08;
        label = {
          x: Math.min(Math.max(pushed.x, m), plan.width - m),
          y: Math.min(Math.max(pushed.y, m), plan.depth - m),
        };
      }
      cells.push({ zone: ZONE_GRID[row][col], label, polygon });
    }
  }
  return { lines, cells };
}

/** Sutherland–Hodgman: a convex polygon clipped to the plot rectangle. */
function clipToPlot(poly: Point[], width: number, depth: number): Point[] {
  const edges: [(p: Point) => boolean, (a: Point, b: Point) => Point][] = [
    [p => p.x >= 0, (a, b) => lerp(a, b, (0 - a.x) / (b.x - a.x))],
    [p => p.x <= width, (a, b) => lerp(a, b, (width - a.x) / (b.x - a.x))],
    [p => p.y >= 0, (a, b) => lerp(a, b, (0 - a.y) / (b.y - a.y))],
    [p => p.y <= depth, (a, b) => lerp(a, b, (depth - a.y) / (b.y - a.y))],
  ];
  let out = poly;
  for (const [inside, cross] of edges) {
    const input = out;
    out = [];
    input.forEach((cur, i) => {
      const prev = input[(i + input.length - 1) % input.length];
      if (inside(cur)) {
        if (!inside(prev)) out.push(cross(prev, cur));
        out.push(cur);
      } else if (inside(prev)) {
        out.push(cross(prev, cur));
      }
    });
    if (out.length === 0) break;
  }
  return out;
}

const lerp = (a: Point, b: Point, t: number): Point => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

function polygonArea(poly: Point[]): number {
  let a = 0;
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    a += p.x * q.y - q.x * p.y;
  });
  return Math.abs(a) / 2;
}

function polygonCentroid(poly: Point[]): Point {
  let a = 0;
  let cx = 0;
  let cy = 0;
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const f = p.x * q.y - q.x * p.y;
    a += f;
    cx += (p.x + q.x) * f;
    cy += (p.y + q.y) * f;
  });
  if (Math.abs(a) < 1e-9) return poly[0] ?? { x: 0, y: 0 };
  return { x: cx / (3 * a), y: cy / (3 * a) };
}

// ---------------------------------------------------------------- room interiors

/**
 * A room after it was moved or resized: furniture moves with a moved room;
 * on a resize it stays put and is pulled back inside the new walls.
 */
export function withRoomChange(prev: EditorRoom, next: EditorRoom): EditorRoom {
  if (!prev.interior?.length) return next;
  const moved = prev.w === next.w && prev.h === next.h;
  const dx = moved ? next.x - prev.x : 0;
  const dy = moved ? next.y - prev.y : 0;
  return {
    ...next,
    interior: prev.interior.map(it => {
      const w = Math.min(it.rect.w, next.w);
      const h = Math.min(it.rect.h, next.h);
      return {
        ...it,
        rect: {
          w,
          h,
          x: round2(
            Math.min(Math.max(it.rect.x + dx, next.x), next.x + next.w - w),
          ),
          y: round2(
            Math.min(Math.max(it.rect.y + dy, next.y), next.y + next.h - h),
          ),
        },
      };
    }),
  };
}

/** The room as its own little "plot" for the interior editor (items become boxes). */
export function interiorPlan(room: EditorRoom, plan: EditorPlan): EditorPlan {
  return {
    unit: plan.unit,
    width: room.w,
    depth: room.h,
    northAngleDeg: plan.northAngleDeg,
    rooms: (room.interior ?? []).map(it => ({
      id: it.id,
      type: it.type,
      label:
        it.label ??
        it.type.charAt(0).toUpperCase() + it.type.slice(1).replace(/_/g, ' '),
      x: round2(it.rect.x - room.x),
      y: round2(it.rect.y - room.y),
      w: it.rect.w,
      h: it.rect.h,
      facingDeg: it.facingDeg ?? null,
    })),
    entrance: null,
    base: null,
    simplified: false,
    grid: plan.unit === 'ft' ? 0.5 : 0.1,
    minSize: plan.unit === 'ft' ? 0.5 : 0.1,
    context: { roomType: room.type, entranceSide: entranceSide(plan) },
  };
}

/** Side of the plot the main door is on (nearest plot edge), or null. */
export function entranceSide(plan: EditorPlan): Direction8 | null {
  const e = plan.entrance;
  if (!e) return null;
  const sides = sideDirections(plan.northAngleDeg);
  const gaps: [number, Direction8][] = [
    [plan.depth - e.y, sides.top],
    [plan.width - e.x, sides.right],
    [e.y, sides.bottom],
    [e.x, sides.left],
  ];
  return gaps.reduce((a, b) => (b[0] < a[0] ? b : a))[1];
}

/** Write the interior editor's boxes back onto the room. */
export function applyInterior(room: EditorRoom, sub: EditorPlan): EditorRoom {
  return {
    ...room,
    interior: sub.rooms.map(b => ({
      id: b.id,
      type: b.type,
      label: b.label.trim() || undefined,
      rect: {
        x: round2(b.x + room.x),
        y: round2(b.y + room.y),
        w: b.w,
        h: b.h,
      },
      facingDeg: b.facingDeg ?? null,
    })),
  };
}
