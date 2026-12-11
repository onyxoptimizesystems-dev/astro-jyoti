import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Divider } from '@/components/common';
import type { LkHouseState } from '@/services/api/modules/astrology';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { housesLabel, planetList } from '@/utils/lalKitab';
import { colors, spacing } from '@/utils/theme';

/** The 12 fixed houses: who sits there, the house's karak and waker, and who aspects it. */
export function LkHouseList({ houses, lang }: { houses: LkHouseState[]; lang: KundaliLang }) {
  return (
    <View>
      {houses.map((h, i) => (
        <View key={h.house}>
          {i > 0 && <Divider />}
          <View style={styles.row}>
            <View style={styles.head}>
              <AppText variant="bodyStrong" style={styles.title}>
                {housesLabel(h.house, lang)} · {planetList(h.planets, lang)}
              </AppText>
              {h.sleeping && <Badge label={bi(lang, 'Sleeping', 'सोया')} tone="warning" />}
            </View>
            <AppText variant="small" color={colors.textMuted}>
              {bi(lang, 'Karak', 'कारक')}: {planetList(h.karak, lang)} ·{' '}
              {bi(lang, 'Wakes by', 'जगाने वाला')}: {grahaName(h.waker, lang)}
            </AppText>
            {h.aspectedBy.length > 0 && (
              <AppText variant="small" color={colors.textMuted}>
                {bi(lang, 'Aspected by', 'दृष्टि')}:{' '}
                {h.aspectedBy
                  .map(a => `${grahaName(a.planet, lang)} (${a.from}, ${a.pct}%)`)
                  .join(', ')}
              </AppText>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: spacing.sm, gap: spacing.xxs },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1 },
});
