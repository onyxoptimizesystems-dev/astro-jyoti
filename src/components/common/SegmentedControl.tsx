import React, { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { colors, motion, radius, shadows, spacing } from '@/utils/theme';
import { AppText } from './AppText';

interface SegmentedControlProps<T extends string> {
  segments: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  color?: string;
}

/** Tabs inside a screen, with a sliding indicator. */
export function SegmentedControl<T extends string>({
  segments,
  value,
  onChange,
  color = colors.primary,
}: SegmentedControlProps<T>) {
  const [width, setWidth] = useState(0);
  const index = Math.max(0, segments.findIndex(s => s.value === value));
  const segWidth = width / segments.length;

  const indicator = useAnimatedStyle(() => ({
    width: segWidth,
    transform: [{ translateX: withTiming(index * segWidth, motion.timing) }],
  }));

  return (
    <View style={styles.track} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width - 8)}>
      {width > 0 && <Animated.View style={[styles.indicator, shadows.sm, indicator]} />}
      {segments.map(s => {
        const active = s.value === value;
        return (
          <Pressable
            key={s.value}
            style={styles.segment}
            onPress={() => onChange(s.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
          >
            <AppText variant="small" weight="700" color={active ? color : colors.textMuted}>
              {s.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  indicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  segment: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm },
});
