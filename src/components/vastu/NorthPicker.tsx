import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ArrowUp, RotateCcw, RotateCw } from 'lucide-react-native';
import { AppText, IconButton, PressableScale } from '@/components/common';
import { colors, radius, spacing } from '@/utils/theme';
import { normalizeAngle } from '@/utils/planEditor';

interface NorthPickerProps {
  /** Where north points on the drawing, degrees clockwise from up. */
  value: number;
  onChange: (deg: number) => void;
  color?: string;
}

const PRESETS = [0, 45, 90, 135, 180, 225, 270, 315];
const FINE_STEP = 5;

const describe = (deg: number) => {
  if (deg === 0) return 'North is straight up on your drawing';
  if (deg === 180) return 'North is straight down on your drawing';
  return deg < 180 ? `North is ${deg}° to the right of up` : `North is ${360 - deg}° to the left of up`;
};

/**
 * "Which way is north on your drawing?" — eight arrow presets plus 5° fine
 * turns, for plots that are not square to the compass.
 */
export function NorthPicker({ value, onChange, color = colors.primary }: NorthPickerProps) {
  const set = (deg: number) => onChange(normalizeAngle(deg));
  return (
    <View style={styles.root}>
      <View style={styles.presets}>
        {PRESETS.map(deg => {
          const selected = value === deg;
          return (
            <PressableScale
              key={deg}
              onPress={() => set(deg)}
              accessibilityRole="button"
              accessibilityLabel={`North at ${deg} degrees`}
              accessibilityState={{ selected }}
              style={[styles.preset, selected && { backgroundColor: color, borderColor: color }]}
            >
              <View style={{ transform: [{ rotate: `${deg}deg` }] }}>
                <ArrowUp size={20} color={selected ? colors.textOnDark : colors.text} strokeWidth={2.4} />
              </View>
            </PressableScale>
          );
        })}
      </View>
      <View style={styles.fine}>
        <IconButton icon={RotateCcw} onPress={() => set(value - FINE_STEP)} accessibilityLabel="Turn north 5 degrees left" />
        <AppText variant="small" color={colors.textSecondary} align="center" style={styles.flex}>
          {describe(value)}
        </AppText>
        <IconButton icon={RotateCw} onPress={() => set(value + FINE_STEP)} accessibilityLabel="Turn north 5 degrees right" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.md },
  presets: { flexDirection: 'row', justifyContent: 'space-between' },
  preset: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
