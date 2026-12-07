import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, shadows, spacing } from '@/utils/theme';
import { PressableScale } from './PressableScale';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  padding?: number;
  /** Background tint (module colours etc.). */
  tint?: string;
  elevated?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/** Surface for grouped content. Pressable cards get the same spring as buttons. */
export function Card({
  children,
  onPress,
  padding = spacing.lg,
  tint = colors.surface,
  elevated = true,
  style,
  accessibilityLabel,
}: CardProps) {
  const cardStyle = [
    styles.base,
    { padding, backgroundColor: tint },
    elevated ? shadows.sm : styles.flat,
    style,
  ];
  if (onPress) {
    return (
      <PressableScale onPress={onPress} style={cardStyle} accessibilityLabel={accessibilityLabel}>
        {children}
      </PressableScale>
    );
  }
  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.lg },
  flat: { borderWidth: 1, borderColor: colors.border },
});
