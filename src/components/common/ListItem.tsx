import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ChevronRight, LucideIcon } from 'lucide-react-native';
import { colors, radius, spacing } from '@/utils/theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

interface ListItemProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  iconColor?: string;
  iconBackground?: string;
  /** Text or element on the right (value, badge, switch...). */
  right?: React.ReactNode;
  onPress?: () => void;
  showChevron?: boolean;
  danger?: boolean;
}

export function ListItem({
  title,
  subtitle,
  icon: Icon,
  iconColor = colors.primary,
  iconBackground = colors.primaryLight,
  right,
  onPress,
  showChevron = !!onPress,
  danger,
}: ListItemProps) {
  const content = (
    <>
      {Icon && (
        <View style={[styles.icon, { backgroundColor: danger ? colors.dangerLight : iconBackground }]}>
          <Icon size={18} color={danger ? colors.danger : iconColor} strokeWidth={2.1} />
        </View>
      )}
      <View style={styles.text}>
        <AppText variant="bodyStrong" color={danger ? colors.danger : colors.text} numberOfLines={1}>
          {title}
        </AppText>
        {subtitle && (
          <AppText variant="small" color={colors.textMuted} numberOfLines={2}>
            {subtitle}
          </AppText>
        )}
      </View>
      {typeof right === 'string' ? (
        <AppText variant="small" color={colors.textMuted}>
          {right}
        </AppText>
      ) : (
        right
      )}
      {showChevron && <ChevronRight size={18} color={colors.textMuted} />}
    </>
  );

  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <PressableScale onPress={onPress} scaleTo={0.985} style={styles.row} accessibilityLabel={title}>
      {content}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
});
