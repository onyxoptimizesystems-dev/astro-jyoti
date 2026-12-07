import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CalendarCheck, CalendarX, Sparkles } from 'lucide-react-native';
import { AppText, Card, StatTile } from '@/components/common';
import type { MuhuratResult } from '@/services/api/modules/vastu';
import { bestMuhuratDay, Lang, muhuratShortDate, pick } from '@/utils/muhurat';
import { colors, spacing } from '@/utils/theme';

interface MuhuratSummaryProps {
  result: MuhuratResult;
  lang: Lang;
  color: { main: string; light: string };
}

/** Counts for the range and the single best day. */
export function MuhuratSummary({ result, lang, color }: MuhuratSummaryProps) {
  const best = bestMuhuratDay(result.days);
  const { counts } = result;
  return (
    <Card tint={color.light}>
      <AppText variant="label" color={color.main} uppercase>
        {pick(lang, 'Best day in this range', 'इस अवधि का श्रेष्ठ दिन')}
      </AppText>
      <AppText variant="h2">
        {best
          ? `${muhuratShortDate(best.date)} · ${pick(lang, best.panchang.vara, best.panchang.varaHi)}`
          : pick(lang, 'No suitable day', 'कोई उपयुक्त दिन नहीं')}
      </AppText>
      <AppText variant="small" color={colors.textSecondary}>
        {best
          ? `${pick(lang, best.panchang.tithi, best.panchang.tithiHi)} · ${pick(lang, best.panchang.nakshatra, best.panchang.nakshatraHi)}`
          : pick(lang, 'Try a longer range.', 'अधिक लंबी अवधि चुनें।')}
      </AppText>
      <View style={styles.grid}>
        <StatTile label={pick(lang, 'Excellent', 'उत्तम')} value={String(counts.excellent)} icon={Sparkles} color={colors.success} background={colors.surface} />
        <StatTile label={pick(lang, 'Good / fair', 'शुभ / सामान्य')} value={String(counts.good + counts.fair)} icon={CalendarCheck} color={color.main} background={colors.surface} />
        <StatTile label={pick(lang, 'Avoid', 'वर्जित')} value={String(counts.avoid)} icon={CalendarX} color={colors.danger} background={colors.surface} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
});
