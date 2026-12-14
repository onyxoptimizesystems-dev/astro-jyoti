import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Card,
  Divider,
  QueryView,
  Skeleton,
} from '@/components/common';
import { useGetTransitQuery } from '@/services/api/modules/astrology';
import { transitLine } from '@/utils/astrology';
import { formatDate } from '@/utils/format';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';
import { grahaCode, vedicName } from '@/utils/vedicNames';
import { ChartLegend } from './ChartLegend';
import { KundaliChart } from './KundaliChart';

/** Gochar for one profile: today's grahas drawn in the natal houses, with a row per graha. */
export function TransitPanel({
  profileId,
  lang = 'en',
}: {
  profileId: string;
  lang?: KundaliLang;
}) {
  const query = useGetTransitQuery({ profileId });
  const C = moduleColors.astrology;

  return (
    <QueryView query={query} skeleton={<Skeleton height={360} />}>
      {t => (
        <View style={styles.gap}>
          <Card style={styles.center}>
            <KundaliChart chart={t.chart} firstHouseLabel={bi(lang, 'NATAL LAGNA', 'जन्म लग्न')}
              lang={lang}
            />
            <ChartLegend lang={lang} />
            <AppText variant="caption" color={colors.textMuted} align="center">
              {bi(
                lang,
                `Grahas on ${t.date} in your houses · ${t.natalLagnaSign} lagna in house 1 · Moon sign ${t.natalMoonSign} · numbers are signs (1 = Mesha)`,
                `${formatDate(
                  t.date,
                  lang,
                )} के ग्रह आपके भावों में · भाव 1 में ${vedicName(
                  'sign',
                  t.natalLagnaSign,
                  lang,
                )} लग्न · चन्द्र राशि ${vedicName(
                  'sign',
                  t.natalMoonSign,
                  lang,
                )} · अंक राशियाँ हैं (1 = मेष)`,
              )}
            </AppText>
          </Card>
          <Card>
            {t.planets.map((p, i) => (
              <View key={p.code}>
                {i > 0 && <Divider inset={52} />}
                <View style={styles.row}>
                  <View style={[styles.code, { backgroundColor: C.light }]}>
                    <AppText variant="bodyStrong" color={C.dark}>
                      {grahaCode(p.code, lang)}
                    </AppText>
                  </View>
                  <View style={styles.flex}>
                    <AppText variant="bodyStrong">
                      {vedicName('graha', p.name, lang)}
                      {p.retrograde ? bi(lang, ' (R)', ' (वक्री)') : ''}
                    </AppText>
                    <AppText variant="caption" color={colors.textMuted}>
                      {transitLine(p, lang)}
                    </AppText>
                  </View>
                </View>
              </View>
            ))}
          </Card>
        </View>
      )}
    </QueryView>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  center: { alignItems: 'center', gap: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  code: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1, gap: 2 },
});
