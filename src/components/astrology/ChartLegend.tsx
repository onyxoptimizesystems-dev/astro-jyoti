import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common';
import { CHART_SYMBOLS } from '@/utils/kundaliCharts';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';

/**
 * What the symbols next to a graha mean. `full` for charts drawn from D1 positions (all
 * five symbols); otherwise only retrograde applies.
 */
export function ChartLegend({
  full = false,
  lang = 'en',
}: {
  full?: boolean;
  lang?: KundaliLang;
}) {
  const C = moduleColors.astrology;
  const items = full ? CHART_SYMBOLS : CHART_SYMBOLS.slice(0, 1);
  return (
    <View style={[styles.box, { backgroundColor: C.light }]}>
      {items.map(i => (
        <View key={i.symbol} style={styles.item}>
          <AppText variant="bodyStrong" color={C.dark} style={styles.symbol}>
            {i.symbol}
          </AppText>
          <AppText variant="small" color={colors.text}>
            {bi(lang, i.label, i.labelHi)}
          </AppText>
        </View>
      ))}
      {full && (
        <AppText variant="caption" color={colors.textMuted} style={styles.note}>
          {bi(
            lang,
            'Small number before a graha = its degree in the sign · La = lagna',
            'ग्रह के पास का छोटा अंक = राशि में उसके अंश · ल = लग्न',
          )}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
    rowGap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  symbol: { minWidth: 12, textAlign: 'center' },
  note: { width: '100%' },
});
