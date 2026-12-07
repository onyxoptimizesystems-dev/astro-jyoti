import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, FadeInView, Header, QueryView, Screen, SegmentedControl, SkeletonList } from '@/components/common';
import { DirectionList, PadaList, PlanTypeList, ZoneList } from '@/components/vastu';
import {
  useGetVastuDirectionsQuery,
  useGetVastuEntrancePadasQuery,
  useGetVastuPlanTypesQuery,
  useGetVastuZonesQuery,
} from '@/services/api/modules/vastu';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.vastu;

type Tab = 'directions' | 'zones' | 'padas' | 'types';
const TABS = [
  { value: 'directions', label: 'Directions' },
  { value: 'zones', label: 'Zones' },
  { value: 'padas', label: 'Doors' },
  { value: 'types', label: 'Property' },
] as const;

const INTRO: Record<Tab, string> = {
  directions: 'Each direction has a ruling deity, planet and element. Rooms are judged by the direction they sit in.',
  zones: 'The plan is split into 16 zones of 22.5° from its centre, measured clockwise from true north.',
  padas: 'Each wall has 8 padas (door positions). Where the main door falls decides whether the entrance is auspicious.',
  types: 'How each type of property is analysed.',
};

/** Vastu basics: directions, 16 zones, entrance padas and property types (GET /vastu/reference/*). */
export function VastuReferenceScreen() {
  const [tab, setTab] = useState<Tab>('directions');
  // Only the open tab's list is fetched; each is cached once loaded.
  const directions = useGetVastuDirectionsQuery(undefined, { skip: tab !== 'directions' });
  const zones = useGetVastuZonesQuery(undefined, { skip: tab !== 'zones' });
  const padas = useGetVastuEntrancePadasQuery(undefined, { skip: tab !== 'padas' });
  const types = useGetVastuPlanTypesQuery(undefined, { skip: tab !== 'types' });
  const skeleton = <SkeletonList count={4} />;

  return (
    <Screen header={<Header title="Vastu basics" subtitle="Directions, zones and doors" />}>
      <SegmentedControl segments={TABS} value={tab} onChange={setTab} color={C.main} />
      <FadeInView key={tab} style={styles.gap}>
        <View>
          <AppText variant="small" color={colors.textSecondary}>
            {INTRO[tab]}
          </AppText>
        </View>
        {tab === 'directions' && <QueryView query={directions} skeleton={skeleton}>{d => <DirectionList directions={d} />}</QueryView>}
        {tab === 'zones' && <QueryView query={zones} skeleton={skeleton}>{d => <ZoneList zones={d} />}</QueryView>}
        {tab === 'padas' && <QueryView query={padas} skeleton={skeleton}>{d => <PadaList padas={d} />}</QueryView>}
        {tab === 'types' && <QueryView query={types} skeleton={skeleton}>{d => <PlanTypeList planTypes={d} />}</QueryView>}
      </FadeInView>
    </Screen>
  );
}

const styles = StyleSheet.create({ gap: { gap: spacing.md } });
