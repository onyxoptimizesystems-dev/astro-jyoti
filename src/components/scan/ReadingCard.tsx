import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Card, ProgressBar } from '@/components/common';
import { colors, spacing } from '@/utils/theme';

interface ReadingCardProps {
  title: string;
  observation: string;
  reading: string;
  color: string;
  /** Measurement confidence (face) … */
  confidence?: 'high' | 'medium' | 'low';
  /** … or line strength 0..1 (palm). */
  strength?: number;
}

/** One observed feature and what the tradition reads from it (face & palm). */
export function ReadingCard({ title, observation, reading, color, confidence, strength }: ReadingCardProps) {
  return (
    <Card>
      <View style={styles.head}>
        <AppText variant="h3" style={styles.flex}>
          {title}
        </AppText>
        {confidence && (
          <Badge
            label={`${confidence} confidence`}
            tone={confidence === 'high' ? 'success' : confidence === 'medium' ? 'info' : 'warning'}
          />
        )}
      </View>
      <AppText variant="small" color={colors.textMuted}>
        {observation}
      </AppText>
      {strength !== undefined && (
        <View style={styles.bar}>
          <ProgressBar value={strength} color={color} height={6} />
        </View>
      )}
      <AppText variant="body" style={styles.reading}>
        {reading}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  flex: { flex: 1 },
  bar: { marginTop: spacing.sm },
  reading: { marginTop: spacing.sm },
});
