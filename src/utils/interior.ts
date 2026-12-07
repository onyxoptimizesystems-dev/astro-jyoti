import type { Direction8, PlanModel } from '@/services/api/modules/vastu/types';
import rulesJson from '@/data/vastu/interior-rules.json';
import {
  DIRECTION_NAMES,
  directionOf,
  EditorPlan,
  EditorRoom,
  fromModel,
  interiorPlan,
  footprint,
  RoomKind,
  roomZone,
  sideDirections,
} from './planEditor';

/**
 * Room interiors: furniture and fittings placed inside one room, each room
 * treated as its own small Vastu mandala (3 × 3 grid of the room).
 *
 * The live hints use data/vastu/interior-rules.json, exported from the backend
 * seeds (astro-backend: npm run export:vastu-app). The backend stays the source
 * of truth for the report; re-run the export after changing the rules.
 */

export type Zone = Direction8 | 'C';
type FacingMeaning = 'head' | 'person' | 'door';

interface InteriorKind extends RoomKind {
  /** What the facing arrow means for this item; absent = no facing. */
  facing?: FacingMeaning;
}

/** Interior item catalog. Sizes are typical, in feet (w × h on the drawing). */
const ITEMS: InteriorKind[] = [
  {
    type: 'bed',
    label: 'Bed',
    group: 'Bedroom',
    size: [6, 6.5],
    facing: 'head',
  },
  { type: 'wardrobe', label: 'Wardrobe', group: 'Bedroom', size: [5, 2] },
  {
    type: 'dressing_mirror',
    label: 'Mirror',
    group: 'Bedroom',
    size: [3, 0.5],
  },
  {
    type: 'study_desk',
    label: 'Study desk',
    group: 'Bedroom',
    size: [4, 2],
    facing: 'person',
  },
  {
    type: 'sofa',
    label: 'Sofa',
    group: 'Living & dining',
    size: [7, 3],
    facing: 'person',
  },
  {
    type: 'tv_unit',
    label: 'TV unit',
    group: 'Living & dining',
    size: [5, 1.5],
  },
  {
    type: 'dining_table',
    label: 'Dining table',
    group: 'Living & dining',
    size: [6, 3.5],
  },
  {
    type: 'cooking_stove',
    label: 'Stove',
    group: 'Kitchen',
    size: [3, 2],
    facing: 'person',
  },
  { type: 'kitchen_sink', label: 'Sink', group: 'Kitchen', size: [3, 2] },
  { type: 'refrigerator', label: 'Fridge', group: 'Kitchen', size: [2.5, 2.5] },
  {
    type: 'water_purifier',
    label: 'Water purifier',
    group: 'Kitchen',
    size: [1, 1],
  },
  {
    type: 'toilet_seat',
    label: 'Toilet seat',
    group: 'Bathroom',
    size: [1.5, 2.5],
    facing: 'person',
  },
  { type: 'shower', label: 'Shower', group: 'Bathroom', size: [3, 3] },
  {
    type: 'wash_basin',
    label: 'Wash basin',
    group: 'Bathroom',
    size: [2, 1.5],
  },
  { type: 'geyser', label: 'Geyser', group: 'Bathroom', size: [1.5, 1] },
  {
    type: 'washing_machine',
    label: 'Washing machine',
    group: 'Bathroom',
    size: [2, 2],
  },
  {
    type: 'mandir',
    label: 'Mandir',
    group: 'Prayer & money',
    size: [2, 1.5],
    facing: 'person',
  },
  {
    type: 'cash_locker',
    label: 'Locker / safe',
    group: 'Prayer & money',
    size: [2, 2],
    facing: 'door',
  },
  {
    type: 'office_desk',
    label: 'Office desk',
    group: 'Work',
    size: [5, 2.5],
    facing: 'person',
  },
  {
    type: 'cash_counter',
    label: 'Cash counter',
    group: 'Work',
    size: [5, 2],
    facing: 'person',
  },
  {
    type: 'weighing_scale',
    label: 'Weighing scale',
    group: 'Work',
    size: [1.5, 1.5],
  },
  { type: 'showcase', label: 'Showcase', group: 'Work', size: [4, 1.5] },
  { type: 'wall_clock', label: 'Wall clock', group: 'Walls', size: [1, 0.3] },
  {
    type: 'ancestor_photo',
    label: 'Ancestor photo',
    group: 'Walls',
    size: [1.5, 0.3],
  },
];

