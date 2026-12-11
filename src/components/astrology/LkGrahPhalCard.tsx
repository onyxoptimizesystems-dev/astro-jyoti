import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Card } from '@/components/common';
import type { LkGrahPhal } from '@/services/api/modules/astrology';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { housesLabel, lkText, noteText, toneBadge, toneLabel } from '@/utils/lalKitab';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;

/** Grah phal: one planet's Lal Kitab reading in its house, what adjusts it, and whom it touches. */
export function LkGrahPhalCard({ phal, lang }: { phal: LkGrahPhal; lang: KundaliLang }) {
  return (
    <Card>
      <View style={styles.head}>
        <AppText variant="bodyStrong" style={styles.title}>
          {grahaName(phal.code, lang)} · {housesLabel(phal.house, lang)}
        </AppText>
        <Badge label={toneLabel(phal.tone, lang)} tone={toneBadge(phal.tone)} />
      </View>
      <AppText variant="small" color={C.dark} style={styles.gap}>
        “{lkText(phal.title, lang)}” · {phal.source}
      </AppText>
      <AppText variant="body" style={styles.gap}>
        {lkText(phal.text, lang)}
      </AppText>
      {phal.alt && (
        <AppText variant="small" color={colors.textMuted} style={styles.gap}>
          {bi(lang, 'If troubled', 'मंदा हो तो')}: {lkText(phal.alt, lang)}
        </AppText>
      )}
      {phal.notes.map(n => (
        <AppText key={`${n.code}-${n.en}`} variant="small" style={styles.note}>
          • {noteText(n, lang)}
        </AppText>
      ))}
      <View style={styles.foot}>
        <AppText variant="caption" color={colors.textMuted}>
          {bi(lang, 'Touches', 'असर')}: {lkText(phal.relatives, lang)}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {bi(lang, 'Things', 'चीज़ें')}: {lkText(phal.things, lang)} · {bi(lang, 'Work', 'काम')}:{' '}
          {lkText(phal.trades, lang)}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {lkText(phal.timing, lang)}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1 },
  gap: { marginTop: spacing.sm },
  note: { marginTop: spacing.xxs },
  foot: { marginTop: spacing.sm, gap: spacing.xxs },
});
