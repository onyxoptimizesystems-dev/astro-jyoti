import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Sun,
} from 'lucide-react-native';
import {
  AppText,
  Card,
  Divider,
  FadeInView,
  HeroHeader,
  IconButton,
  InfoNote,
  QueryView,
  Screen,
  SectionHeader,
  SkeletonReport,
  StatTile,
} from '@/components/common';
import {
  ChartLegend,
  DetailList,
  KundaliChart,
  PlanetRow,
} from '@/components/astrology';
import { chartMarks } from '@/utils/kundaliCharts';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { useGetVarshphalQuery } from '@/services/api/modules/astrology';
import {
  officerRows,
  varshphalBounds,
  varshphalRows,
} from '@/utils/kundaliSystems';
import { DISCLAIMER } from '@/utils/modules';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;

export function VarshphalScreen({
  route,
}: MainScreenProps<typeof ROUTES.VARSHPHAL>) {
  const { profileId } = route.params;
  /** Undefined until the user steps: the backend then picks the running year. */
  const [year, setYear] = useState<number>();
  const query = useGetVarshphalQuery({ profileId, year });
  // The last loaded year keeps the stepper usable while a new year loads or fails.
  const last = query.data;
  const shown = year ?? last?.year;
  const bounds = last ? varshphalBounds(last) : null;
  const step = (by: number) => shown !== undefined && setYear(shown + by);

  return (
    <Screen
      header={
        <HeroHeader
          eyebrow="वर्षफल"
          title="Varshphal"
          subtitle={last ? `${last.name} · annual chart` : undefined}
          from={C.dark}
          to={C.main}
          back
        />
      }
    >
      <Card style={styles.stepper}>
        <IconButton
          icon={ChevronLeft}
          accessibilityLabel="Previous year"
          onPress={() => step(-1)}
          color={C.main}
          disabled={!bounds || shown === undefined || shown <= bounds.min}
        />
        <View style={styles.flex}>
          <AppText variant="h3" align="center">
            {shown ?? '—'}
          </AppText>
          <AppText variant="caption" color={colors.textMuted} align="center">
            From the birthday that year to the next
          </AppText>
        </View>
        <IconButton
          icon={ChevronRight}
          accessibilityLabel="Next year"
          onPress={() => step(1)}
          color={C.main}
          disabled={!bounds || shown === undefined || shown >= bounds.max}
        />
      </Card>

      <QueryView query={query} skeleton={<SkeletonReport />}>
        {v => (
          <FadeInView style={styles.gap}>
            <View style={styles.row}>
              <StatTile
                label="Year lagna"
                value={v.lagnaSign}
                icon={Sun}
                color={C.main}
              />
              <StatTile
                label="Muntha"
                value={v.muntha.sign}
                icon={CalendarDays}
                color={C.main}
              />
            </View>
            <Card style={styles.center}>
              <KundaliChart
                chart={v.chart}
                firstHouseLabel="VARSHA"
                marks={chartMarks(v.planets)}
              />
              <ChartLegend full />
              <AppText
                variant="caption"
                color={colors.textMuted}
                align="center"
              >
                Chart at the solar return, cast for the birthplace · big numbers
                are signs (1 = Mesha)
              </AppText>
            </Card>
            <Card>
              <SectionHeader title="The year" />
              <DetailList rows={varshphalRows(v)} />
            </Card>
            <Card>
              <SectionHeader
                title="Panchadhikari"
                subtitle="The five office-bearers; the year lord is chosen from them"
              />
              <DetailList rows={officerRows(v)} />
            </Card>
            <Card>
              <SectionHeader title="Planets at the return" />
              {v.planets.map((p, i) => (
                <View key={p.code}>
                  {i > 0 && <Divider inset={52} />}
                  <PlanetRow planet={p} />
                </View>
              ))}
            </Card>
            {v.notes.map(n => (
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
  row: { flexDirection: 'row', gap: spacing.sm },
  center: { alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
