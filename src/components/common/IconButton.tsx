import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import { colors, radius } from '@/utils/theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

interface IconButtonProps {
  icon: LucideIcon;
  onPress?: () => void;
  accessibilityLabel: string;
  size?: number;
  color?: string;
  background?: string;
  /** Small dot/number on the corner (e.g. unread notifications). */
  badge?: number;
  /** Not pressable; PressableScale dims it. */
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  icon: Icon,
  onPress,
  accessibilityLabel,
  size = 40,
  color = colors.text,
  background = colors.surface,
  badge,
  disabled,
  style,
}: IconButtonProps) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      scaleTo={0.9}
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: radius.pill,
          backgroundColor: background,
        },
        style,
      ]}
    >
      <Icon size={size * 0.48} color={color} strokeWidth={2.1} />
      {!!badge && (
        <View style={styles.badge}>
          <AppText
            variant="label"
            color={colors.textOnDark}
            style={styles.badgeText}
          >
            {badge > 9 ? '9+' : badge}
          </AppText>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 3,
    borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 9, letterSpacing: 0 },
});
