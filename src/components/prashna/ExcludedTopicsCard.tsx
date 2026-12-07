import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ban, ChevronDown, ChevronUp } from 'lucide-react-native';
import { AppText, Card, Divider, PressableScale, SectionHeader } from '@/components/common';
import type { ExcludedTopic } from '@/services/api/modules/prashna';
import { colors, spacing } from '@/utils/theme';

/** "Questions we don't answer" — each topic opens to show why and where to ask instead. */
export function ExcludedTopicsCard({ topics }: { topics: ExcludedTopic[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Card>
      <SectionHeader title="Questions we don't answer" subtitle="इन प्रश्नों का उत्तर हम नहीं देते" />
      {topics.map((t, i) => {
        const expanded = open === t.code;
        const Chevron = expanded ? ChevronUp : ChevronDown;
        return (
          <View key={t.code}>
            {i > 0 && <Divider />}
            <PressableScale
              onPress={() => setOpen(expanded ? null : t.code)}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityLabel={t.title}
            >
              <View style={styles.row}>
                <Ban size={16} color={colors.textMuted} />
                <View style={styles.flex}>
                  <AppText variant="small" weight="600">
                    {t.title}
                  </AppText>
                  <AppText variant="caption" color={colors.textMuted}>
                    {t.titleHi}
                  </AppText>
                </View>
                <Chevron size={16} color={colors.textMuted} />
              </View>
            </PressableScale>
            {expanded && (
              <View style={styles.body}>
                <AppText variant="small" color={colors.textSecondary}>
                  {t.reason}
                </AppText>
                {t.redirect && (
                  <AppText variant="small" color={colors.textSecondary}>
                    {t.redirect}
                  </AppText>
                )}
              </View>
            )}
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  flex: { flex: 1 },
  body: { gap: spacing.xs, paddingLeft: spacing.xl, paddingBottom: spacing.sm },
});
