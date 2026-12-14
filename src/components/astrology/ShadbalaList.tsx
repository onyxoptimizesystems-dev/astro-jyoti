import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Divider, ProgressBar } from '@/components/common';
import type { Shadbala } from '@/services/api/modules/astrology';
import { grahaName } from '@/utils/kpPromises';
import { byRank, isStrong, shadbalaParts } from '@/utils/kundaliSystems';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, spacing } from '@/utils/theme';

/** Bars fill to this multiple of the required rupas. */
const FULL_RATIO = 2;

/** Each graha's Shad Bala against its required rupas, strongest first. */
export function ShadbalaList({
  shadbala,
  lang = 'en',
}: {
  shadbala: Shadbala;
  lang?: KundaliLang;
}) {
  return (
    <View>
      {byRank(shadbala.rows).map((r, i) => (
        <View key={r.graha}>
          {i > 0 && <Divider />}
          <View style={styles.item}>
            <View style={styles.head}>
              <AppText variant="bodyStrong" style={styles.flex}>
                {r.rank}. {grahaName(r.graha, lang)}
              </AppText>
              <AppText variant="small" color={colors.textSecondary}>
                {r.rupas.toFixed(2)} / {r.requiredRupas}{' '}
                {bi(lang, 'rupas', 'रूप')}
              </AppText>
              <Badge
                label={
                  isStrong(r)
                    ? bi(lang, 'Strong', 'बली')
                    : bi(lang, 'Weak', 'निर्बल')
                }
                tone={isStrong(r) ? 'success' : 'warning'}
              />
            </View>
            <ProgressBar
              value={r.ratio / FULL_RATIO}
              color={isStrong(r) ? colors.success : colors.warning}
              height={6}
            />
            <AppText variant="caption" color={colors.textMuted}>
              {shadbalaParts(r, lang)}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { gap: spacing.xs, paddingVertical: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
