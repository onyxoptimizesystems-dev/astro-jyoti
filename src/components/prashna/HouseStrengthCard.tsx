import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, BadgeTone, Card, ProgressBar, SectionHeader } from '@/components/common';
import type { HouseScore } from '@/services/api/modules/prashna';
import { citation, HOUSE_LABELS } from '@/utils/prashna';
import { colors, spacing } from '@/utils/theme';

const TONE: Record<HouseScore['label'], { tone: BadgeTone; color: string }> = {
  strong: { tone: 'success', color: colors.success },
  moderate: { tone: 'warning', color: colors.warning },
  weak: { tone: 'danger', color: colors.danger },
};

/** House-strength score (PKV) with the factors that built it. */
export function HouseStrengthCard({ score, hindi = false }: { score: HouseScore; hindi?: boolean }) {
  const t = TONE[score.label];
  return (
    <Card>
      <SectionHeader
        title={hindi ? `${score.house}वें भाव का बल` : `Strength of house ${score.house}`}
        subtitle={hindi ? 'यह उत्तर कितना मज़बूत है' : 'How strongly the answer holds'}
      />
      <View style={styles.head}>
        <AppText variant="h2" color={t.color}>
          {score.score}/100
        </AppText>
        <Badge label={HOUSE_LABELS[score.label]} tone={t.tone} />
      </View>
      <ProgressBar value={score.score / 100} color={t.color} />
      <View style={styles.list}>
        {score.factors.map((f, i) => (
          <View key={`${i}-${f.text}`} style={styles.row}>
            <AppText variant="small" weight="700" color={f.points >= 0 ? colors.success : colors.danger} style={styles.pts}>
              {f.points > 0 ? `+${f.points}` : f.points}
            </AppText>
            <AppText variant="small" style={styles.flex}>
              {hindi ? f.textHi : f.text}
            </AppText>
          </View>
        ))}
      </View>
      <AppText variant="caption" color={colors.textMuted}>
        {citation(score.source)}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  list: { gap: spacing.xs, marginVertical: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
  pts: { width: 32 },
  flex: { flex: 1 },
});
