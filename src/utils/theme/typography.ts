import { Platform, TextStyle } from 'react-native';

/** Type scale. System fonts keep the app fast and support Devanagari out of the box. */
export const typography = {
  display: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  h1: { fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -0.3 },
  h2: { fontSize: 21, lineHeight: 27, fontWeight: '700' },
  h3: { fontSize: 17, lineHeight: 23, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  small: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  button: { fontSize: 15, lineHeight: 20, fontWeight: '700' },
  /** JSON and other code (rule conditions). */
  code: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '400',
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
  },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
