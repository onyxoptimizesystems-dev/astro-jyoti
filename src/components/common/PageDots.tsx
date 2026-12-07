import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { colors, motion, spacing } from '@/utils/theme';

function Dot({ active, color }: { active: boolean; color: string }) {
  const style = useAnimatedStyle(() => ({
    width: withTiming(active ? 22 : 8, motion.timing),
    opacity: withTiming(active ? 1 : 0.35, motion.timing),
  }));
  return <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />;
}

/** Pager / step indicator (onboarding, scan steps). */
export function PageDots({ count, index, color = colors.accent }: { count: number; index: number; color?: string }) {
  return (
    <View style={styles.row} accessibilityLabel={`Step ${index + 1} of ${count}`}>
      {Array.from({ length: count }).map((_, i) => (
        <Dot key={i} active={i === index} color={color} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs, alignItems: 'center' },
  dot: { height: 8, borderRadius: 4 },
});
