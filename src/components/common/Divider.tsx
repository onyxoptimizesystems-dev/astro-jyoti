import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/utils/theme';

export function Divider({ inset = 0, space = 0 }: { inset?: number; space?: number }) {
  return <View style={[styles.line, { marginLeft: inset, marginVertical: space }]} />;
}

const styles = StyleSheet.create({
  line: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: spacing.xxs },
});
