import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { UserRoundCheck } from 'lucide-react-native';
import {
  AppText,
  Badge,
  Button,
  Card,
  Divider,
  FadeInView,
  HeroHeader,
  InfoNote,
  ListItem,
  ProgressRing,
  QueryView,
  Screen,
  SegmentedControl,
  SkeletonReport,
} from '@/components/common';
import { FindingCard, RoomInteriorReport, ZoneMap } from '@/components/vastu';
import { useJobPolling, useRunningEffect } from '@/hooks/useJobPolling';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { ScoreBand, useGetVastuAnalysisQuery } from '@/services/api/modules/vastu';
import { capitalize } from '@/utils/format';
import { bandColors, colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.vastu;
type Tab = 'defects' | 'strengths' | 'rooms' | 'interiors';
const TABS = [
  { value: 'defects', label: 'Defects' },
  { value: 'strengths', label: 'Strengths' },
  { value: 'rooms', label: 'Rooms' },
  { value: 'interiors', label: 'Interiors' },
] as const;

export function AnalysisResultScreen({ route }: MainScreenProps<typeof ROUTES.VASTU_ANALYSIS>) {
  const navigation = useNavigation();
  const poll = useJobPolling();
  const query = useGetVastuAnalysisQuery(route.params.analysisId, { pollingInterval: poll.interval });
  const status = query.data?.status;
  useRunningEffect(poll, status === 'queued' || status === 'processing');
  const [tab, setTab] = useState<Tab>('defects');
  const [focus, setFocus] = useState<string | undefined>();

  return (
    <Screen header={<HeroHeader eyebrow="Vastu report" title="Your Vastu score" from={C.dark} to={C.main} />}>
      <QueryView query={query} skeleton={<SkeletonReport />}>
        {a => {
          const r = a.result;
          if (!r) {
            return (
              <View style={styles.center}>
                <SkeletonReport />
                <AppText variant="small" color={colors.textMuted} align="center">
                  {a.status === 'failed' ? 'The analysis failed. Please try again.' : 'Analysing your plan…'}
                </AppText>
              </View>
            );
          }
          // Furniture verdicts for the map icons: any defect → red, else a strength → green.
          const itemTones: Record<string, 'good' | 'bad' | undefined> = {};
          for (const f of r.strengths) if (f.subjectId.includes('/')) itemTones[f.subjectId] = 'good';
          for (const f of r.defects) if (f.subjectId.includes('/')) itemTones[f.subjectId] = 'bad';
          const bands = Object.fromEntries(r.subjectScores.map(s => [s.subjectId, s.band])) as Record<string, ScoreBand>;
          return (
            <>
              <FadeInView style={styles.center}>
                <ProgressRing value={r.overallScore} color={bandColors[r.band].main} label="out of 100" />
                <Badge
                  label={capitalize(r.grade)}
                  color={bandColors[r.band].main}
                  background={bandColors[r.band].light}
                  style={styles.centered}
                />
                <AppText variant="small" color={colors.textSecondary} align="center">
                  {r.defects.length} defect{r.defects.length === 1 ? '' : 's'} · {r.strengths.length} strengths
                  {r.geometry.entrance ? ` · entrance pada ${r.geometry.entrance.padaCode} (${r.geometry.entrance.padaDeity})` : ''}
                </AppText>
              </FadeInView>

              <FadeInView index={1}>
                <Card padding={spacing.sm}>
                  <ZoneMap model={a.inputModel} bands={bands} highlightId={focus} itemTones={itemTones} />
                </Card>
              </FadeInView>

              <SegmentedControl segments={TABS} value={tab} onChange={setTab} color={C.main} />

              <View style={styles.list}>
                {tab === 'defects' &&
                  r.defects.map((f, i) => (
                    <FadeInView key={`${f.number}-${f.ruleCode}-${f.subjectId}`} index={i}>
                      <FindingCard finding={f} kind="defect" onFocus={setFocus} />
                    </FadeInView>
                  ))}
                {tab === 'strengths' &&
                  r.strengths.map((f, i) => (
                    <FadeInView key={`${f.number}-${f.ruleCode}-${f.subjectId}`} index={i}>
                      <FindingCard finding={f} kind="strength" onFocus={setFocus} />
                    </FadeInView>
                  ))}
                {tab === 'interiors' && (
                  <RoomInteriorReport
                    model={a.inputModel}
                    defects={r.defects}
                    strengths={r.strengths}
                    color={C.main}
                    light={C.light}
                  />
                )}
                {tab === 'rooms' && (
                  <Card>
                    {r.subjectScores.map((s, i) => (
                      <View key={s.subjectId}>
                        {i > 0 && <Divider />}
                        <ListItem
                          title={s.label}
                          subtitle={capitalize(s.scope)}
                          right={<Badge label={String(s.score)} color={bandColors[s.band].main} background={bandColors[s.band].light} />}
                          onPress={() => setFocus(s.subjectId)}
                          showChevron={false}
                        />
                      </View>
                    ))}
                  </Card>
                )}
              </View>

              <Button
                title="Get an expert review"
                icon={UserRoundCheck}
                variant="outline"
                onPress={() => navigation.navigate(ROUTES.PRICING)}
              />
              <InfoNote text={r.disclaimer} />
            </>
          );
        }}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.md },
  centered: { alignSelf: 'center' },
  list: { gap: spacing.md },
});
