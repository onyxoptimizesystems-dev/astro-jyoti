import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CheckCircle2, LucideIcon } from 'lucide-react-native';
import { colors, radius, spacing } from '@/utils/theme';
import { AppText } from './AppText';
import { Badge } from './Badge';
import { PressableScale } from './PressableScale';

interface OptionCardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  selected?: boolean;
  onPress: () => void;
  color?: string;
  /** Small tag, e.g. "Best accuracy". */
  tag?: string;
  disabled?: boolean;
}

/** Big selectable row: plan types, upload methods, relations, subscription plans. */
export function OptionCard({
  title,
  description,
  icon: Icon,
  selected,
  onPress,
  color = colors.primary,
  tag,
  disabled,
}: OptionCardProps) {
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled }}
      style={[styles.card, selected && { borderColor: color, backgroundColor: colors.surface }]}
    >
      {Icon && (
        <View style={[styles.icon, { backgroundColor: selected ? color : colors.surfaceMuted }]}>
          <Icon size={20} color={selected ? colors.textOnDark : color} />
        </View>
      )}
      <View style={styles.text}>
        <View style={styles.titleRow}>
          <AppText variant="bodyStrong">{title}</AppText>
          {tag && <Badge label={tag} tone="accent" />}
        </View>
        {description && (
          <AppText variant="small" color={colors.textMuted}>
            {description}
          </AppText>
        )}
      </View>
      {selected && <CheckCircle2 size={22} color={color} />}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  icon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
});
