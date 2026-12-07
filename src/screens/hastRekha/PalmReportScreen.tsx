import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Badge,
  Card,
  Divider,
  FadeInView,
  HeroHeader,
  InfoNote,
  ListItem,
  QueryView,
  Screen,
  SectionHeader,
  SkeletonReport,
} from '@/components/common';
import { ReadingCard } from '@/components/scan';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { PalmMount, useGetPalmReportQuery } from '@/services/api/modules/hastRekha';
import { capitalize, formatDate } from '@/utils/format';
import { DISCLAIMER } from '@/utils/modules';
import { moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.hastRekha;

const PROMINENCE_TONE: Record<PalmMount['prominence'], 'success' | 'info' | 'neutral'> = {
  prominent: 'success',
  normal: 'info',
  flat: 'neutral',
};

export function PalmReportScreen({ route }: MainScreenProps<typeof ROUTES.PALM_REPORT>) {
  const query = useGetPalmReportQuery(route.params.reportId);
  const r = query.data;

  return (
    <Screen
      header={
        <HeroHeader
          eyebrow="Palm reading"
          title={r?.handType ?? 'Your reading'}
          subtitle={r ? `${capitalize(r.hand)} hand · ${formatDate(r.createdAt)}` : undefined}
          from={C.dark}
          to={C.main}
        />
      }
    >
      <QueryView query={query} skeleton={<SkeletonReport />}>
        {report => (
          <>
            {report.summary && (
              <FadeInView>
                <Card tint={C.light} elevated={false}>
                  <AppText variant="label" color={C.dark} uppercase>
                    Summary
                  </AppText>
                  <AppText variant="body" style={styles.summary}>
                    {report.summary}
                  </AppText>
                </Card>
              </FadeInView>
            )}

            <View>
              <SectionHeader title="Major lines" />
              <View style={styles.list}>
                {report.lines.map((l, i) => (
                  <FadeInView key={l.name} index={i}>
                    <ReadingCard
                      title={l.title}
                      observation={l.observation}
                      reading={l.reading}
                      strength={l.strength}
                      color={C.main}
                    />
                  </FadeInView>
                ))}
              </View>
            </View>

            <FadeInView index={report.lines.length}>
              <Card>
                <SectionHeader title="Mounts" />
                {report.mounts.map((m, i) => (
                  <View key={m.name}>
                    {i > 0 && <Divider />}
                    <ListItem
                      title={`${m.name} (${m.planet})`}
                      subtitle={m.reading}
                      right={<Badge label={capitalize(m.prominence)} tone={PROMINENCE_TONE[m.prominence]} />}
                    />
                  </View>
                ))}
              </Card>
            </FadeInView>

            <InfoNote text={DISCLAIMER} />
          </>
        )}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { marginTop: spacing.xs },
  list: { gap: spacing.md },
});
