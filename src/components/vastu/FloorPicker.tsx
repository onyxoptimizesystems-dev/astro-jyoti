import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, PressableScale } from '@/components/common';
import { colors, radius, spacing } from '@/utils/theme';
import { FLOORS } from '@/utils/vastu';

interface FloorPickerProps {
  value: number | null;
  onChange: (floorNumber: number) => void;
  /** Floors that already have a plan (shown as "Added", not selectable). */
  taken?: number[];
  color?: string;
}

/** Ground, first, second and third floor as four tiles; one plan per floor. */
export function FloorPicker({ value, onChange, taken = [], color = colors.primary }: FloorPickerProps) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {FLOORS.map(f => {
        const isTaken = taken.includes(f.number);
        const selected = value === f.number;
        return (
          <PressableScale
            key={f.number}
            onPress={() => onChange(f.number)}
            disabled={isTaken}
            accessibilityRole="radio"
            accessibilityLabel={f.label}
            accessibilityState={{ selected, disabled: isTaken }}
            style={[
              styles.tile,
              selected && { borderColor: color, backgroundColor: color },
              isTaken && styles.taken,
            ]}
          >
            <AppText variant="h2" color={selected ? colors.textOnDark : isTaken ? colors.textMuted : colors.text}>
              {f.short}
            </AppText>
            <AppText
              variant="caption"
              align="center"
              color={selected ? colors.textOnDarkMuted : colors.textMuted}
              numberOfLines={1}
            >
              {isTaken ? 'Added' : f.label.replace(' floor', '')}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  taken: { backgroundColor: colors.surfaceMuted, borderStyle: 'dashed' },
});
