import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import { colors, radius, shadows, spacing } from '@/utils/theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

interface IconTileProps {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  color: string;
  background: string;
  onPress: () => void;
}

/** Square grid tile (Prashna categories, quick actions). */
export function IconTile({ title, subtitle, icon: Icon, color, background, onPress }: IconTileProps) {
  return (
    <PressableScale onPress={onPress} style={[styles.tile, shadows.sm]} accessibilityLabel={title}>
      <View style={[styles.icon, { backgroundColor: background }]}>
        <Icon size={22} color={color} />
      </View>
      <AppText variant="bodyStrong" numberOfLines={1}>
        {title}
      </AppText>
      {subtitle && (
        <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
          {subtitle}
        </AppText>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
});
