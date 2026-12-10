import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge } from '@/components/common';
import type { Dosha } from '@/services/api/modules/astrology';
import {
  bi,
  doshaBadge,
  KundaliLang,
  saturnPeriodRows,
  sourceLine,
} from '@/utils/kundaliYogas';
import { colors, spacing } from '@/utils/theme';

interface DoshaRowProps {
  dosha: Dosha;
  lang: KundaliLang;
}

/** One dosha: status, the chart fact, reducing factors, Sade Sati periods and the source. */
export function DoshaRow({ dosha: d, lang }: DoshaRowProps) {
  const badge = doshaBadge(d);
  const periods = d.periods ? saturnPeriodRows(d.periods, lang) : [];
  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <AppText variant="bodyStrong" style={styles.flex}>
          {bi(lang, d.name, d.nameHi)}
        </AppText>
        <Badge label={bi(lang, badge.en, badge.hi)} tone={badge.tone} />
      </View>
      <AppText variant="small" color={colors.textMuted}>
        {bi(lang, d.note, d.noteHi)}
      </AppText>
      {d.reductions.map(r => (
        <AppText key={r.text} variant="small" color={colors.textSecondary}>
          • {bi(lang, r.text, r.textHi)}
        </AppText>
      ))}
      {periods.length > 0 && (
        <View style={styles.periods}>
          {periods.map(p => (
            <View key={p.key} style={styles.period}>
              <AppText
                variant={p.current ? 'bodyStrong' : 'small'}
                style={styles.flex}
              >
                {p.title}
              </AppText>
              <AppText
                variant="small"
                color={p.current ? colors.text : colors.textMuted}
              >
                {p.range}
              </AppText>
              {p.current && (
                <Badge label={bi(lang, 'Now', 'अभी')} tone="warning" />
              )}
            </View>
          ))}
        </View>
      )}
      <AppText variant="caption" color={colors.textMuted}>
        {sourceLine(d.source, lang)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs, paddingVertical: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  periods: { gap: spacing.xs, paddingTop: spacing.xs },
  period: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
