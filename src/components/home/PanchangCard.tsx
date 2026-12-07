import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Moon, Sparkle, Sunrise, Sunset, TriangleAlert } from 'lucide-react-native';
import { AppText, Card, StatTile } from '@/components/common';
import type { DailyPanchang } from '@/services/api/modules/astrology';
import { clockLabel, timeRangeLabel } from '@/utils/astrology';
import { formatCalendarDate } from '@/utils/format';
import { colors, spacing } from '@/utils/theme';

/** Today's panchang at a glance, read at sunrise (free for everyone). */
export function PanchangCard({ panchang }: { panchang: DailyPanchang }) {
  return (
    <Card>
      <View style={styles.header}>
        <View style={styles.flex}>
          <AppText variant="label" color={colors.accentDark} uppercase>
            Aaj ka Panchang
          </AppText>
          <AppText variant="h3">{panchang.tithi}</AppText>
          <AppText variant="caption" color={colors.textMuted}>
            {panchang.vara} · {panchang.purnimantaMonth}
          </AppText>
        </View>
        <AppText variant="caption" color={colors.textMuted} align="right">
          {formatCalendarDate(panchang.date)}
          {'\n'}
          {panchang.location}
        </AppText>
      </View>
      <View style={styles.grid}>
        <StatTile label="Nakshatra" value={panchang.nakshatra} icon={Moon} background={colors.surfaceMuted} />
        <StatTile label="Yoga" value={panchang.yoga} icon={Sparkle} background={colors.surfaceMuted} />
      </View>
      <View style={styles.grid}>
        <StatTile label="Sunrise" value={clockLabel(panchang.sunrise)} icon={Sunrise} color={colors.accent} background={colors.surfaceMuted} />
        <StatTile label="Sunset" value={clockLabel(panchang.sunset)} icon={Sunset} color={colors.accent} background={colors.surfaceMuted} />
        <StatTile label="Rahu Kaal" value={timeRangeLabel(panchang.rahuKaal)} icon={TriangleAlert} color={colors.danger} background={colors.surfaceMuted} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.md, marginBottom: spacing.md },
  flex: { flex: 1 },
  grid: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
