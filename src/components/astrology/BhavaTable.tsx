import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Divider } from '@/components/common';
import type { Bhava } from '@/services/api/modules/astrology';
import { colors, spacing } from '@/utils/theme';

const short = (p: Bhava['start']) =>
  `${p.sign.slice(0, 4)} ${p.degree.slice(0, 6)}`;

/** Bhava Chalit table: each house's start sandhi, middle (madhya) and end sandhi. */
export function BhavaTable({ bhavas }: { bhavas: Bhava[] }) {
  return (
    <View>
      <View style={styles.row}>
        {['House', 'Start', 'Madhya', 'End'].map((h, i) => (
          <AppText
            key={h}
            variant="label"
            color={colors.textMuted}
            style={i === 0 ? styles.house : styles.cell}
          >
            {h.toUpperCase()}
          </AppText>
        ))}
      </View>
      {bhavas.map(b => (
        <View key={b.house}>
          <Divider />
          <View style={styles.row}>
            <AppText variant="bodyStrong" style={styles.house}>
              {b.house}
            </AppText>
            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={styles.cell}
            >
              {short(b.start)}
            </AppText>
            <AppText variant="caption" style={styles.cell}>
              {short(b.middle)}
            </AppText>
            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={styles.cell}
            >
              {short(b.end)}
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
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  house: { width: 44 },
  cell: { flex: 1 },
});
