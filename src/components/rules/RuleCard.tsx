import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Card } from '@/components/common';
import type { Rule } from '@/services/api/modules/rules/types';
import { humanize } from '@/utils/format';
import { EFFECT_TONE, STATUS_TONE } from '@/utils/rules';
import { colors, spacing } from '@/utils/theme';

/** One rule in the review list: code, version, status, effect and its text. */
export function RuleCard({ rule, onPress }: { rule: Rule; onPress: () => void }) {
  return (
    <Card onPress={onPress}>
      <View style={styles.top}>
        <AppText variant="caption" color={colors.textMuted} style={styles.flex}>
          {rule.code} · v{rule.version} · {humanize(rule.scope)}
        </AppText>
        <Badge label={humanize(rule.status)} tone={STATUS_TONE[rule.status]} />
      </View>
      <AppText variant="bodyStrong" numberOfLines={2}>
        {rule.resultEn}
      </AppText>
      <View style={styles.badges}>
        <Badge label={humanize(rule.effect)} tone={EFFECT_TONE[rule.effect]} />
        <Badge label={`Severity ${rule.severity}`} tone="neutral" />
        {rule.confidence !== 'explicit' && <Badge label={humanize(rule.confidence)} tone="warning" />}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  flex: { flex: 1 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.sm },
});
