import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import { colors, radius, spacing } from '@/utils/theme';
import { AppText } from './AppText';

interface StatTileProps {
  label: string;
  value: string;
  icon?: LucideIcon;
  color?: string;
  background?: string;
}

/** Compact label/value block (panchang facts, report counts, planet positions). */
export function StatTile({ label, value, icon: Icon, color = colors.primary, background = colors.surface }: StatTileProps) {
  return (
    <View style={[styles.tile, { backgroundColor: background }]}>
      {Icon && <Icon size={16} color={color} />}
      <AppText variant="label" color={colors.textMuted} uppercase numberOfLines={1}>
        {label}
      </AppText>
      <AppText variant="bodyStrong" numberOfLines={2}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, minWidth: 96, gap: spacing.xs, padding: spacing.md, borderRadius: radius.md },
});
