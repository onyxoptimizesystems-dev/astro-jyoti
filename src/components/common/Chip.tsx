import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import { colors, radius, spacing } from '@/utils/theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: LucideIcon;
  color?: string;
}

export function Chip({ label, selected, onPress, icon: Icon, color = colors.primary }: ChipProps) {
  const fg = selected ? colors.textOnDark : colors.textSecondary;
  return (
    <PressableScale
      onPress={onPress}
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        selected ? { backgroundColor: color, borderColor: color } : styles.idle,
      ]}
    >
      {Icon && <Icon size={14} color={fg} strokeWidth={2.2} />}
      <AppText variant="small" weight="600" color={fg}>
        {label}
      </AppText>
    </PressableScale>
  );
}

interface ChipGroupProps<T extends string> {
  options: readonly { value: T; label: string; icon?: LucideIcon }[];
  value: T | null;
  onChange: (value: T) => void;
  color?: string;
  /** Horizontal scroll instead of wrapping. */
  scroll?: boolean;
}

export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  color,
  scroll,
}: ChipGroupProps<T>) {
  const chips = options.map(o => (
    <Chip
      key={o.value}
      label={o.label}
      icon={o.icon}
      color={color}
      selected={o.value === value}
      onPress={() => onChange(o.value)}
    />
  ));
  if (scroll) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {chips}
      </ScrollView>
    );
  }
  return <View style={[styles.row, styles.wrap]}>{chips}</View>;
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  idle: { backgroundColor: colors.surface, borderColor: colors.border },
  row: { flexDirection: 'row', gap: spacing.sm },
  wrap: { flexWrap: 'wrap' },
});
