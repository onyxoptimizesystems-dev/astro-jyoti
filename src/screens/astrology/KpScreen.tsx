import React from 'react';
import { StyleSheet } from 'react-native';
import {
  AppText,
  Card,
  FadeInView,
  HeroHeader,
  InfoNote,
  QueryView,
  Screen,
  SectionHeader,
  SkeletonReport,
} from '@/components/common';
import { ChartLegend, DataTable, KundaliChart } from '@/components/astrology';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { useGetKpChartQuery } from '@/services/api/modules/astrology';
import { formatDegrees } from '@/utils/astrology';
import {
  KP_LORD_HEADERS,
  kpCuspRows,
  kpPlanetRows,
  significatorRows,
} from '@/utils/kundaliSystems';
import { DISCLAIMER } from '@/utils/modules';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;
/** House / graha, position, then the four lords. */
const LORD_FLEX = [0.7, 1.6, 0.8, 0.8, 0.8, 0.8];

export function KpScreen({ route }: MainScreenProps<typeof ROUTES.KP_CHART>) {
  const query = useGetKpChartQuery(route.params.profileId);
  return (
    <Screen
      header={
        <HeroHeader
          eyebrow="कृष्णमूर्ति पद्धति"
          title="KP chart"
          subtitle={query.data?.name}
          from={C.dark}
          to={C.main}
          back
        />
      }
    >
      <QueryView query={query} skeleton={<SkeletonReport />}>
        {kp => (
          <FadeInView style={styles.gap}>
            <Card style={styles.center}>
              <KundaliChart chart={kp.chart} firstHouseLabel="CUSP 1" />
              <ChartLegend />
              <AppText
                variant="caption"
                color={colors.textMuted}
                align="center"
              >
                Placidus houses · each number is the sign on that cusp ·
                Krishnamurti ayanamsa {formatDegrees(kp.ayanamsa)}
              </AppText>
            </Card>
            <Card>
              <SectionHeader
                title="Cusps"
                subtitle="Sign, star, sub and sub-sub lord of each house cusp"
              />
              <DataTable
                headers={['#', 'Cusp', ...KP_LORD_HEADERS]}
                rows={kpCuspRows(kp.cusps)}
                flex={LORD_FLEX}
              />
            </Card>
            <Card>
              <SectionHeader title="Planets" subtitle="Lords of each graha" />
              <DataTable
                headers={['Graha', 'Position', ...KP_LORD_HEADERS]}
                rows={kpPlanetRows(kp.planets)}
                flex={LORD_FLEX}
              />
            </Card>
            <Card>
              <SectionHeader
                title="House significators"
                subtitle="A: in the star of an occupant · B: occupant · C: in the star of the owner · D: owner"
              />
              <DataTable
                headers={['#', 'A', 'B', 'C', 'D']}
                rows={significatorRows(kp.houseSignificators)}
                flex={[0.7, 1, 1, 1, 1]}
              />
            </Card>
            {kp.notes.map(n => (
              <InfoNote key={n} text={n} />
            ))}
            <InfoNote text={DISCLAIMER} />
          </FadeInView>
        )}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  center: { alignItems: 'center', gap: spacing.md },
});
