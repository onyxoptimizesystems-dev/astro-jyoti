import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, SCREEN_PADDING, spacing, TAB_BAR_GAP, TAB_BAR_HEIGHT } from '@/utils/theme';
import { FocusAwareStatusBar } from './FocusAwareStatusBar';

interface ScreenProps {
  children: React.ReactNode;
  /** Header / HeroHeader rendered above the scroll area. */
  header?: React.ReactNode;
  /** Sticky footer (primary action). */
  footer?: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  /** Leave room for the floating tab bar. */
  inTabs?: boolean;
  /** Apply the top safe area when there is no header. */
  safeTop?: boolean;
  keyboard?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
  background?: string;
  contentStyle?: StyleProp<ViewStyle>;
}

/** Layout shell for every screen: background, safe areas, scrolling, refresh, footer. */
export function Screen({
  children,
  header,
  footer,
  scroll = true,
  padded = true,
  inTabs,
  safeTop,
  keyboard,
  onRefresh,
  refreshing = false,
  background = colors.background,
  contentStyle,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomSpace = inTabs
    ? TAB_BAR_HEIGHT + TAB_BAR_GAP + insets.bottom + spacing.lg
    : footer
      ? spacing.lg
      : insets.bottom + spacing.xl;

  const content = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[
        padded && styles.padded,
        styles.gap,
        { paddingBottom: bottomSpace },
        contentStyle,
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, padded && styles.padded, { paddingBottom: bottomSpace }, contentStyle]}>
      {children}
    </View>
  );

  const body = (
    <>
      <FocusAwareStatusBar barStyle="dark-content" />
      {header ?? (safeTop ? <View style={{ height: insets.top }} /> : null)}
      {content}
      {footer && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>{footer}</View>
      )}
    </>
  );

  return (
    <View style={[styles.flex, { backgroundColor: background }]}>
      {keyboard ? (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  padded: { paddingHorizontal: SCREEN_PADDING, paddingTop: spacing.lg },
  gap: { gap: spacing.xl },
  footer: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
});
