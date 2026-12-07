import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { colors } from '@/utils/theme';

/**
 * Native-stack transitions (run on the UI thread, not JS) with short
 * durations so navigation feels instant.
 */
export const stackDefaults: NativeStackNavigationOptions = {
  headerShown: false,
  animation: 'slide_from_right',
  animationDuration: 220,
  gestureEnabled: true,
  fullScreenGestureEnabled: true,
  contentStyle: { backgroundColor: colors.background },
};

/** Results / reports rise from below. */
export const reportScreen: NativeStackNavigationOptions = {
  animation: 'fade_from_bottom',
  animationDuration: 240,
};

/** Paywall and forms open as sheets. */
export const modalScreen: NativeStackNavigationOptions = {
  presentation: 'modal',
  animation: 'slide_from_bottom',
  animationDuration: 260,
};

/** Auth flow cross-fades between steps. */
export const fadeScreen: NativeStackNavigationOptions = {
  animation: 'fade',
  animationDuration: 200,
};
