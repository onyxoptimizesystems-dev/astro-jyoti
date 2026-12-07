import React from 'react';
import { ActivityIndicator, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import { colors, radius, spacing } from '@/utils/theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

type Variant = 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  /** Override the background (e.g. a module colour). */
  color?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** Screen-reader label when the title alone is unclear (defaults to the title). */
  accessibilityLabel?: string;
}

const VARIANTS: Record<Variant, { bg: string; fg: string; border?: string }> = {
  primary: { bg: colors.primary, fg: colors.textOnDark },
  accent: { bg: colors.accent, fg: colors.textOnDark },
  secondary: { bg: colors.primaryLight, fg: colors.primary },
  outline: { bg: 'transparent', fg: colors.primary, border: colors.border },
  ghost: { bg: 'transparent', fg: colors.primary },
  danger: { bg: colors.dangerLight, fg: colors.danger },
};

const SIZES: Record<Size, { height: number; px: number; icon: number }> = {
  sm: { height: 38, px: spacing.md, icon: 16 },
  md: { height: 48, px: spacing.lg, icon: 18 },
  lg: { height: 56, px: spacing.xl, icon: 20 },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  loading,
  disabled,
  fullWidth = true,
  color,
  style,
  testID,
  accessibilityLabel,
}: ButtonProps) {
  const v = VARIANTS[variant];
  const s = SIZES[size];
  const bg = color ?? v.bg;

  return (
    <PressableScale
      testID={testID}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[
        styles.base,
        {
          height: s.height,
          paddingHorizontal: s.px,
          backgroundColor: bg,
          borderColor: v.border ?? bg,
        },
        fullWidth ? styles.stretch : styles.auto,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <View style={styles.row}>
          {Icon && <Icon size={s.icon} color={v.fg} strokeWidth={2.2} />}
          <AppText variant="button" color={v.fg} numberOfLines={1}>
            {title}
          </AppText>
          {IconRight && <IconRight size={s.icon} color={v.fg} strokeWidth={2.2} />}
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stretch: { alignSelf: 'stretch' },
  auto: { alignSelf: 'flex-start' },
});
