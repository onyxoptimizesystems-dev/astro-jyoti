import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Card, Divider, SectionHeader, SegmentedControl } from '@/components/common';
import { ChartLegend, DetailList, KundaliChart, PlanetRow } from '@/components/astrology';
import type { Aroodha, PrashnaChartView } from '@/services/api/modules/prashna';
import { chartMarks } from '@/utils/kundaliCharts';
import { chartRows, lagnaSourceLabel } from '@/utils/prashna';
import { colors, moduleColors, spacing } from '@/utils/theme';

const VIEWS = [
  { value: 'd1', label: 'Rashi (D1)' },
  { value: 'd9', label: 'Navamsa (D9)' },
] as const;

/** The prashna chart (North Indian), with a D9 toggle, the moment's panchang and the planets. */
export function PrashnaChartCard({ chart, aroodha = null }: { chart: PrashnaChartView; aroodha?: Aroodha | null }) {
  const [view, setView] = useState<'d1' | 'd9'>('d1');
  return (
    <>
      <Card style={styles.center}>
        <SectionHeader
          title="Prashna chart"
          subtitle={
            lagnaSourceLabel(chart)
              ? `Planets for the moment you asked · lagna from your ${chart.lagnaSource}`
              : 'Cast for the moment you asked'
          }
        />
        <SegmentedControl segments={VIEWS} value={view} onChange={setView} color={moduleColors.prashna.main} />
        <KundaliChart
          chart={view === 'd1' ? chart.d1 : chart.d9}
          firstHouseLabel={view === 'd1' ? 'PRASHNA' : 'D9'}
          marks={view === 'd1' ? chartMarks(chart.planets) : undefined}
        />
        <ChartLegend full={view === 'd1'} />
        <AppText variant="caption" color={colors.textMuted} align="center">
          Whole-sign houses, Lahiri ayanamsa · big numbers are signs (1 = Mesha)
        </AppText>
      </Card>
      <Card>
        <SectionHeader title="The moment" />
        <DetailList rows={chartRows(chart, aroodha)} />
      </Card>
      <Card>
        <SectionHeader title="Planets" />
        {chart.planets.map((p, i) => (
          <View key={p.code}>
            {i > 0 && <Divider inset={52} />}
            <PlanetRow planet={p} />
          </View>
        ))}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  center: { gap: spacing.md, alignItems: 'stretch' },
});
