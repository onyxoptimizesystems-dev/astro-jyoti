import React, { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

interface GradientBackgroundProps {
  from: string;
  to: string;
  /** Diagonal by default. */
  vertical?: boolean;
}

/**
 * Absolute-fill gradient drawn with SVG (no extra native gradient library).
 * The SVG is sized from the parent's live layout, so it follows content that
 * grows after data loads; the solid `from` colour shows until it is measured.
 */
export function GradientBackground({ from, to, vertical }: GradientBackgroundProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.width || height !== size.height) setSize({ width, height });
  };

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: from }]} onLayout={onLayout} pointerEvents="none">
      {size.width > 0 && (
        <Svg width={size.width} height={size.height}>
          <Defs>
            <LinearGradient id="bg" x1="0" y1="0" x2={vertical ? '0' : '1'} y2="1">
              <Stop offset="0" stopColor={from} />
              <Stop offset="1" stopColor={to} />
            </LinearGradient>
          </Defs>
          <Rect width={size.width} height={size.height} fill="url(#bg)" />
        </Svg>
      )}
    </View>
  );
}
