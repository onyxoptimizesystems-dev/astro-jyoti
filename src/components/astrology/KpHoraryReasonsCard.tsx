import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Card } from '@/components/common';
import type { KpText } from '@/services/api/modules/astrology';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, spacing } from '@/utils/theme';

interface KpHoraryReasonsCardProps {
  reasons: KpText[];
  lang: KundaliLang;
}

/** Why: radicality, the retrograde test and the cusp sub lord, one line each. */
export function KpHoraryReasonsCard({
  reasons,
  lang,
}: KpHoraryReasonsCardProps) {
  return (
    <Card style={styles.gap}>
      <AppText variant="h3">
        {bi(lang, 'How it was judged', 'कैसे देखा गया')}
      </AppText>
      {reasons.map(r => (
        <View key={r.text} style={styles.row}>
          <AppText variant="body" color={colors.textMuted}>
            •
          </AppText>
          <AppText
            variant="body"
            color={colors.textSecondary}
            style={styles.flex}
          >
            {bi(lang, r.text, r.textHi)}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
});
