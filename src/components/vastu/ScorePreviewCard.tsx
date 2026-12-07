import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Card, Grid, StatTile } from '@/components/common';
import type { AnalysisPreview } from '@/services/api/modules/vastu';
import { humanize } from '@/utils/format';
import { bandColors, colors, radius, spacing } from '@/utils/theme';

/** Free score preview (POST /vastu/analyses/preview): score and counts, no details. */
export function ScorePreviewCard({ preview }: { preview: AnalysisPreview }) {
  const band = bandColors[preview.band];
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <View style={styles.text}>
          <AppText variant="label" color={colors.textMuted} uppercase>
            Score preview
          </AppText>
          <AppText variant="h3">{humanize(preview.grade)}</AppText>
        </View>
        <View style={[styles.score, { backgroundColor: band.light }]}>
          <AppText variant="h2" color={band.main}>
            {preview.overallScore}
          </AppText>
        </View>
      </View>
      <Grid columns={3}>
        <StatTile label="Defects" value={String(preview.defectCount)} background={colors.surfaceMuted} />
        <StatTile label="Major" value={String(preview.majorDefectCount)} background={colors.surfaceMuted} />
        <StatTile label="Strengths" value={String(preview.strengthCount)} background={colors.surfaceMuted} />
      </Grid>
      <AppText variant="small" color={colors.textMuted}>
        Confirm the plan and run the full analysis to see each finding with remedies.
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1 },
  score: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radius.pill, alignItems: 'center' },
});
