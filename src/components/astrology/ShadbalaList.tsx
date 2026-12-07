import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Divider, ProgressBar } from '@/components/common';
import type { Shadbala } from '@/services/api/modules/astrology';
import { byRank, isStrong, shadbalaParts } from '@/utils/kundaliSystems';
import { colors, spacing } from '@/utils/theme';

/** Bars fill to this multiple of the required rupas. */
const FULL_RATIO = 2;

/** Each graha's Shad Bala against its required rupas, strongest first. */
export function ShadbalaList({ shadbala }: { shadbala: Shadbala }) {
  return (
    <View>
      {byRank(shadbala.rows).map((r, i) => (
        <View key={r.graha}>
          {i > 0 && <Divider />}
          <View style={styles.item}>
            <View style={styles.head}>
              <AppText variant="bodyStrong" style={styles.flex}>
                {r.rank}. {r.graha}
              </AppText>
              <AppText variant="small" color={colors.textSecondary}>
                {r.rupas.toFixed(2)} / {r.requiredRupas} rupas
              </AppText>
              <Badge
                label={isStrong(r) ? 'Strong' : 'Weak'}
                tone={isStrong(r) ? 'success' : 'warning'}
              />
            </View>
            <ProgressBar
              value={r.ratio / FULL_RATIO}
              color={isStrong(r) ? colors.success : colors.warning}
              height={6}
            />
            <AppText variant="caption" color={colors.textMuted}>
              {shadbalaParts(r)}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { gap: spacing.xs, paddingVertical: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
