import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, spacing } from '@/utils/theme';
import { AppText } from './AppText';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent';

const TONES: Record<BadgeTone, { bg: string; fg: string }> = {
  neutral: { bg: colors.surfaceMuted, fg: colors.textSecondary },
  success: { bg: colors.successLight, fg: colors.success },
  warning: { bg: colors.warningLight, fg: colors.warning },
  danger: { bg: colors.dangerLight, fg: colors.danger },
  info: { bg: colors.primaryLight, fg: colors.primary },
  accent: { bg: colors.accentLight, fg: colors.accentDark },
};

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  /** Custom colours (e.g. module accent) override the tone. */
  color?: string;
  background?: string;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, tone = 'neutral', color, background, style }: BadgeProps) {
  const t = TONES[tone];
  return (
    <View style={[styles.base, { backgroundColor: background ?? t.bg }, style]}>
      <AppText variant="label" color={color ?? t.fg} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
});
