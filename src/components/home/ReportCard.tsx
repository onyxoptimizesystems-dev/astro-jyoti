import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, PressableScale } from '@/components/common';
import type { ReportSummary } from '@/services/api/modules/reports';
import { formatDate, scoreBand } from '@/utils/format';
import { getModule } from '@/utils/modules';
import { bandColors, colors, moduleColors, radius, shadows, spacing } from '@/utils/theme';

/** One report in a list (Home "recent", Reports tab). */
export function ReportCard({ report, onPress }: { report: ReportSummary; onPress: () => void }) {
  const mod = getModule(report.module);
  const c = moduleColors[report.module];
  const Icon = mod.icon;
  const band = report.score !== null ? bandColors[scoreBand(report.score)] : null;

  return (
    <PressableScale onPress={onPress} style={[styles.card, shadows.sm]} accessibilityLabel={report.title}>
      <View style={[styles.icon, { backgroundColor: c.light }]}>
        <Icon size={20} color={c.main} />
      </View>
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {report.title}
        </AppText>
        <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
          {mod.title} · {report.subtitle} · {formatDate(report.createdAt)}
        </AppText>
      </View>
      {band && report.score !== null ? (
        <View style={[styles.score, { backgroundColor: band.light }]}>
          <AppText variant="bodyStrong" color={band.main}>
            {report.score}
          </AppText>
        </View>
      ) : (
        <Badge
          label={report.status === 'ready' ? 'Ready' : report.status === 'processing' ? 'Processing' : 'Failed'}
          tone={report.status === 'ready' ? 'success' : report.status === 'processing' ? 'warning' : 'danger'}
        />
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  icon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  score: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
