import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { colors, SCREEN_PADDING, spacing } from '@/utils/theme';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  /** Show a back arrow (default when the screen can go back). */
  back?: boolean;
  onBack?: () => void;
  right?: React.ReactNode;
  /** Light text for dark/hero backgrounds. */
  dark?: boolean;
  /** Skip the status-bar inset (when nested inside a hero that already applies it). */
  noInset?: boolean;
}

/** App header used by every stack screen (the native header is hidden for a consistent look). */
export function Header({ title, subtitle, back, onBack, right, dark, noInset }: HeaderProps) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const showBack = back ?? navigation.canGoBack();
  const fg = dark ? colors.textOnDark : colors.text;

  return (
    <View style={[styles.row, { paddingTop: noInset ? spacing.sm : insets.top + spacing.sm }]}>
      {showBack ? (
        <IconButton
          icon={ChevronLeft}
          accessibilityLabel="Go back"
          onPress={onBack ?? (() => navigation.goBack())}
          color={fg}
          background={dark ? 'rgba(255,255,255,0.14)' : colors.surface}
        />
      ) : (
        <View style={styles.side} />
      )}
      <View style={styles.title}>
        {title && (
          <AppText variant="h3" color={fg} align="center" numberOfLines={1}>
            {title}
          </AppText>
        )}
        {subtitle && (
          <AppText variant="caption" color={dark ? colors.textOnDarkMuted : colors.textMuted} align="center" numberOfLines={1}>
            {subtitle}
          </AppText>
        )}
      </View>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: spacing.sm,
  },
  side: { minWidth: 40 },
  right: { alignItems: 'flex-end' },
  title: { flex: 1 },
});
