import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import {
  AppText,
  FadeInView,
  HeroHeader,
  InfoNote,
  QueryView,
  Screen,
  SectionHeader,
  SegmentedControl,
  SkeletonReport,
} from '@/components/common';
import {
  KpRectifyCandidateCard,
  KpRectifyRecordedCard,
} from '@/components/astrology';
import { useApplyBirthTime } from '@/hooks/useApplyBirthTime';
import { useKpRectify } from '@/hooks/useKpRectify';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { kpSourceLine } from '@/utils/kpPromises';
import { DEFAULT_RECTIFY_WINDOW, RECTIFY_WINDOWS } from '@/utils/kpRectify';
import { bi, KUNDALI_LANGS, KundaliLang } from '@/utils/kundaliYogas';
import { DISCLAIMER, DISCLAIMER_HI } from '@/utils/modules';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;
const WINDOW_OPTIONS = RECTIFY_WINDOWS.map(w => ({
  value: String(w),
  label: `±${w} min`,
}));

/** KP birth-time check: does the saved time fit the Ruling Planets now, and what fits better. */
export function KpRectifyScreen({
  route,
}: MainScreenProps<typeof ROUTES.KP_RECTIFY>) {
  const { profileId } = route.params;
  const [lang, setLang] = useState<KundaliLang>('en');
  const [span, setSpan] = useState(String(DEFAULT_RECTIFY_WINDOW));
  const { query, usedDevice } = useKpRectify(profileId, Number(span));
  const { apply, saving, savingTime } = useApplyBirthTime(profileId);
  return (
    <Screen
      header={
        <HeroHeader
          eyebrow="जन्म समय शोधन"
          title="Check birth time"
          subtitle={query.data?.name}
          from={C.dark}
          to={C.main}
          back
        />
      }
    >
      <SegmentedControl
        segments={KUNDALI_LANGS}
        value={lang}
        onChange={setLang}
      />
      <SegmentedControl
        segments={WINDOW_OPTIONS}
        value={span}
        onChange={setSpan}
      />
      <QueryView query={query} skeleton={<SkeletonReport />}>
        {r => (
          <FadeInView style={styles.gap}>
            <KpRectifyRecordedCard
              data={r}
              lang={lang}
              usedDevice={usedDevice}
            />
            {r.warTime && (
              <InfoNote text={bi(lang, r.warTime.text, r.warTime.textHi)} />
            )}
            <SectionHeader
              title={bi(lang, 'Times that fit', 'मेल खाने वाले समय')}
              subtitle={bi(
                lang,
                `Within ${r.windowMinutes} minutes of the saved time, best first`,
                `सहेजे गए समय के ${r.windowMinutes} मिनट के भीतर, सबसे अच्छा पहले`,
              )}
            />
            {r.candidates.length === 0 && (
              <AppText variant="body" color={colors.textSecondary}>
                {bi(
                  lang,
                  'No time in this window fits the Ruling Planets. Try a wider window, or check again later.',
                  'इस दायरे में कोई समय शासक ग्रहों से मेल नहीं खाता। बड़ा दायरा चुनें या बाद में फिर देखें।',
                )}
              </AppText>
            )}
            {r.candidates.map(c => (
              <KpRectifyCandidateCard
                key={`${c.clock}-${c.start}`}
                candidate={c}
                lang={lang}
                saving={saving && savingTime === c.profileTime}
                onUse={() => apply(r.recorded.time, c.profileTime)}
              />
            ))}
            {r.notes.map(n => (
              <InfoNote key={n.text} text={bi(lang, n.text, n.textHi)} />
            ))}
            <AppText variant="caption" color={colors.textMuted}>
              {kpSourceLine(r.source, lang)}
            </AppText>
            <InfoNote text={bi(lang, DISCLAIMER, DISCLAIMER_HI)} />
          </FadeInView>
        )}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
});
