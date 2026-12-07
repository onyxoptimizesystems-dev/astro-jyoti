/**
 * VastuJyoti palette: deep indigo night sky + saffron/gold accents on a warm
 * cream background. Every module has its own accent so users always know
 * where they are.
 */
export const palette = {
  indigo900: '#1B1340',
  indigo800: '#251A55',
  indigo700: '#33256F',
  indigo500: '#5B4BB0',
  indigo100: '#E9E5FA',
  saffron600: '#D9621C',
  saffron500: '#EE7A2B',
  saffron100: '#FDEBDD',
  gold500: '#D4A537',
  gold100: '#FBF2DC',
  cream: '#FBF7F0',
  white: '#FFFFFF',
  ink900: '#1E1A2B',
  ink700: '#4A4560',
  ink500: '#7C7790',
  ink300: '#B9B5C6',
  ink100: '#ECE9F1',
  green600: '#1F8A5B',
  green100: '#DDF3E8',
  amber600: '#C98A0B',
  amber100: '#FCF1D6',
  red600: '#C93A3A',
  red100: '#FBE2E2',
} as const;

export const colors = {
  primary: palette.indigo800,
  primaryLight: palette.indigo100,
  accent: palette.saffron500,
  accentDark: palette.saffron600,
  accentLight: palette.saffron100,
  gold: palette.gold500,
  goldLight: palette.gold100,

  background: palette.cream,
  surface: palette.white,
  surfaceMuted: '#F4EFE6',
  border: '#E9E2D6',

  text: palette.ink900,
  textSecondary: palette.ink700,
  textMuted: palette.ink500,
  textOnDark: palette.white,
  textOnDarkMuted: 'rgba(255,255,255,0.72)',

  success: palette.green600,
  successLight: palette.green100,
  warning: palette.amber600,
  warningLight: palette.amber100,
  danger: palette.red600,
  dangerLight: palette.red100,

  skeleton: '#EAE3D7',
  overlay: 'rgba(27,19,64,0.55)',
  tabBar: palette.indigo900,
} as const;

/** One accent per module (light tint used for backgrounds/chips). */
export const moduleColors = {
  vastu: { main: '#1F8A5B', light: '#DDF3E8', dark: '#156B45' },
  prashna: { main: '#6C4BD8', light: '#ECE6FD', dark: '#4E33AE' },
  samudrik: { main: '#D9643A', light: '#FCE7DE', dark: '#B04A24' },
  hastRekha: { main: '#C2407A', light: '#FBE3EE', dark: '#9A2C5E' },
  astrology: { main: '#2E5AAC', light: '#E1EAFA', dark: '#1F4185' },
} as const;

export type ModuleKey = keyof typeof moduleColors;

/** Score bands used across reports (Vastu score, confidence, etc.). */
export const bandColors = {
  green: { main: palette.green600, light: palette.green100 },
  amber: { main: palette.amber600, light: palette.amber100 },
  red: { main: palette.red600, light: palette.red100 },
} as const;

export type Band = keyof typeof bandColors;
