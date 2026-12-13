import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Card, SectionHeader } from '@/components/common';
import type { LkMakaanSeat, LkTone } from '@/services/api/modules/astrology';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { lkText } from '@/utils/lalKitab';
import { lkSeatRows } from '@/utils/lkMakaan';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';

const C = moduleColors.astrology;
const TONE: Record<LkTone, string> = {
  good: colors.success,
  mixed: colors.warning,
  bad: colors.danger,
};

interface LkSeatPlanProps {
  seats: LkMakaanSeat[];
  lang: KundaliLang;
}

/** The home as a 3 × 3 plan: each part's ruling planet and the chart's planets in it. */
export function LkSeatPlan({ seats, lang }: LkSeatPlanProps) {
  const legend: [LkTone, string][] = [
    ['good', bi(lang, 'Good', 'अच्छा')],
    ['mixed', bi(lang, 'Mixed', 'मिला-जुला')],
    ['bad', bi(lang, 'Troubled', 'मंदा')],
  ];
  return (
    <Card>
      <SectionHeader
        title={bi(lang, 'Planet seats in your home', 'घर में ग्रहों की जगह')}
        subtitle={bi(
          lang,
          'North is at the top. Your planets are in colour. · AS p65, p424',
          'उत्तर ऊपर है। आपके ग्रह रंग में हैं। · AS p65, p424',
        )}
      />
      <View style={styles.plan}>
        {lkSeatRows(seats).map(row => (
          <View key={row[0].dir} style={styles.row}>
            {row.map(s => (
              <View key={s.dir} style={styles.cell}>
                <AppText variant="caption" color={colors.textMuted}>
                  {lkText(s.place, lang)}
                </AppText>
                <AppText variant="small" weight="600" color={C.dark}>
                  {grahaName(s.ruler, lang)}
                </AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  {bi(lang, 'House', 'खाना')} {s.houses.join(', ')}
                </AppText>
                {s.planets.map(p => (
                  <AppText
                    key={p.code}
                    variant="caption"
                    weight="600"
                    color={TONE[p.tone]}
                  >
                    {grahaName(p.code, lang)}
                  </AppText>
                ))}
              </View>
            ))}
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        {legend.map(([tone, label]) => (
          <AppText key={tone} variant="caption" color={TONE[tone]}>
            ● {label}
          </AppText>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  plan: { gap: spacing.xs, marginTop: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.xs },
  cell: {
    flex: 1,
    backgroundColor: C.light,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  legend: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
});
