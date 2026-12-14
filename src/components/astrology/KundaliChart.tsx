import React from 'react';
import { View } from 'react-native';
import Svg, { G, Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import type {
  ChartPlacement,
  ChartView,
} from '@/services/api/modules/astrology';
import { ChartMarks, RETROGRADE_SYMBOL } from '@/utils/kundaliCharts';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, moduleColors } from '@/utils/theme';
import { grahaCode } from '@/utils/vedicNames';

interface KundaliChartProps {
  chart: Pick<ChartView, 'houseSigns' | 'placements'>;
  /** Label over house 1, e.g. LAGNA or CHANDRA. */
  firstHouseLabel?: string;
  size?: number;
  /**
   * Degree and status symbols per graha, for charts drawn from D1 positions; with an "As"
   * entry the lagna is drawn as "La" in house 1. Without marks only retrograde (*) is shown.
   */
  marks?: ChartMarks;
  /** Hindi draws the graha codes as सू, चं … */
  lang?: KundaliLang;
}

/** Text sizes: roomy houses use the larger planet font, crowded ones the smaller. */
const FONT = {
  planet: 15,
  planetCrowded: 13,
  degree: 9,
  sign: 13,
  label: 10,
  /** Above this many grahas a house switches to the crowded size. */
  crowdedFrom: 4,
};
const LINE = { normal: 18, crowded: 15 };
/** Extra height per entry in Hindi: matras hang below the letter, onto the next degree. */
const MATRA = { normal: 5, crowded: 3 };
/** Rough glyph width as a share of the font size, to keep labels off the border. */
const CHAR_WIDTH = 0.62;
/** Gap kept between a label and the chart border, px. */
const EDGE = 4;
/** The house-1 label sits near the top tip of its diamond, clear of the grahas below. */
const FIRST_HOUSE_LABEL_Y = 0.11;

/**
 * North Indian chart. Houses are fixed (1 at the top diamond, counter-clockwise);
 * signs rotate with the lagna. Positions are fractions of the square.
 */
const HOUSE_CENTRES: [number, number][] = [
  [0.5, 0.27], // 1 — a little low, under the house-1 label
  [0.25, 0.085], // 2
  [0.1, 0.25], // 3
  [0.25, 0.5], // 4
  [0.1, 0.75], // 5
  [0.25, 0.915], // 6
  [0.5, 0.75], // 7
  [0.75, 0.915], // 8
  [0.9, 0.75], // 9
  [0.75, 0.5], // 10
  [0.9, 0.25], // 11
  [0.75, 0.085], // 12
];

/**
 * Where each house's sign number sits: in the house's own corner nearest the chart centre
 * (the inner vertex of a triangle, the inner tip of a diamond), so it never spills into a
 * neighbouring house.
 */
const SIGN_POSITIONS: [number, number][] = [
  [0.5, 0.44], // 1 — bottom tip of the top diamond
  [0.25, 0.19], // 2
  [0.19, 0.25], // 3
  [0.44, 0.5], // 4 — right tip of the left diamond
  [0.19, 0.75], // 5
  [0.25, 0.81], // 6
  [0.5, 0.56], // 7 — top tip of the bottom diamond
  [0.75, 0.81], // 8
  [0.81, 0.75], // 9
  [0.56, 0.5], // 10 — left tip of the right diamond
  [0.81, 0.25], // 11
  [0.75, 0.19], // 12
];

