import React from 'react';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { colors, moduleColors } from '@/utils/theme';

const SIZE = 240;

/** Slide 1 — a floor plan with the Vastu zone grid. */
export function OnboardingPlan() {
  const g = moduleColors.vastu;
  return (
    <Svg width={SIZE} height={SIZE} viewBox="0 0 240 240">
      <Circle cx={120} cy={120} r={112} fill={g.light} />
      <Rect x={50} y={50} width={140} height={140} rx={6} fill={colors.surface} stroke={g.main} strokeWidth={3} />
      <G stroke={g.main} strokeOpacity={0.35} strokeDasharray="4 4">
        <Line x1={96.6} y1={50} x2={96.6} y2={190} />
        <Line x1={143.3} y1={50} x2={143.3} y2={190} />
        <Line x1={50} y1={96.6} x2={190} y2={96.6} />
        <Line x1={50} y1={143.3} x2={190} y2={143.3} />
      </G>
      <Rect x={143} y={50} width={47} height={47} fill={g.main} opacity={0.25} />
      <Rect x={143} y={143} width={47} height={47} fill={colors.accent} opacity={0.3} />
      <Rect x={50} y={143} width={47} height={47} fill={colors.primary} opacity={0.2} />
      <SvgText x={120} y={40} fontSize={14} fontWeight="700" fill={g.dark} textAnchor="middle">N</SvgText>
      <Path d="M120 14 l7 14 h-14 z" fill={g.dark} />
    </Svg>
  );
}

/** Slide 2 — kundali diamond with planets. */
export function OnboardingChart() {
  const a = moduleColors.astrology;
  return (
    <Svg width={SIZE} height={SIZE} viewBox="0 0 240 240">
      <Circle cx={120} cy={120} r={112} fill={a.light} />
      <Rect x={50} y={50} width={140} height={140} fill={colors.surface} stroke={a.main} strokeWidth={3} />
      <G stroke={a.main} strokeWidth={2}>
        <Line x1={50} y1={50} x2={190} y2={190} />
        <Line x1={190} y1={50} x2={50} y2={190} />
        <Path d="M120 50 L190 120 L120 190 L50 120 Z" fill="none" />
      </G>
      {[
        [120, 92, 'Su'],
        [86, 120, 'Mo'],
        [154, 120, 'Ju'],
        [120, 152, 'Sa'],
      ].map(([x, y, t]) => (
        <SvgText key={String(t)} x={Number(x)} y={Number(y)} fontSize={13} fontWeight="700" fill={a.dark} textAnchor="middle">
          {t}
        </SvgText>
      ))}
      <Circle cx={196} cy={56} r={10} fill={colors.gold} />
    </Svg>
  );
}

/** Slide 3 — palm and face scan. */
export function OnboardingScan() {
  const h = moduleColors.hastRekha;
  const s = moduleColors.samudrik;
  return (
    <Svg width={SIZE} height={SIZE} viewBox="0 0 240 240">
      <Circle cx={120} cy={120} r={112} fill={h.light} />
      <Path
        d="M92 186 C 76 160, 70 130, 74 104 L 78 74 C 79 66, 90 66, 90 75 L 90 104 L 92 58 C 93 49, 105 49, 105 58 L 105 102 L 108 52 C 109 43, 121 43, 121 52 L 120 102 L 124 60 C 125 51, 137 52, 136 61 L 134 110 L 146 96 C 152 89, 162 95, 157 103 L 138 140 C 132 156, 128 172, 128 186 Z"
        fill={colors.surface}
        stroke={h.main}
        strokeWidth={3}
      />
      <G stroke={h.main} strokeWidth={2} fill="none" strokeLinecap="round">
        <Path d="M84 116 C 98 122, 112 120, 126 112" />
        <Path d="M82 136 C 98 134, 112 138, 128 130" />
        <Path d="M96 112 C 92 136, 96 160, 104 178" />
      </G>
      <Rect x={150} y={36} width={56} height={56} rx={14} fill="none" stroke={s.main} strokeWidth={3} strokeDasharray="10 8" />
      <Circle cx={178} cy={64} r={14} fill={s.light} stroke={s.main} strokeWidth={2} />
    </Svg>
  );
}
