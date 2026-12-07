import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Polygon, Text as SvgText } from 'react-native-svg';
import { AppText, Input, SegmentedControl } from '@/components/common';
import { colors, spacing } from '@/utils/theme';
import {
  invalidSides,
  parseSide,
  plotAreaText,
  PlotSide,
  PlotSizeDraft,
  toPlotDimensions,
} from '@/utils/vastu';

interface PlotSizeInputProps {
  value: PlotSizeDraft;
  onChange: (value: PlotSizeDraft) => void;
  color?: string;
}

const UNITS = [
  { value: 'ft', label: 'Feet' },
  { value: 'm', label: 'Metres' },
] as const;

const BOX = 116;

/**
 * Plot side lengths laid out around a sketch of the plot (north on top):
 * north 30′, west 40′ and so on. The sketch follows the numbers roughly so
 * a narrow front or a wide back is easy to spot.
 */
export function PlotSizeInput({ value, onChange, color = colors.primary }: PlotSizeInputProps) {
  const bad = invalidSides(value);
  const set = (side: PlotSide) => (text: string) => onChange({ ...value, [side]: text });
  const unit = value.unit === 'ft' ? 'ft' : 'm';

  const field = (side: PlotSide, label: string) => (
    <View style={styles.field}>
      <Input
        label={label}
        value={value[side]}
        onChangeText={set(side)}
        keyboardType="decimal-pad"
        placeholder={unit}
        maxLength={7}
        error={bad.includes(side) ? '1 – 10000' : undefined}
        accessibilityLabel={`${label} side in ${value.unit === 'ft' ? 'feet' : 'metres'}`}
      />
    </View>
  );

  const dims = toPlotDimensions(value);
  const area = dims ? plotAreaText(dims) : null;

  return (
    <View style={styles.root}>
      <SegmentedControl
        segments={UNITS}
        value={value.unit}
        onChange={u => onChange({ ...value, unit: u })}
        color={color}
      />
      <View style={styles.centre}>{field('north', 'North')}</View>
      <View style={styles.middle}>
        {field('west', 'West')}
        <PlotSketch draft={value} color={color} />
        {field('east', 'East')}
      </View>
      <View style={styles.centre}>{field('south', 'South')}</View>
      <AppText variant="small" color={colors.textMuted} align="center">
        {area ?? 'Enter the sides you know — measure along each boundary wall'}
      </AppText>
    </View>
  );
}

/** Quadrilateral scaled from the four sides; missing sides copy their opposite. */
function PlotSketch({ draft, color }: { draft: PlotSizeDraft; color: string }) {
  const num = (s: PlotSide) => {
    const v = parseSide(draft[s]);
    return typeof v === 'number' ? v : undefined;
  };
  const n = num('north') ?? num('south') ?? 1;
  const s = num('south') ?? n;
  const w = num('west') ?? num('east') ?? n;
  const e = num('east') ?? w;
  const pad = 14;
  const longest = Math.max(n, s, w, e);
  const k = (BOX - pad * 2) / longest;
  const cx = BOX / 2;
  // Centre the shape vertically when it is wider than it is deep.
  const top = pad + ((longest - Math.max(w, e)) * k) / 2;
  const pts = [
    [cx - (n * k) / 2, top],
    [cx + (n * k) / 2, top],
    [cx + (s * k) / 2, top + e * k],
    [cx - (s * k) / 2, top + w * k],
  ]
    .map(p => p.join(','))
    .join(' ');

  return (
    <Svg width={BOX} height={BOX} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Polygon points={pts} fill={`${color}1A`} stroke={color} strokeWidth={2} strokeDasharray="6 4" />
      <SvgText x={cx} y={10} fontSize={10} fontWeight="700" fill={color} textAnchor="middle">
        N ↑
      </SvgText>
    </Svg>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.md },
  centre: { alignItems: 'center' },
  middle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  field: { width: 96 },
});
