import React from 'react';
import { StyleSheet, Text, TextProps, TextStyle } from 'react-native';
import { colors, typography, TypographyVariant } from '@/utils/theme';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  weight?: TextStyle['fontWeight'];
  uppercase?: boolean;
}

/** The only text component in the app — every string goes through the type scale. */
export function AppText({
  variant = 'body',
  color = colors.text,
  align,
  weight,
  uppercase,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      {...rest}
      style={[
        styles.base,
        typography[variant],
        { color },
        align && { textAlign: align },
        weight && { fontWeight: weight },
        uppercase && styles.upper,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: { includeFontPadding: false },
  upper: { textTransform: 'uppercase' },
});
