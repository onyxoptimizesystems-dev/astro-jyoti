import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CheckCircle2, FlaskConical, XCircle } from 'lucide-react-native';
import { AppText, Button, Card, Input } from '@/components/common';
import { colors, radius, spacing, typography } from '@/utils/theme';

interface RuleTestCardProps {
  facts: string;
  onFactsChange: (text: string) => void;
  onRun: () => void;
  running: boolean;
  matched: boolean | null;
  error: string | null;
}

/** Sample facts (JSON) in, "matches / doesn't match" out. */
export function RuleTestCard({ facts, onFactsChange, onRun, running, matched, error }: RuleTestCardProps) {
  return (
    <Card>
      <View style={styles.gap}>
        <View>
          <AppText variant="bodyStrong">Test this rule</AppText>
          <AppText variant="small" color={colors.textMuted}>
            Facts the condition sees for one room, door or plot (JSON).
          </AppText>
        </View>
        <Input
          value={facts}
          onChangeText={onFactsChange}
          multiline
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          style={styles.code}
          error={error ?? undefined}
          accessibilityLabel="Sample facts as JSON"
        />
        <Button title="Run test" icon={FlaskConical} variant="secondary" onPress={onRun} loading={running} />
        {matched !== null && (
          <View style={[styles.result, { backgroundColor: matched ? colors.successLight : colors.surfaceMuted }]}>
            {matched ? <CheckCircle2 size={18} color={colors.success} /> : <XCircle size={18} color={colors.textMuted} />}
            <AppText variant="bodyStrong" color={matched ? colors.success : colors.textSecondary}>
              {matched ? 'Matches — this rule would apply' : 'No match — this rule would not apply'}
            </AppText>
          </View>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  code: typography.code,
  result: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md },
});
