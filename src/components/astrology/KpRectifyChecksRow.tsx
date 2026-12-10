import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge } from '@/components/common';
import type { KpRectifyChecks } from '@/services/api/modules/astrology';
import { checkItems } from '@/utils/kpRectify';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, spacing } from '@/utils/theme';

interface KpRectifyChecksRowProps {
  checks: KpRectifyChecks;
  lang: KundaliLang;
}

/** Ticks for sign / star / sub / sub-sub / birth star, plus the retrograde rejection. */
export function KpRectifyChecksRow({ checks, lang }: KpRectifyChecksRowProps) {
  return (
    <View style={styles.gap}>
      <View style={styles.row}>
        {checkItems(checks, lang).map(i => (
          <Badge
            key={i.key}
            label={`${i.ok ? '✓' : '✗'} ${i.label}`}
            tone={i.ok ? 'success' : 'neutral'}
          />
        ))}
      </View>
      {checks.retrograde && (
        <AppText variant="caption" color={colors.warning}>
          {bi(
            lang,
            "Left out: the lagna sub lord is in a retrograde planet's star",
            'छोड़ा गया: लग्न का उप-स्वामी वक्री ग्रह के नक्षत्र में है',
          )}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.xs },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
