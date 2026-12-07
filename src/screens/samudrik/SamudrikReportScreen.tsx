import React from 'react';
import { StyleSheet, View } from 'react-native';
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
import { ReadingCard } from '@/components/scan';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { useGetSamudrikReportQuery } from '@/services/api/modules/samudrik';
import { formatDate } from '@/utils/format';
import { DISCLAIMER } from '@/utils/modules';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.samudrik;

export function SamudrikReportScreen({ route }: MainScreenProps<typeof ROUTES.SAMUDRIK_REPORT>) {
  const query = useGetSamudrikReportQuery(route.params.reportId);
  const r = query.data;

  return (
    <Screen
      header={
        <HeroHeader
          eyebrow="Face reading"
          title={r?.faceShape ? `${r.faceShape} face` : 'Your reading'}
          subtitle={r ? formatDate(r.createdAt) : undefined}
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
              <SectionHeader title="Feature by feature" />
              <View style={styles.list}>
                {report.readings.map((rd, i) => (
                  <FadeInView key={rd.feature} index={i}>
                    <ReadingCard
                      title={rd.feature}
                      observation={rd.observation}
                      reading={rd.reading}
                      confidence={rd.confidence}
                      color={C.main}
                    />
                  </FadeInView>
                ))}
              </View>
            </View>
            <AppText variant="caption" color={colors.textMuted}>
              Face features are measured reliably; low-confidence items depend on light and angle.
            </AppText>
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
