import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge } from '@/components/common';
import type { LkGroupReading } from '@/services/api/modules/astrology';
import { KundaliLang } from '@/utils/kundaliYogas';
import { lkText } from '@/utils/lalKitab';
import { lkGroupState, lkGroupTitle } from '@/utils/lkLife';
import { colors, spacing } from '@/utils/theme';

interface LkGroupBlockProps {
  g: LkGroupReading;
  lang: KundaliLang;
}

/** Three or more planets read together, above their pairs. */
export function LkGroupBlock({ g, lang }: LkGroupBlockProps) {
  const state = lkGroupState(g.state, lang);
  return (
    <View style={styles.block}>
      <View style={styles.row}>
        <AppText variant="bodyStrong" style={styles.flex}>
          {lkGroupTitle(g, lang)}
        </AppText>
        <Badge label={state.label} tone={state.tone} />
      </View>
      {g.lines.map(t => (
        <AppText key={t.en} variant="small">
          {lkText(t, lang)}
        </AppText>
      ))}
      <AppText variant="caption" color={colors.textMuted}>
        {g.source}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.xxs, marginTop: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
