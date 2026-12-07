import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { AppText, GradientBackground } from '@/components/common';
import { Logo, Mandala } from '@/images';
import { colors, spacing } from '@/utils/theme';

/** Brand splash while the saved session loads. */
export function SplashScreen() {
  const spin = useSharedValue(0);
  useEffect(() => {
    spin.value = withRepeat(withTiming(360, { duration: 24000, easing: Easing.linear }), -1);
  }, [spin]);
  const rotate = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }));

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <GradientBackground from={colors.primary} to="#120C2E" vertical />
      <Animated.View style={[styles.mandala, rotate]}>
        <Mandala size={420} opacity={0.12} />
      </Animated.View>
      <Animated.View entering={ZoomIn.duration(500).easing(Easing.out(Easing.cubic))}>
        <Logo size={96} />
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(250).duration(400)} style={styles.text}>
        <AppText variant="display" color={colors.textOnDark} align="center">
          VastuJyoti
        </AppText>
        <AppText variant="body" color={colors.textOnDarkMuted} align="center">
          वास्तु · ज्योतिष · प्रश्न · सामुद्रिक · हस्तरेखा
        </AppText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xl },
  mandala: { position: 'absolute' },
  text: { gap: spacing.sm, paddingHorizontal: spacing.xxl },
});
