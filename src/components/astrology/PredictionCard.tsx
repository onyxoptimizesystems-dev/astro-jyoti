import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Card, PressableScale } from '@/components/common';
import type { Prediction } from '@/services/api/modules/astrology';
import {
  factorSign,
  FACTORS_PREVIEW,
  PREDICTION_TONES,
  visibleFactors,
} from '@/utils/predictions';
import { colors, spacing } from '@/utils/theme';

interface PredictionCardProps {
  prediction: Prediction;
  /** Module colour for the "show all" link. */
  color: string;
}

/** One life-area reading: tone, the reading, and the chart facts behind it. */
export function PredictionCard({ prediction: p, color }: PredictionCardProps) {
  const [expanded, setExpanded] = useState(false);
  const tone = PREDICTION_TONES[p.tone];
  const hidden = p.factors.length - FACTORS_PREVIEW;

  return (
    <Card>
      <View style={styles.head}>
        <AppText variant="h3" style={styles.flex}>
          {p.title}
        </AppText>
        <Badge label={tone.label} tone={tone.badge} />
      </View>
      {p.activeNow && (
        <Badge
          label="Active in the running dasha"
          tone="info"
          style={styles.active}
        />
      )}
      <AppText variant="body" color={colors.textSecondary}>
        {p.text}
      </AppText>
      <View style={styles.factors}>
        {visibleFactors(p.factors, expanded).map(f => (
          <View key={f.text} style={styles.factor}>
            <AppText
              variant="bodyStrong"
              color={f.points > 0 ? colors.success : colors.danger}
              style={styles.sign}
            >
              {factorSign(f)}
            </AppText>
            <AppText
              variant="small"
              color={colors.textSecondary}
              style={styles.flex}
            >
              {f.text}
            </AppText>
          </View>
        ))}
      </View>
      {hidden > 0 && (
        <PressableScale
          onPress={() => setExpanded(e => !e)}
          accessibilityRole="button"
          accessibilityLabel={
            expanded ? 'Show fewer reasons' : 'Show all reasons'
          }
        >
          <AppText variant="label" color={color}>
            {expanded ? 'Show less' : `Show ${hidden} more`}
          </AppText>
        </PressableScale>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  active: { alignSelf: 'flex-start', marginBottom: spacing.sm },
  flex: { flex: 1 },
  factors: { gap: spacing.xs, marginTop: spacing.md, marginBottom: spacing.sm },
  factor: { flexDirection: 'row', gap: spacing.sm },
  sign: { width: 12, textAlign: 'center' },
});