export function KundaliChart({
  chart,
  firstHouseLabel = 'LAGNA',
  size = 320,
  marks,
  lang = 'en',
}: KundaliChartProps) {
  const a = moduleColors.astrology;
  const s = size;
  const { houseSigns } = chart;
  const byHouse = new Map<number, ChartPlacement[]>();
  const placements = chart.placements.filter(p => p.code !== 'As');
  // The lagna itself sits in house 1, first, when its degree is known.
  if (marks?.As) {
    placements.unshift({
      code: 'As',
      sign: houseSigns[0],
      house: 1,
      retrograde: false,
    });
  }
  placements.forEach(p =>
    byHouse.set(p.house, [...(byHouse.get(p.house) ?? []), p]),
  );

  return (
    <View
      accessibilityLabel={bi(
        lang,
        `North Indian chart, ${firstHouseLabel.toLowerCase()} in house 1`,
        `उत्तर भारतीय कुंडली, भाव 1 में ${firstHouseLabel}`,
      )}
    >
      <Svg width={s} height={s}>
        <Rect
          x={1}
          y={1}
          width={s - 2}
          height={s - 2}
          fill={colors.surface}
          stroke={a.main}
          strokeWidth={2}
        />
        <G stroke={a.main} strokeWidth={1.5}>
          <Line x1={0} y1={0} x2={s} y2={s} />
          <Line x1={s} y1={0} x2={0} y2={s} />
        </G>
        <Polygon
          points={`${s / 2},1 ${s - 1},${s / 2} ${s / 2},${s - 1} 1,${s / 2}`}
          fill="none"
          stroke={a.main}
          strokeWidth={1.5}
        />
        {/* Lagna highlight */}
        <Polygon
          points={`${s / 2},1 ${s * 0.75},${s / 4} ${s / 2},${s / 2} ${s / 4},${
            s / 4
          }`}
          fill={a.light}
          opacity={0.6}
        />

        {HOUSE_CENTRES.map((centre, i) => {
          const [sx, sy] = SIGN_POSITIONS[i];
          const list = byHouse.get(i + 1) ?? [];
          return (
            <G key={i}>
              <SvgText
                x={sx * s}
                y={sy * s + 5}
                fontSize={FONT.sign}
                fontWeight="700"
                fill={colors.textSecondary}
                textAnchor="middle"
              >
                {houseSigns[i]}
              </SvgText>
              {list.map((p, j) => {
                const crowded = list.length >= FONT.crowdedFrom;
                const fontSize = crowded ? FONT.planetCrowded : FONT.planet;
                const mark = marks?.[p.code];
                // With a degree above each name, every entry needs more height.
                const line = mark
                  ? fontSize +
                    FONT.degree +
                    (lang === 'hi'
                      ? crowded
                        ? MATRA.crowded
                        : MATRA.normal
                      : 0)
                  : crowded
                  ? LINE.crowded
                  : LINE.normal;
                const label =
                  (p.code === 'As' && lang === 'en'
                    ? 'La'
                    : grahaCode(p.code, lang)) +
                  (mark?.symbols ?? (p.retrograde ? RETROGRADE_SYMBOL : ''));
                // Keep the label inside the square (side houses sit near the edge).
                const half = (label.length * fontSize * CHAR_WIDTH) / 2;
                const x = Math.min(
                  Math.max(centre[0] * s, half + EDGE),
                  s - half - EDGE,
                );
                const nameY =
                  centre[1] * s +
                  (j - (list.length - 1) / 2) * line +
                  fontSize / 2 +
                  (mark ? FONT.degree / 2 : 0) -
                  1;
                const fill =
                  p.code === 'As'
                    ? colors.accentDark
                    : p.retrograde
                    ? colors.danger
                    : a.dark;
                return (
                  <G key={p.code}>
                    {mark && (
                      <SvgText
                        x={x}
                        y={nameY - fontSize + 1}
                        fontSize={FONT.degree}
                        fontWeight="700"
                        fill={fill}
                        textAnchor="middle"
                      >
                        {mark.degree}
                      </SvgText>
                    )}
                    <SvgText
                      x={x}
                      y={nameY}
                      fontSize={fontSize}
                      fontWeight="800"
                      fill={fill}
                      textAnchor="middle"
                    >
                      {label}
                    </SvgText>
                  </G>
                );
              })}
            </G>
          );
        })}
        <SvgText
          x={s / 2}
          y={s * FIRST_HOUSE_LABEL_Y}
          fontSize={FONT.label}
          fontWeight="800"
          fill={colors.accentDark}
          textAnchor="middle"
        >
          {firstHouseLabel}
        </SvgText>
      </Svg>
    </View>
  );
}
