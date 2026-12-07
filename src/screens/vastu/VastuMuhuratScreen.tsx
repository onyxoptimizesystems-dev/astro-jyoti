import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CalendarX } from 'lucide-react-native';
import {
  AppText,
  Card,
  ChipGroup,
  EmptyState,
  FadeInView,
  Header,
  InfoNote,
  QueryView,
  Screen,
  SectionHeader,
  SegmentedControl,
  Skeleton,
  SkeletonList,
} from '@/components/common';
import { MuhuratDayCard, MuhuratSummary } from '@/components/vastu';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import {
  MuhuratActivity,
  useGetMuhuratActivitiesQuery,
  useGetVastuMuhuratQuery,
} from '@/services/api/modules/vastu';
import {
  filterMuhuratDays,
  findCity,
  Lang,
  MUHURAT_CITIES,
  MUHURAT_RANGES,
  MuhuratFilter,
  MuhuratRange,
  pick,
} from '@/utils/muhurat';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';

const C = moduleColors.vastu;

const LANGS = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
] as const;
const FILTERS = [
  { value: 'auspicious', label: 'Auspicious days' },
  { value: 'all', label: 'All days' },
] as const;
const RANGES = MUHURAT_RANGES.map(r => ({ value: r, label: `${r} days` }));
const CITY_OPTIONS = MUHURAT_CITIES.map(c => ({ value: c.key, label: c.name }));

/** Vastu Muhurat: auspicious days for bhoomi pujan, foundation and griha pravesh. */
export function VastuMuhuratScreen({ route }: MainScreenProps<typeof ROUTES.VASTU_MUHURAT>) {
  const [activity, setActivity] = useState<MuhuratActivity>(route.params?.activity ?? 'griha_pravesh');
  const [cityKey, setCityKey] = useState(MUHURAT_CITIES[0].key);
  const [range, setRange] = useState<MuhuratRange>('30');
  const [filter, setFilter] = useState<MuhuratFilter>('auspicious');
  const [lang, setLang] = useState<Lang>('en');
  const [expanded, setExpanded] = useState<string | null>(null);

  const city = findCity(cityKey);
  const activities = useGetMuhuratActivitiesQuery();
  const muhurat = useGetVastuMuhuratQuery({
    activity,
    days: Number(range),
    lat: city.lat,
    lon: city.lon,
    tzOffsetMinutes: city.tzOffsetMinutes,
    place: city.name,
  });

  const info = activities.data?.find(a => a.key === activity);
  const activityOptions = (activities.data ?? []).map(a => ({ value: a.key, label: pick(lang, a.title, a.titleHi) }));

  return (
    <Screen
      header={<Header title="Vastu Muhurat" subtitle="वास्तु मुहूर्त" />}
      onRefresh={() => muhurat.refetch()}
      refreshing={muhurat.isFetching && !muhurat.isLoading}
    >
      <SegmentedControl segments={LANGS} value={lang} onChange={setLang} color={C.main} />

      <View style={styles.section}>
        <SectionHeader title={pick(lang, 'What are you planning?', 'आप क्या करने जा रहे हैं?')} />
        {activities.isLoading ? (
          <Skeleton width="100%" height={36} radius={radius.pill} />
        ) : (
          <ChipGroup options={activityOptions} value={activity} onChange={setActivity} color={C.main} />
        )}
        {info && (
          <Card>
            <AppText variant="body" color={colors.textSecondary}>
              {pick(lang, info.summary, info.summaryHi)}
            </AppText>
            <View style={styles.tips}>
              {(lang === 'hi' ? info.tipsHi : info.tips).map(t => (
                <AppText key={t} variant="small" color={colors.textMuted}>
                  {`•  ${t}`}
                </AppText>
              ))}
            </View>
          </Card>
        )}
      </View>

      <View style={styles.section}>
        <SectionHeader title={pick(lang, 'City', 'शहर')} subtitle={pick(lang, 'Sunrise and Rahu Kaal depend on the place', 'सूर्योदय व राहु काल स्थान पर निर्भर हैं')} />
        <ChipGroup options={CITY_OPTIONS} value={cityKey} onChange={setCityKey} color={C.main} scroll />
        <SegmentedControl segments={RANGES} value={range} onChange={setRange} color={C.main} />
      </View>

      <QueryView
        query={muhurat}
        skeleton={
          <View style={styles.section}>
            <Skeleton width="100%" height={170} radius={radius.lg} />
            <SkeletonList count={3} />
          </View>
        }
      >
        {result => {
          const days = filterMuhuratDays(result.days, filter);
          return (
            <View style={styles.section}>
              <MuhuratSummary result={result} lang={lang} color={C} />
              <SegmentedControl segments={FILTERS} value={filter} onChange={setFilter} color={C.main} />
              {days.length === 0 ? (
                <EmptyState
                  icon={CalendarX}
                  title={pick(lang, 'No auspicious days', 'कोई शुभ दिन नहीं')}
                  message={pick(lang, 'Try a longer range or see all days to know why.', 'अधिक लंबी अवधि चुनें या कारण जानने के लिए सभी दिन देखें।')}
                  actionLabel={pick(lang, 'Show all days', 'सभी दिन दिखाएं')}
                  onAction={() => setFilter('all')}
                  color={C.main}
                />
              ) : (
                days.map((d, i) => (
                  <FadeInView key={d.date} index={Math.min(i, 8)}>
                    <MuhuratDayCard
                      day={d}
                      lang={lang}
                      color={C}
                      expanded={expanded === d.date}
                      onToggle={() => setExpanded(e => (e === d.date ? null : d.date))}
                    />
                  </FadeInView>
                ))
              )}
              <AppText variant="caption" color={colors.textMuted}>
                {`${result.place.name ?? `${result.place.lat}, ${result.place.lon}`} · Source: ${result.activity.source.book}, p.${result.activity.source.pages}`}
              </AppText>
              <InfoNote text={result.disclaimer} />
            </View>
          );
        }}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  tips: { gap: spacing.xs, marginTop: spacing.sm },
});
