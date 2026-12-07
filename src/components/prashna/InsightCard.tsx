import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Card, Divider, SectionHeader } from '@/components/common';
import type { CategoryInsight } from '@/services/api/modules/prashna';
import { citation } from '@/utils/prashna';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.prashna;

/** Category panel: where to look, how they travel, which approach, the Moon marker… */
export function InsightCard({ insight, hindi = false }: { insight: CategoryInsight; hindi?: boolean }) {
  const note = hindi ? insight.noteHi : insight.note;
  return (
    <Card>
      <SectionHeader title={hindi ? insight.titleHi : insight.title} />
      {insight.items.map((item, i) => (
        <View key={item.code}>
          {i > 0 && <Divider />}
          <View style={styles.row}>
            <AppText variant="label" color={colors.textMuted} uppercase>
              {hindi ? item.labelHi : item.label}
            </AppText>
            <AppText variant="bodyStrong" color={C.dark}>
              {hindi ? item.valueHi : item.value}
            </AppText>
            <AppText variant="small" color={colors.textSecondary}>
              {hindi ? item.textHi : item.text}
            </AppText>
            <AppText variant="caption" color={colors.textMuted}>
              {citation(item.source)}
            </AppText>
          </View>
        </View>
      ))}
      {note && (
        <AppText variant="caption" color={colors.textMuted} style={styles.note}>
          {note}
        </AppText>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.xs, paddingVertical: spacing.sm },
  note: { marginTop: spacing.sm },
});
