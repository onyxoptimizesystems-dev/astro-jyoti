import React, { useEffect } from 'react';
import { DimensionValue, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors, radius, spacing } from '@/utils/theme';

interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

/** Pulsing placeholder block. Combine blocks into layout-shaped skeletons below. */
export function Skeleton({ width = '100%', height = 14, radius: r = radius.sm, style }: SkeletonProps) {
  const pulse = useSharedValue(0.45);
  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 750, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
    return () => cancelAnimation(pulse);
  }, [pulse]);
  const animated = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <Animated.View
      accessibilityLabel="Loading"
      style={[{ width, height, borderRadius: r, backgroundColor: colors.skeleton }, animated, style]}
    />
  );
}

/** A card-shaped placeholder: icon, two text lines and an optional big block. */
export function SkeletonCard({ withMedia = false }: { withMedia?: boolean }) {
  return (
    <View style={styles.card}>
      {withMedia && <Skeleton height={120} radius={radius.md} />}
      <View style={styles.row}>
        <Skeleton width={42} height={42} radius={radius.md} />
        <View style={styles.lines}>
          <Skeleton width="70%" height={14} />
          <Skeleton width="45%" height={12} />
        </View>
      </View>
    </View>
  );
}

/** Vertical list of card skeletons. */
export function SkeletonList({ count = 4, withMedia }: { count?: number; withMedia?: boolean }) {
  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} withMedia={withMedia} />
      ))}
    </View>
  );
}

/** Grid of square tiles (module grids, categories). */
export function SkeletonGrid({ count = 6, columns = 2 }: { count?: number; columns?: number }) {
  return (
    <View style={styles.grid}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={{ width: `${100 / columns - 3}%` }}>
          <Skeleton height={110} radius={radius.lg} />
        </View>
      ))}
    </View>
  );
}

/** Report screens: a hero block, a ring and a few rows. */
export function SkeletonReport() {
  return (
    <View style={styles.list}>
      <View style={styles.center}>
        <Skeleton width={150} height={150} radius={75} />
        <Skeleton width="50%" height={18} />
        <Skeleton width="70%" height={12} />
      </View>
      <SkeletonList count={3} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  lines: { flex: 1, gap: spacing.sm },
  list: { gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'space-between' },
  center: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg },
});
