import React from 'react';
import { StyleSheet } from 'react-native';
import {
  FadeInView,
  HeroHeader,
  InfoNote,
  Screen,
  SegmentedControl,
} from '@/components/common';
import { KpReportView } from '@/components/astrology';
import { useKpReport } from '@/hooks/useKpReport';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setLanguage } from '@/redux/slices/appSlice';
import { ALL_KP_SECTIONS } from '@/utils/kpSections';
import { bi, KUNDALI_LANGS } from '@/utils/kundaliYogas';
import { DISCLAIMER, DISCLAIMER_HI } from '@/utils/modules';
import { moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;

/** The whole KP sub-module on one page (the Kundali KP tab shows it a section at a time). */
export function KpScreen({
  route,
  navigation,
}: MainScreenProps<typeof ROUTES.KP_CHART>) {
  const { profileId } = route.params;
  const report = useKpReport(profileId, ALL_KP_SECTIONS);
  const lang = useAppSelector(s => s.app.language);
  const dispatch = useAppDispatch();
  return (
    <Screen
      header={
        <HeroHeader
          eyebrow="कृष्णमूर्ति पद्धति"
          title="KP chart"
          subtitle={report.chart.data?.name}
          from={C.dark}
          to={C.main}
          back
        />
      }
    >
      <FadeInView style={styles.gap}>
        <SegmentedControl
          segments={KUNDALI_LANGS}
          value={lang}
          onChange={l => dispatch(setLanguage(l))}
          color={C.main}
        />
        <KpReportView
          report={report}
          sections={ALL_KP_SECTIONS}
          lang={lang}
          onRectify={() =>
            navigation.navigate(ROUTES.KP_RECTIFY, { profileId })
          }
          onHorary={() => navigation.navigate(ROUTES.KP_HORARY)}
        />
        <InfoNote text={bi(lang, DISCLAIMER, DISCLAIMER_HI)} />
      </FadeInView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
});
