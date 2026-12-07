import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/utils/theme';
import { initials } from '@/utils/format';
import { AppText } from './AppText';

interface AvatarProps {
  name: string;
  size?: number;
  background?: string;
  color?: string;
}

export function Avatar({
  name,
  size = 44,
  background = colors.accentLight,
  color = colors.accentDark,
}: AvatarProps) {
  return (
    <View
      style={[styles.base, { width: size, height: size, borderRadius: size / 2, backgroundColor: background }]}
      accessibilityLabel={name}
    >
      <AppText variant="bodyStrong" color={color} style={{ fontSize: size * 0.38, lineHeight: size * 0.46 }}>
        {initials(name) || '?'}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
});
