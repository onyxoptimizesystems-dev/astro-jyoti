import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Clock } from 'lucide-react-native';
import { AppText, Badge, Button, Card } from '@/components/common';
import type { KpRectifyCandidate } from '@/services/api/modules/astrology';
import {
  clockNote,
  clockOf,
  dateTimeOf,
  lagnaLine,
  lordsLine,
  offsetLabel,
} from '@/utils/kpRectify';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, spacing } from '@/utils/theme';
import { KpRectifyChecksRow } from './KpRectifyChecksRow';

interface KpRectifyCandidateCardProps {
  candidate: KpRectifyCandidate;
  lang: KundaliLang;
  onUse: () => void;
  saving: boolean;
}

/** One suggested birth time: when, its lagna lords, the checks, and "use this time". */
export function KpRectifyCandidateCard({
  candidate: c,
  lang,
  onUse,
  saving,
}: KpRectifyCandidateCardProps) {
  const note = clockNote(c.clock, lang);
  return (
    <Card style={styles.gap}>
      <View style={styles.head}>
        <AppText variant="h3" style={styles.flex}>
          {dateTimeOf(c.suggested)}
        </AppText>
        <Badge label={offsetLabel(c.offsetMinutes, lang)} tone="info" />
      </View>
      {note && (
        <AppText variant="caption" color={colors.warning}>
          {note}
        </AppText>
      )}
      {c.includesRecorded && (
        <AppText variant="caption" color={colors.textMuted}>
          {bi(
            lang,
            'Your saved time falls in this stretch.',
            'आपका सहेजा गया समय इसी अवधि में आता है।',
          )}
        </AppText>
      )}
      <AppText variant="small" color={colors.textSecondary}>
        {bi(lang, 'Stretch', 'अवधि')} {clockOf(c.start)}–{clockOf(c.end)} ·{' '}
        {bi(lang, 'Lagna', 'लग्न')}{' '}
        {lagnaLine(c.lagnaSign, c.lagnaLongitude, lang)}
      </AppText>
      <AppText variant="small" color={colors.textSecondary}>
        {lordsLine(c.lords, lang)}
      </AppText>
      <KpRectifyChecksRow checks={c.checks} lang={lang} />
      <Button
        title={bi(lang, 'Use this time', 'यह समय रखें')}
        icon={Clock}
        variant="outline"
        size="sm"
        loading={saving}
        onPress={onUse}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
