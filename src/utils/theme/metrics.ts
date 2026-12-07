import { Platform, ViewStyle } from 'react-native';
import { Easing } from 'react-native-reanimated';

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/** Screen side padding used everywhere. */
export const SCREEN_PADDING = spacing.xl;

/** Floating bottom tab bar: height and gap above the safe area. */
export const TAB_BAR_HEIGHT = 66;
export const TAB_BAR_GAP = spacing.md;

const makeShadow = (
  elevation: number,
  opacity: number,
  blur: number,
  y: number,
): ViewStyle =>
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#1B1340',
      shadowOpacity: opacity,
      shadowRadius: blur,
      shadowOffset: { width: 0, height: y },
    },
    default: { elevation },
  }) as ViewStyle;

export const shadows = {
  none: {} as ViewStyle,
  sm: makeShadow(2, 0.06, 6, 2),
  md: makeShadow(5, 0.1, 14, 6),
  lg: makeShadow(10, 0.16, 24, 12),
} as const;

/** Animation timings — kept short so navigation feels instant. */
export const motion = {
  fast: 160,
  normal: 240,
  slow: 380,
  stagger: 50,
  /** Smooth ease-out with no overshoot — used instead of springs (no bounce anywhere). */
  timing: { duration: 220, easing: Easing.out(Easing.cubic) },
} as const;
