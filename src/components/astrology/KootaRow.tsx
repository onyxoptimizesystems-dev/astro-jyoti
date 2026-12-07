import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, ProgressBar } from '@/components/common';
import type { Koota } from '@/services/api/modules/astrology';
import { formatGuna, kootaTone } from '@/utils/milan';
import { colors, spacing } from '@/utils/theme';

const TONE_COLOUR = {
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
};

/** One of the eight kootas: score bar, what it measures, both sides and the reason. */
export function KootaRow({ koota }: { koota: Koota }) {
  const colour = TONE_COLOUR[kootaTone(koota)];
  return (
    <View style={styles.row}>
      <View style={styles.head}>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{koota.name}</AppText>
          <AppText variant="caption" color={colors.textMuted}>
            {koota.meaning}
          </AppText>
        </View>
        <AppText variant="h3" color={colour}>
          {formatGuna(koota.points)}
          <AppText variant="small" color={colors.textMuted}>
            {` / ${koota.max}`}
          </AppText>
        </AppText>
      </View>
      <ProgressBar value={koota.points / koota.max} color={colour} height={6} />
      <AppText variant="small" color={colors.textSecondary}>
        {`Boy: ${koota.boy}  ·  Girl: ${koota.girl}`}
      </AppText>
      <AppText variant="small" color={colors.textMuted}>
        {koota.note}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.xs, paddingVertical: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
