import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Card } from '@/components/common';
import type { KundaliYoga } from '@/services/api/modules/astrology';
import { bi, KundaliLang, sourceLine, yogaBadge } from '@/utils/kundaliYogas';
import { colors, spacing } from '@/utils/theme';

interface YogaCardProps {
  yoga: KundaliYoga;
  lang: KundaliLang;
}

/** One classical yoga: name, why it formed, what it gives, and the book it comes from. */
export function YogaCard({ yoga: y, lang }: YogaCardProps) {
  const badge = yogaBadge(y, lang);
  return (
    <Card style={styles.gap}>
      <View style={styles.head}>
        <AppText variant="h3" style={styles.flex}>
          {bi(lang, y.name, y.nameHi)}
        </AppText>
        <Badge label={badge.label} tone={badge.tone} />
      </View>
      <AppText variant="small" color={colors.textMuted}>
        {bi(lang, y.why, y.whyHi)}
      </AppText>
      <AppText variant="body" color={colors.textSecondary}>
        {bi(lang, y.result, y.resultHi)}
      </AppText>
      <AppText variant="caption" color={colors.textMuted}>
        {sourceLine(y.source, lang)}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.xs },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
