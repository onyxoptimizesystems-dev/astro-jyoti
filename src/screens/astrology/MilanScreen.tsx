import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { skipToken } from '@reduxjs/toolkit/query';
import {
  AppText,
  Badge,
  Card,
  ChipGroup,
  Divider,
  FadeInView,
  HeroHeader,
  InfoNote,
  ProgressRing,
  QueryView,
  Screen,
  SectionHeader,
  SkeletonList,
  SkeletonReport,
} from '@/components/common';
import { DataTable, KootaRow } from '@/components/astrology';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import {
  useGetBirthProfilesQuery,
  useGetMilanQuery,
} from '@/services/api/modules/astrology';
import {
  MILAN_BAND_TONE,
  defaultPair,
  doshaStatus,
  formatGuna,
  pairReady,
  personRows,
  profileOptions,
  scorePercent,
  type MilanPair,
} from '@/utils/milan';
import { DISCLAIMER } from '@/utils/modules';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;

export function MilanScreen(_: MainScreenProps<typeof ROUTES.KUNDLI_MILAN>) {
  const profiles = useGetBirthProfilesQuery();
  const [pair, setPair] = useState<MilanPair>({ boyId: null, girlId: null });
  // Pre-select a likely pair once the saved profiles arrive.
  const saved = profiles.data;
  useEffect(() => {
    if (saved) setPair(p => (p.boyId || p.girlId ? p : defaultPair(saved)));
  }, [saved]);

  const milan = useGetMilanQuery(
    pairReady(pair)
      ? { boyProfileId: pair.boyId, girlProfileId: pair.girlId }
      : skipToken,
  );

  return (
    <Screen
      header={
        <HeroHeader
          eyebrow="कुंडली मिलान"
          title="Kundli Milan"
          subtitle="Ashtakoota guna matching out of 36"
          from={C.dark}
          to={C.main}
          back
        />
      }
    >
      <QueryView
        query={profiles}
        skeleton={<SkeletonList count={2} />}
        isEmpty={d => d.length < 2}
        empty={
          <InfoNote text="Save birth details for both people first; matching needs two profiles." />
        }
      >
        {items => {
          const options = profileOptions(items);
          return (
            <Card style={styles.gap}>
              <SectionHeader title="Boy" />
              <ChipGroup
                options={options}
                value={pair.boyId}
                onChange={boyId => setPair(p => ({ ...p, boyId }))}
                color={C.main}
                scroll
              />
              <SectionHeader title="Girl" />
              <ChipGroup
                options={options}
                value={pair.girlId}
                onChange={girlId => setPair(p => ({ ...p, girlId }))}
                color={C.main}
                scroll
              />
              {pair.boyId && pair.boyId === pair.girlId && (
                <InfoNote tone="warning" text="Pick two different people." />
              )}
            </Card>
          );
        }}
      </QueryView>

      {pairReady(pair) && (
        <QueryView query={milan} skeleton={<SkeletonReport />}>
          {m => (
            <FadeInView style={styles.gap}>
              <Card style={styles.center}>
                <ProgressRing
                  value={scorePercent(m)}
                  color={C.main}
                  centerText={`${formatGuna(m.total)}/${m.max}`}
                  label="gunas"
                />
                <Badge
                  label={m.verdict.label}
                  tone={MILAN_BAND_TONE[m.verdict.band]}
                />
                <AppText
                  variant="small"
                  color={colors.textSecondary}
                  align="center"
                >
                  {m.verdict.text}
                </AppText>
              </Card>

              <Card>
                <SectionHeader title="Doshas" />
                {m.doshas.map((d, i) => {
                  const s = doshaStatus(d);
                  return (
                    <View key={d.name} style={styles.dosha}>
                      {i > 0 && <Divider />}
                      <View style={styles.head}>
                        <AppText variant="bodyStrong" style={styles.flex}>
                          {d.name}
                        </AppText>
                        <Badge label={s.label} tone={s.tone} />
                      </View>
                      <AppText variant="small" color={colors.textSecondary}>
                        {d.note}
                      </AppText>
                    </View>
                  );
                })}
              </Card>

              <Card>
                <SectionHeader
                  title="The eight kootas"
                  subtitle="Points scored out of each koota's maximum"
                />
                {m.kootas.map((k, i) => (
                  <View key={k.key}>
                    {i > 0 && <Divider />}
                    <KootaRow koota={k} />
                  </View>
                ))}
              </Card>

              <Card>
                <SectionHeader
                  title="Side by side"
                  subtitle="From each Moon's sign and nakshatra"
                />
                <DataTable
                  headers={['', m.boy.name, m.girl.name]}
                  rows={personRows(m)}
                  flex={[1, 1.3, 1.3]}
                />
              </Card>

              {m.notes.map(n => (
                <InfoNote key={n} text={n} />
              ))}
              <InfoNote text={DISCLAIMER} />
            </FadeInView>
          )}
        </QueryView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  center: { alignItems: 'center', gap: spacing.sm },
  dosha: { gap: spacing.xs, paddingVertical: spacing.xs },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