/** Which catalog groups suit each room type (shown first as "Suggested"). */
const SUGGESTED: Record<string, string[]> = {
  master_bedroom: ['Bedroom', 'Prayer & money'],
  bedroom: ['Bedroom'],
  children_bedroom: ['Bedroom'],
  guest_room: ['Bedroom'],
  study: ['Bedroom'],
  living_room: ['Living & dining'],
  dining: ['Living & dining'],
  kitchen: ['Kitchen'],
  pantry: ['Kitchen'],
  toilet: ['Bathroom'],
  bathroom: ['Bathroom'],
  utility: ['Bathroom'],
  pooja_room: ['Prayer & money'],
  cash_room: ['Prayer & money', 'Work'],
  owner_cabin: ['Work', 'Prayer & money'],
  reception: ['Work'],
  shop: ['Work', 'Prayer & money'],
  admin_office: ['Work'],
  security_room: ['Work'],
};

/** Catalog for one room: items that suit the room first, under "Suggested for …". */
export function interiorKinds(roomType: string, roomLabel: string): RoomKind[] {
  const groups = SUGGESTED[roomType] ?? [];
  const suggested = ITEMS.filter(k => groups.includes(k.group)).map(k => ({
    ...k,
    group: `Suggested for ${roomLabel}`,
  }));
  return [...suggested, ...ITEMS.filter(k => !groups.includes(k.group))];
}

export const interiorKind = (type: string) => ITEMS.find(k => k.type === type);

export const FACING_LABEL: Record<FacingMeaning, string> = {
  head: 'Head points',
  person: 'You face',
  door: 'Door opens',
};

// ---------------------------------------------------------------- live checks

type Effect = 'good' | 'bad';

/** Every key present must match (AND), like the backend rule condition. */
interface InteriorWhen {
  zone?: string[];
  facing?: string[];
  wall?: string[];
  near?: string;
  roomType?: string[];
  entranceSide?: string[];
}

interface InteriorRule {
  code: string;
  type: string;
  when: InteriorWhen;
  effect: Effect;
  severity: number;
  priority: number;
  conflictKey: string;
  text: string;
  textHi: string | null;
  page: number | 'general';
}

const INTERIOR_RULES = rulesJson as InteriorRule[];

/** Same tolerances as the backend (feet; ×0.3 for metres). */
const WALL_TOUCH_FT = 0.75;
const NEAR_FT = 2;

export interface ItemFacts {
  zone: Zone;
  facing: Direction8 | null;
  againstWall: Direction8 | null;
  nearTypes: string[];
  /** Type of the room the item is in, and the side of the plan's main door. */
  roomType: string | null;
  entranceSide: Direction8 | null;
}

/** Facts for one item, from the interior editor's sub-plan (the room as the plot). */
export function itemFacts(item: EditorRoom, room: EditorPlan): ItemFacts {
  const scale = room.unit === 'm' ? 0.3 : 1;
  const z = roomZone(item, room);
  const facing =
    item.facingDeg == null || !interiorKind(item.type)?.facing
      ? null
      : directionOf(
          {
            x: Math.sin((item.facingDeg * Math.PI) / 180),
            y: Math.cos((item.facingDeg * Math.PI) / 180),
          },
          room.northAngleDeg,
        );
  const sides = sideDirections(room.northAngleDeg);
  const f = footprint(item);
  const gaps: [number, Direction8][] = [
    [room.depth - (f.y + f.h), sides.top],
    [room.width - (f.x + f.w), sides.right],
    [f.y, sides.bottom],
    [f.x, sides.left],
  ];
  const [gap, side] = gaps.reduce((a, b) => (b[0] < a[0] ? b : a));
  const nearTypes = room.rooms
    .filter(o => o.id !== item.id)
    .filter(other => {
      const o = footprint(other);
      const dx = Math.max(0, o.x - (f.x + f.w), f.x - (o.x + o.w));
      const dy = Math.max(0, o.y - (f.y + f.h), f.y - (o.y + o.h));
      return Math.hypot(dx, dy) <= NEAR_FT * scale;
    })
    .map(o => o.type);
  return {
    zone: z === 'Centre' ? 'C' : z,
    facing,
    againstWall: gap <= WALL_TOUCH_FT * scale ? side : null,
    nearTypes,
    roomType: room.context?.roomType ?? null,
    entranceSide: room.context?.entranceSide ?? null,
  };
}

