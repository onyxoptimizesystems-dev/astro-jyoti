import type {
  Cardinal,
  Direction8,
  PlotCorner,
  PlotDetails,
  PlotShape,
  SiteDetails,
  StairDetails,
} from '@/services/api/modules/vastu/types';

type NN<T> = NonNullable<T>;
import options from '@/data/vastu/options.json';

/**
 * Questions from Saral Vastu Shastra that the drawing cannot answer. The option
 * values come from the backend (data/vastu/options.json); labels live here.
 */
export type QuestionSection = 'shape' | 'land' | 'building';

export interface Option<T extends string = string> {
  value: T;
  label: string;
}

const opt = <T extends string>(
  values: readonly string[],
  labels: Record<string, string>,
): Option<T>[] => values.map(v => ({ value: v as T, label: labels[v] ?? v }));

export const DIR8: Option<Direction8>[] = opt(
  ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
  {
    N: 'North',
    NE: 'North-east',
    E: 'East',
    SE: 'South-east',
    S: 'South',
    SW: 'South-west',
    W: 'West',
    NW: 'North-west',
  },
);

export const CARDINAL_OPTS = DIR8.filter(o =>
  (options.cardinals as string[]).includes(o.value),
) as Option<Cardinal>[];
export const CORNER_OPTS = DIR8.filter(o =>
  (options.plotCorners as string[]).includes(o.value),
) as Option<PlotCorner>[];
export const HIGH_OPTS: Option<Direction8 | 'C'>[] = [
  ...DIR8,
  { value: 'C', label: 'Middle' },
];

export const SHAPE_OPTS: Option<PlotShape>[] = opt(options.plotShapes, {
  square: 'Square',
  rectangle: 'Rectangle',
  irregular: 'Irregular',
  gaumukhi: 'Narrow front, wide back',
  shermukhi: 'Wide front, narrow back',
  circle: 'Circle',
  hexagon: 'Hexagon',
  octagon: 'Octagon / many sides',
  oval: 'Oval',
  triangle: 'Triangle',
  chariot: 'Chariot',
  double_chariot: 'Hour-glass',
  t_shape: 'T-shape',
  stepped: 'Stepped corners',
  hand_fan: 'Hand-fan',
  bow: 'Bow',
  semicircle: 'Semicircle',
  drum: 'Drum',
  tabla: 'Tabla',
});

export const SOIL_OPTS = opt<NN<SiteDetails['soilColour']>>(
  options.soilColours,
  { white: 'White', red: 'Red', green: 'Green', black: 'Black' },
);
export const PIT_OPTS = opt<NN<SiteDetails['pitRefill']>>(options.pitRefill, {
  less: 'Soil fell short',
  equal: 'Just filled',
  more: 'Soil left over',
});
export const WATER_OPTS = opt<NN<SiteDetails['waterPit']>>(options.waterPit, {
  remains: 'Water still there',
  dry: 'Dried up',
  cracked: 'Soil cracked',
});

const FIND_LABELS: Record<string, string> = {
  termites: 'Termites',
  husk: 'Husk',
  snake_eggs: 'Snake eggs',
  cowries: 'Cowries',
  torn_cloth: 'Torn cloth',
  charcoal: 'Charcoal',
  potsherds: 'Broken pottery',
  iron: 'Iron',
  bones: 'Bones',
  skull: 'Skull',
  hair: 'Hair',
  cow_horn: 'Cow horn',
  conch: 'Conch',
  shell: 'Shells',
  tortoise: 'Tortoise',
  stone: 'Stone',
  brick: 'Bricks',
  coins: 'Coins',
  copper: 'Copper',
};
export const GOOD_FIND_OPTS = opt(options.goodFinds, FIND_LABELS);
export const BAD_FIND_OPTS = opt(options.badFinds, FIND_LABELS);

export const SURROUNDING_OPTS = opt(options.surroundings, {
  cremation_ground: 'Cremation ground nearby',
  garbage_front: 'Garbage in front',
  dirty_water: 'Stagnant dirty water',
  high_ground_front: 'High ground in front of the door',
  door_vedh: 'Pole / tree / door right in front',
  tall_building_vedh: 'Tall building facing the house',
  pits_thorns_termites: 'Pits, thorns or termite mounds',
});

export const CLIMB_OPTS = opt<NN<StairDetails['climb']>>(options.stairClimbs, {
  E_TO_W: 'East → west',
  N_TO_S: 'North → south',
  W_TO_E: 'West → east',
  S_TO_N: 'South → north',
});
export const TURN_OPTS = opt<NN<StairDetails['turn']>>(options.stairTurns, {
  clockwise: 'Turns right',
  anticlockwise: 'Turns left',
  straight: 'Straight',
});
export const UNDER_OPTS = opt(options.underStairs, {
  nothing: 'Nothing',
  store: 'Store',
  bathroom: 'Bathroom',
  toilet: 'Toilet',
  pooja: 'Mandir',
  bedroom: 'Bedroom',
  living: 'Sitting area',
});

export const YES_NO: Option<'yes' | 'no'>[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];
export const toYesNo = (b: boolean | null | undefined) =>
  b == null ? null : b ? 'yes' : 'no';
export const fromYesNo = (v: 'yes' | 'no') => v === 'yes';

/** Toggle a value in a multi-select list. */
export const toggle = <T>(list: T[] | undefined, v: T): T[] =>
  (list ?? []).includes(v)
    ? (list ?? []).filter(x => x !== v)
    : [...(list ?? []), v];

/** How many questions in a section have an answer, for the review screen. */
export function answeredCount(
  section: QuestionSection,
  d: PlotDetails | undefined,
): [number, number] {
  const has = (v: unknown) => (Array.isArray(v) ? v.length > 0 : v != null);
  const s = d?.site;
  const b = d?.building;
  const st = b?.stairs;
  const fields: unknown[] =
    section === 'shape'
      ? [
          d?.declaredShape,
          d?.roadSides,
          d?.highSides,
          d?.lowSides ?? (d?.slopeTowards ? [d.slopeTowards] : undefined),
          d?.extendedCorners,
          d?.cutCorners,
        ]
      : section === 'land'
      ? [s?.soilColour, s?.pitRefill, s?.waterPit, s?.finds, s?.surroundings]
      : [
          b?.doorSides,
          b?.doorCount,
          b?.windowCount,
          b?.bigWindowsSouthWest,
          st?.climb,
          st?.turn,
          st?.steps,
          st?.under,
        ];
  return [fields.filter(has).length, fields.length];
}

export const SECTION_TITLES: Record<
  QuestionSection,
  { title: string; titleHi: string; subtitle: string }
> = {
  shape: {
    title: 'Plot shape & slope',
    titleHi: 'भूखंड आकृति व ढलान',
    subtitle: 'Shape, roads, high and low sides, corners',
  },
  land: {
    title: 'Site & land',
    titleHi: 'भूमि परीक्षा',
    subtitle: 'Soil tests, what was found digging, surroundings',
  },
  building: {
    title: 'Doors & stairs',
    titleHi: 'द्वार व सीढ़ियां',
    subtitle: 'Outside doors, windows and the staircase',
  },
};
