import React from 'react';
import { StyleSheet } from 'react-native';
import { AppText, Card, SectionHeader } from '@/components/common';
import { colors, spacing } from '@/utils/theme';

interface LkLinesCardProps {
  title: string;
  subtitle?: string;
  lines: string[];
  /** Shown when there are no lines. */
  empty: string;
}

/** A titled card of bullet lines, used across the Lal Kitab facts and readings. */
export function LkLinesCard({ title, subtitle, lines, empty }: LkLinesCardProps) {
  return (
    <Card>
      <SectionHeader title={title} subtitle={subtitle} />
      {lines.length ? (
        lines.map(l => (
          <AppText key={l} variant="small" style={styles.line}>
            • {l}
          </AppText>
        ))
      ) : (
        <AppText variant="small" color={colors.textMuted}>
          {empty}
        </AppText>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  line: { marginTop: spacing.xxs },
});
