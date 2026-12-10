import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Card } from '@/components/common';
import type { KpHorary } from '@/services/api/modules/astrology';
import {
  horaryForLine,
  horaryJudgedLine,
  horaryLagnaLine,
  VERDICT_BADGES,
} from '@/utils/kpHorary';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, spacing } from '@/utils/theme';

interface KpHoraryVerdictCardProps {
  data: KpHorary;
  lang: KundaliLang;
  /** Whether the device location was used (else Jaipur). */
  usedDevice: boolean;
}

/** The answer: the question, the verdict, the number's lagna and where and when it was judged. */
export function KpHoraryVerdictCard({
  data: h,
  lang,
  usedDevice,
}: KpHoraryVerdictCardProps) {
  const badge = VERDICT_BADGES[h.verdict];
  const forLine = horaryForLine(h, lang);
  return (
    <Card style={styles.gap}>
      <View style={styles.head}>
        <AppText variant="h3" style={styles.flex}>
          {bi(lang, h.topic.title, h.topic.titleHi)}
        </AppText>
        <Badge label={bi(lang, badge.en, badge.hi)} tone={badge.tone} />
      </View>
      {forLine !== '' && (
        <AppText variant="small" color={colors.textSecondary}>
          {forLine}
        </AppText>
      )}
      <AppText variant="body" weight="600">
        {bi(lang, h.summary, h.summaryHi)}
      </AppText>
      <AppText variant="small" color={colors.textSecondary}>
        {horaryLagnaLine(h, lang)}
      </AppText>
      <AppText variant="caption" color={colors.textMuted}>
        {horaryJudgedLine(h, lang)}
        {usedDevice
          ? ''
          : bi(
              lang,
              ' (location is off, so Jaipur is used)',
              ' (स्थान बंद है, इसलिए जयपुर लिया गया)',
            )}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
