import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, PressableScale } from '@/components/common';
import { untilLabel, yoginiWindow } from '@/utils/dashaNow';
import type { GrahaCode, YoginiPeriod } from '@/services/api/modules/astrology';
import { formatDate } from '@/utils/format';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';

/** Yogini mahadashas with dates; the running one is highlighted and lists its antardashas. */
export function YoginiDashaList({
  periods,
  lang,
  lordLabel,
}: {
  periods: YoginiPeriod[];
  lang: KundaliLang;
  /** The lord's name in the chosen language. */
  lordLabel: (lord: GrahaCode) => string;
}) {
  const a = moduleColors.astrology;
  const [all, setAll] = useState(false);
  const shown = all ? periods : yoginiWindow(periods);
  return (
    <View style={styles.gap}>
      {shown.map(y => (
        <View
          key={y.yogini + y.start}
          style={[styles.row, y.current && { backgroundColor: a.light }]}
        >
          <View style={styles.head}>
            <AppText
              variant="small"
              weight={y.current ? '700' : '400'}
              color={y.current ? a.dark : colors.textSecondary}
              style={styles.flex}
            >
              {bi(lang, y.yogini, y.yoginiHi)} · {lordLabel(y.lord)} · {y.years}
              {bi(lang, ' yr', ' वर्ष')}
            </AppText>
            <AppText variant="caption" color={colors.textMuted}>
              {formatDate(y.start, lang)} – {formatDate(y.end, lang)}
              {y === periods[0] ? bi(lang, ' (balance)', ' (शेष)') : ''}
            </AppText>
          </View>
          {y.antardashas?.map(ad => (
            <View key={ad.yogini + ad.start} style={styles.sub}>
              <AppText
                variant="caption"
                weight={ad.current ? '700' : '400'}
                color={ad.current ? a.dark : colors.textMuted}
              >
                {bi(lang, y.yogini, y.yoginiHi)} / {bi(lang, ad.yogini, ad.yoginiHi)}
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {untilLabel(formatDate(ad.end, lang), lang)}
              </AppText>
            </View>
          ))}
        </View>
      ))}
      {shown.length < periods.length || all ? (
        <PressableScale
          onPress={() => setAll(!all)}
          accessibilityRole="button"
          style={styles.more}
        >
          <AppText variant="small" weight="700" color={a.main}>
            {all
              ? bi(lang, 'Show fewer', 'कम दिखाएँ')
              : bi(
                  lang,
                  `Show all ${periods.length} periods`,
                  `सभी ${periods.length} दशाएँ दिखाएँ`,
                )}
          </AppText>
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.xs },
  row: { padding: spacing.sm, borderRadius: radius.sm, gap: spacing.xs },
  head: { gap: 2 },
  more: { paddingVertical: spacing.sm, alignItems: 'center' },
  flex: { flex: 1 },
  sub: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginLeft: spacing.md,
  },
});
