import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Card } from '@/components/common';
import type { KpPromise } from '@/services/api/modules/astrology';
import {
  KP_PROMISE_BADGES,
  kpCuspLine,
  kpSourceLine,
} from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, spacing } from '@/utils/theme';

interface KpPromiseCardProps {
  promise: KpPromise;
  lang: KundaliLang;
}

/** One life matter: whether its cusp sub lord promises it, why, and the book page. */
export function KpPromiseCard({ promise: p, lang }: KpPromiseCardProps) {
  const badge = KP_PROMISE_BADGES[p.status];
  return (
    <Card style={styles.gap}>
      <View style={styles.head}>
        <AppText variant="h3" style={styles.flex}>
          {bi(lang, p.title, p.titleHi)}
        </AppText>
        <Badge label={bi(lang, badge.en, badge.hi)} tone={badge.tone} />
      </View>
      <AppText variant="caption" color={colors.textMuted}>
        {kpCuspLine(p.cusp, p.cuspSubLord, lang)}
      </AppText>
      <AppText variant="body" color={colors.textSecondary}>
        {bi(lang, p.summary, p.summaryHi)}
      </AppText>
      {p.hints.map(h => (
        <AppText key={h.text} variant="small" color={colors.textSecondary}>
          • {bi(lang, h.text, h.textHi)}
        </AppText>
      ))}
      {p.reasons.map(r => (
        <AppText key={r.text} variant="small" color={colors.textMuted}>
          {bi(lang, r.text, r.textHi)}
        </AppText>
      ))}
      <AppText variant="caption" color={colors.textMuted}>
        {kpSourceLine(p.source, lang)}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.xs },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
