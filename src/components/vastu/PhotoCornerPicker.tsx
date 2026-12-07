import React, { useState } from 'react';
import { GestureResponderEvent, Image, LayoutChangeEvent, Pressable, StyleSheet } from 'react-native';
import Svg, { Circle, Polygon, Text as SvgText } from 'react-native-svg';
import type { Point } from '@/services/api/modules/vastu';
import { colors, radius } from '@/utils/theme';

interface PhotoCornerPickerProps {
  uri: string | null;
  /** Image width ÷ height. */
  aspect: number;
  /** Tapped corners, in the shown image's coordinates (points). */
  corners: Point[];
  onTap: (p: Point, shown: { width: number; height: number }) => void;
  color?: string;
}

const MARKER = 11;

/** The plan photo; each tap marks the next plot corner (top-left → clockwise). */
export function PhotoCornerPicker({ uri, aspect, corners, onTap, color = colors.primary }: PhotoCornerPickerProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const onLayout = (e: LayoutChangeEvent) =>
    setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height });
  const tap = (e: GestureResponderEvent) => {
    if (corners.length >= 4 || !size.width) return;
    onTap({ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY }, size);
  };

  return (
    <Pressable
      onPress={tap}
      onLayout={onLayout}
      style={[styles.frame, { aspectRatio: aspect }]}
      accessibilityRole="button"
      accessibilityLabel={`Plan photo. ${corners.length} of 4 corners marked`}
    >
      {uri ? <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="stretch" /> : null}
      {size.width > 0 && (
        <Svg width={size.width} height={size.height} style={StyleSheet.absoluteFill} pointerEvents="none">
          {corners.length > 1 && (
            <Polygon
              points={corners.map(p => `${p.x},${p.y}`).join(' ')}
              fill={corners.length === 4 ? color : 'none'}
              fillOpacity={0.15}
              stroke={color}
              strokeWidth={2}
            />
          )}
          {corners.map((p, i) => (
            <React.Fragment key={i}>
              <Circle cx={p.x} cy={p.y} r={MARKER} fill={color} stroke={colors.surface} strokeWidth={2} />
              <SvgText x={p.x} y={p.y + 4} fontSize={11} fontWeight="700" fill={colors.surface} textAnchor="middle">
                {i + 1}
              </SvgText>
            </React.Fragment>
          ))}
        </Svg>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
});
