import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, SCREEN_PADDING, spacing } from '@/utils/theme';
import { AppText } from './AppText';
import { FocusAwareStatusBar } from './FocusAwareStatusBar';
import { GradientBackground } from './GradientBackground';
import { Header } from './Header';

/** Hindi letters reach higher than Latin ones; the h1 line height cuts off their tops. */
const DEVANAGARI = /[\u0900-\u097F]/;

interface HeroHeaderProps {
  title: string;
  subtitle?: string;
  /** Small text above the title (e.g. Hindi module name). */
  eyebrow?: string;
  from?: string;
  to?: string;
  /** Decorative art on the right (from src/images). */
  art?: React.ReactNode;
  back?: boolean;
  right?: React.ReactNode;
  children?: React.ReactNode;
}

/** Gradient banner at the top of module and report screens. */
export function HeroHeader({
  title,
  subtitle,
  eyebrow,
  from = colors.primary,
  to = '#3C2A86',
  art,
  back,
  right,
  children,
}: HeroHeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.hero, { paddingTop: insets.top }]}>
      <FocusAwareStatusBar barStyle="light-content" />
      <GradientBackground from={from} to={to} />
      {art && <View style={styles.art} pointerEvents="none">{art}</View>}
      <Header dark noInset back={back} right={right} />
      <View style={styles.body}>
        {eyebrow && (
          <AppText variant="label" color={colors.textOnDarkMuted} uppercase>
            {eyebrow}
          </AppText>
        )}
        <AppText
          variant="h1"
          color={colors.textOnDark}
          style={DEVANAGARI.test(title) && styles.titleHi}
        >
          {title}
        </AppText>
        {subtitle && (
          <AppText variant="body" color={colors.textOnDarkMuted}>
            {subtitle}
          </AppText>
        )}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    overflow: 'hidden',
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    paddingBottom: spacing.xxl,
  },
  art: { position: 'absolute', right: -30, top: 10, opacity: 0.9 },
  body: { paddingHorizontal: SCREEN_PADDING, gap: spacing.xs, paddingTop: spacing.sm },
  titleHi: { lineHeight: 42 },
});
