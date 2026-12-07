import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common';
import type { Ashtakavarga } from '@/services/api/modules/astrology';
import { savBand } from '@/utils/kundaliCharts';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';

const SIGNS = Array.from({ length: 12 }, (_, i) => i + 1);

const BAND = StyleSheet.create({
  strong: { backgroundColor: colors.successLight },
  weak: { backgroundColor: colors.warningLight },
  average: { backgroundColor: colors.surfaceMuted },
});
const BAND_TEXT = {
  strong: colors.success,
  weak: colors.warning,
  average: colors.textSecondary,
};

/** Bindus per sign (columns 1 = Mesha … 12 = Meena) for each graha, with the Sarva total. */
export function AshtakavargaTable({
  ashtakavarga,
}: {
  ashtakavarga: Ashtakavarga;
}) {
  const C = moduleColors.astrology;
  return (
    <View style={styles.gap}>
      <View style={styles.row}>
        <View style={styles.label} />
        {SIGNS.map(s => (
          <AppText
            key={s}
            variant="caption"
            color={colors.textMuted}
            style={styles.cell}
          >
            {s}
          </AppText>
        ))}
        <AppText
          variant="caption"
          color={colors.textMuted}
          style={styles.total}
        >
          Σ
        </AppText>
      </View>
      {ashtakavarga.bhinna.map(b => (
        <View key={b.graha} style={styles.row}>
          <AppText variant="caption" color={C.dark} style={styles.label}>
            {b.graha}
          </AppText>
          {b.bindus.map((n, i) => (
            <AppText key={SIGNS[i]} variant="caption" style={styles.cell}>
              {n}
            </AppText>
          ))}
          <AppText
            variant="caption"
            color={colors.textMuted}
            style={styles.total}
          >
            {b.total}
          </AppText>
        </View>
      ))}
      <View style={styles.row}>
        <AppText variant="caption" color={C.dark} style={styles.label}>
          SAV
        </AppText>
        {ashtakavarga.sarva.map((n, i) => (
          <View
            key={SIGNS[i]}
            style={[styles.cell, styles.box, BAND[savBand(n)]]}
          >
            <AppText variant="caption" color={BAND_TEXT[savBand(n)]}>
              {n}
            </AppText>
          </View>
        ))}
        <AppText
          variant="caption"
          color={colors.textMuted}
          style={styles.total}
        >
          {ashtakavarga.sarva.reduce((a, b) => a + b, 0)}
        </AppText>
      </View>
      <AppText variant="caption" color={colors.textMuted}>
        Columns are signs (1 = Mesha). SAV is the Sarvashtakavarga: green signs
        (28+) give good results to grahas passing through them, amber ones
        (under 25) weaker results.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center' },
  label: { width: 30 },
  cell: {
    flex: 1,
    textAlign: 'center',
    alignItems: 'center',
    paddingVertical: 2,
  },
  box: { borderRadius: radius.sm, marginHorizontal: 1 },
  total: { width: 28, textAlign: 'right' },
});