export interface ItemCheck {
  effect: Effect;
  text: string;
  textHi?: string | null;
  page?: number | 'general';
}

const matches = (w: InteriorWhen, f: ItemFacts) =>
  (!w.zone || w.zone.includes(f.zone)) &&
  (!w.facing || (!!f.facing && w.facing.includes(f.facing))) &&
  (!w.wall || (!!f.againstWall && w.wall.includes(f.againstWall))) &&
  (!w.near || f.nearTypes.includes(w.near)) &&
  (!w.roomType || (!!f.roomType && w.roomType.includes(f.roomType))) &&
  (!w.entranceSide ||
    (!!f.entranceSide && w.entranceSide.includes(f.entranceSide)));

/**
 * Vastu checks that apply to this item where it is now. Same conflict rule as
 * the backend engine: per conflictKey the highest priority wins, then severity.
 */
export function checkItem(
  item: EditorRoom,
  room: EditorPlan,
): { facts: ItemFacts; checks: ItemCheck[] } {
  const facts = itemFacts(item, room);
  const winners = new Map<string, InteriorRule>();
  for (const rule of INTERIOR_RULES) {
    if (rule.type !== item.type || !matches(rule.when, facts)) continue;
    const cur = winners.get(rule.conflictKey);
    if (
      !cur ||
      rule.priority > cur.priority ||
      (rule.priority === cur.priority && rule.severity > cur.severity)
    ) {
      winners.set(rule.conflictKey, rule);
    }
  }
  const checks = [...winners.values()].map(
    ({ effect, text, textHi, page }) => ({ effect, text, textHi, page }),
  );
  return { facts, checks };
}

/** Overall tone of an item for the drawing: any defect → bad, else any good → good. */
export const itemTone = (checks: ItemCheck[]): 'good' | 'bad' | undefined =>
  checks.some(c => c.effect === 'bad')
    ? 'bad'
    : checks.some(c => c.effect === 'good')
    ? 'good'
    : undefined;

export const zoneName = (z: Zone) =>
  z === 'C' ? 'centre' : DIRECTION_NAMES[z].toLowerCase();

/**
 * Interior checks for a whole saved floor, shaped like report findings.
 * Used by demo mode (the real report comes from the backend rule engine).
 */
export function interiorFindings(model: PlanModel): {
  defects: { subjectId: string; subjectLabel: string; messageEn: string }[];
  strengths: { subjectId: string; subjectLabel: string; messageEn: string }[];
} {
  const plan = fromModel(model);
  const defects: {
    subjectId: string;
    subjectLabel: string;
    messageEn: string;
  }[] = [];
  const strengths: typeof defects = [];
  for (const room of plan.rooms) {
    if (!room.interior?.length) continue;
    const sub = interiorPlan(room, plan);
    for (const item of sub.rooms) {
      const subject = {
        subjectId: `${room.id}/${item.id}`,
        subjectLabel: `${item.label} · ${room.label}`,
      };
      for (const c of checkItem(item, sub).checks) {
        (c.effect === 'bad' ? defects : strengths).push({
          ...subject,
          messageEn: c.text,
        });
      }
    }
  }
  return { defects, strengths };
}
