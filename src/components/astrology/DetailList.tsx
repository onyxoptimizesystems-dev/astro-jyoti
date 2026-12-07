import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Divider } from '@/components/common';
import type { DetailRow } from '@/utils/astrology';
import { colors, spacing } from '@/utils/theme';

/** Label–value rows, e.g. the Panchang or Avakhada chakra. */
export function DetailList({ rows }: { rows: DetailRow[] }) {
  return (
    <View>
      {rows.map((r, i) => (
        <View key={r.label}>
          {i > 0 && <Divider />}
          <View style={styles.row}>
            <AppText
              variant="small"
              color={colors.textMuted}
              style={styles.label}
            >
              {r.label}
            </AppText>
            <AppText variant="bodyStrong" style={styles.value}>
              {r.value}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  label: { flex: 1 },
  value: { flex: 1.3, textAlign: 'right' },
});
