import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Card } from '@/components/common';
import type { KpRectification } from '@/services/api/modules/astrology';
import {
  dateTimeOf,
  judgementLine,
  lagnaLine,
  lordsLine,
  verdictLine,
} from '@/utils/kpRectify';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, spacing } from '@/utils/theme';
import { KpRectifyChecksRow } from './KpRectifyChecksRow';

interface KpRectifyRecordedCardProps {
  data: KpRectification;
  lang: KundaliLang;
  /** Whether the device location was used (else the birthplace). */
  usedDevice: boolean;
}

/** The saved birth time: its lagna lords, how they meet the Ruling Planets, and the verdict. */
export function KpRectifyRecordedCard({
  data,
  lang,
  usedDevice,
}: KpRectifyRecordedCardProps) {
  const r = data.recorded;
  const fits = r.verdict === 'fits';
  return (
    <Card style={styles.gap}>
      <View style={styles.head}>
        <AppText variant="h3" style={styles.flex}>
          {bi(lang, 'Saved birth time', 'सहेजा गया जन्म समय')}
        </AppText>
        <Badge
          label={
            fits
              ? bi(lang, 'Fits', 'मेल खाता है')
              : bi(lang, 'Doubtful', 'संदिग्ध')
          }
          tone={fits ? 'success' : 'warning'}
        />
      </View>
      <AppText variant="body" weight="600">
        {dateTimeOf(r.time)}
      </AppText>
      <AppText variant="small" color={colors.textSecondary}>
        {bi(lang, 'Lagna', 'लग्न')}{' '}
        {lagnaLine(r.lagnaSign, r.lagnaLongitude, lang)} ·{' '}
        {lordsLine(r.lords, lang)}
      </AppText>
      <KpRectifyChecksRow checks={r.checks} lang={lang} />
      <AppText variant="body" color={colors.textSecondary}>
        {verdictLine(data, lang)}
      </AppText>
      <AppText variant="caption" color={colors.textMuted}>
        {judgementLine(data, lang)}
        {usedDevice
          ? ''
          : bi(
              lang,
              ' (location is off, so the birthplace is used)',
              ' (लोकेशन बंद है, इसलिए जन्म स्थान लिया गया)',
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
