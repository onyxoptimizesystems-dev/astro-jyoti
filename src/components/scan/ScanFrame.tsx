import React, { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { AppText } from '@/components/common';
import { colors, radius, spacing } from '@/utils/theme';

interface ScanFrameProps {
  shape: 'face' | 'hand';
  color: string;
  /** Animate the scanning line (while "capturing"). */
  scanning?: boolean;
  hint?: string;
  size?: number;
  /** Live camera preview, drawn behind the guide. */
  background?: React.ReactNode;
  /** A captured photo to show instead of the live preview. */
  photoUri?: string | null;
  /** Centred content over the frame (e.g. a camera permission prompt). */
  overlay?: React.ReactNode;
}

const HAND_PATH =
  'M92 186 C 76 160, 70 130, 74 104 L 78 74 C 79 66, 90 66, 90 75 L 90 104 L 92 58 C 93 49, 105 49, 105 58 L 105 102 L 108 52 C 109 43, 121 43, 121 52 L 120 102 L 124 60 C 125 51, 137 52, 136 61 L 134 110 L 146 96 C 152 89, 162 95, 157 103 L 138 140 C 132 156, 128 172, 128 186 Z';

/**
 * Camera viewfinder with a face oval or hand outline guide and an animated
 * scan line. The camera preview (or the captured photo) sits behind the guide.
 */
export function ScanFrame({ shape, color, scanning, hint, size = 300, background, photoUri, overlay }: ScanFrameProps) {
  const y = useSharedValue(0);
  useEffect(() => {
    if (scanning) {
      y.value = 0;
      y.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) }), -1, true);
    } else {
      cancelAnimation(y);
      y.value = 0;
    }
    return () => cancelAnimation(y);
  }, [scanning, y]);

  const lineStyle = useAnimatedStyle(() => ({
    opacity: scanning ? 1 : 0,
    transform: [{ translateY: y.value * (size - 40) }],
  }));

  return (
    <View style={[styles.frame, { width: size, height: size * 1.15 }]}>
      {background && !photoUri && <View style={StyleSheet.absoluteFill}>{background}</View>}
      {photoUri && <Image source={{ uri: photoUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />}
      <Svg width={size} height={size * 1.15} viewBox="0 0 240 276">
        {shape === 'face' ? (
          <Ellipse cx={120} cy={130} rx={82} ry={108} fill="none" stroke={color} strokeWidth={3} strokeDasharray="10 8" />
        ) : (
          // Path spans x 70–162, y 43–186: centre it and keep it above the hint.
          <Path d={HAND_PATH} transform="translate(-37 -37) scale(1.35)" fill="none" stroke={color} strokeWidth={2.5} strokeDasharray="10 8" />
        )}
      </Svg>
      <Animated.View style={[styles.line, { backgroundColor: color }, lineStyle]} />
      {[styles.tl, styles.tr, styles.bl, styles.br].map((corner, i) => (
        <View key={i} style={[styles.corner, corner, { borderColor: color }]} />
      ))}
      {overlay && <View style={styles.overlay}>{overlay}</View>}
      {hint && (
        <View style={styles.hint}>
          <AppText variant="small" color={colors.textOnDark} align="center">
            {hint}
          </AppText>
        </View>
      )}
    </View>
  );
}

const C = 26;
const styles = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    borderRadius: radius.xl,
    backgroundColor: '#14102E',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: { position: 'absolute', top: 20, left: 24, right: 24, height: 2, borderRadius: 1 },
  corner: { position: 'absolute', width: C, height: C, borderColor: colors.accent },
  tl: { top: 14, left: 14, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 10 },
  tr: { top: 14, right: 14, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 10 },
  bl: { bottom: 14, left: 14, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 10 },
  br: { bottom: 14, right: 14, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 10 },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    backgroundColor: 'rgba(20,16,46,0.82)',
  },
  hint: {
    position: 'absolute',
    bottom: spacing.xl,
    left: spacing.xl,
    right: spacing.xl,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
});
