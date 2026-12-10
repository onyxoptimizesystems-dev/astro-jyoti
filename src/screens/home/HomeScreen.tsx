import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Bell, Crown, Lightbulb } from 'lucide-react-native';
import {
  AppText,
  Avatar,
  Card,
  FadeInView,
  GradientBackground,
  Grid,
  IconButton,
  PressableScale,
  QueryView,
  Screen,
  SectionHeader,
  Skeleton,
  SkeletonCard,
  SkeletonGrid,
} from '@/components/common';
import {
  ModuleCard,
  PanchangCard,
  ReportCard,
  SelfChartCard,
} from '@/components/home';
import { useOpenReport } from '@/hooks/useOpenReport';
import { useSelfChart } from '@/hooks/useSelfChart';
import { Mandala } from '@/images';
import { ROUTES } from '@/navigation/routes';
import { selectUser, useAppSelector } from '@/redux/hooks';
import { useGetDailyPanchangQuery } from '@/services/api/modules/astrology';
import { useGetHomeFeedQuery } from '@/services/api/modules/home';
import { APP_MODULES } from '@/utils/modules';
import { colors, radius, spacing } from '@/utils/theme';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Suprabhat' : h < 17 ? 'Namaste' : 'Shubh sandhya';
};

function HomeSkeleton() {
  return (
    <View style={styles.skeleton}>
      <Skeleton height={96} radius={radius.lg} />
      <SkeletonGrid count={4} />
      <SkeletonCard withMedia />
    </View>
  );
}

export function HomeScreen() {
  const navigation = useNavigation();
  const user = useAppSelector(selectUser);
  const feed = useGetHomeFeedQuery();
  // Today at the default place (Jaipur); the backend picks the date in the place's time zone.
  const panchang = useGetDailyPanchangQuery();
  const openReport = useOpenReport();
  // The user's own chart: running dasha, or a prompt to choose / add it.
  const self = useSelfChart();
  const language = useAppSelector(s => s.app.language);
  const refresh = () => {
    feed.refetch();
    panchang.refetch();
    self.profiles.refetch();
  };

  return (
    <Screen
      inTabs
      safeTop
      onRefresh={refresh}
      refreshing={feed.isFetching && !feed.isLoading}
    >
      <View style={styles.top}>
        <Avatar name={user?.name ?? 'Guest'} />
        <View style={styles.flex}>
          <AppText variant="small" color={colors.textMuted}>
            {greeting()},
          </AppText>
          <AppText variant="h2" numberOfLines={1}>
            {feed.data?.greetingName ?? user?.name?.split(' ')[0] ?? ''}
          </AppText>
        </View>
        <IconButton
          icon={Bell}
          accessibilityLabel="Notifications"
          badge={feed.data?.unreadNotifications}
          onPress={() => navigation.navigate(ROUTES.NOTIFICATIONS)}
        />
      </View>

      <QueryView query={feed} skeleton={<HomeSkeleton />}>
        {data => (
          <>
            {user?.plan !== 'plus' && (
              <FadeInView>
                <PressableScale
                  onPress={() => navigation.navigate(ROUTES.PRICING)}
                  style={styles.plus}
                >
                  <GradientBackground from={colors.primary} to="#4A2C8F" />
                  <View style={styles.plusArt}>
                    <Mandala size={150} color={colors.gold} opacity={0.35} />
                  </View>
                  <Crown size={22} color={colors.gold} />
                  <AppText variant="h3" color={colors.textOnDark}>
                    Get every module with Plus
                  </AppText>
                  <AppText variant="small" color={colors.textOnDarkMuted}>
                    1 home Vastu report a year · unlimited Prashna · ₹199/month
                  </AppText>
                </PressableScale>
              </FadeInView>
            )}

            <FadeInView index={1}>
              <SectionHeader
                title="Explore"
                actionLabel="See all"
                onAction={() =>
                  navigation.navigate(ROUTES.TABS, { screen: ROUTES.EXPLORE })
                }
              />
              <Grid columns={2}>
                {APP_MODULES.slice(0, 4).map(m => (
                  <ModuleCard
                    key={m.key}
                    module={m}
                    onPress={() => navigation.navigate(m.route)}
                  />
                ))}
              </Grid>
            </FadeInView>

            {self.state && (
              <FadeInView index={2}>
                <SelfChartCard
                  state={self.state}
                  kundali={self.kundali.data}
                  loading={self.kundali.isLoading}
                  lang={language}
                  onOpen={profileId =>
                    navigation.navigate(ROUTES.KUNDALI, { profileId })
                  }
                  onChoose={self.choose}
                  onAdd={() => navigation.navigate(ROUTES.KUNDALI_FORM)}
                />
              </FadeInView>
            )}

            <FadeInView index={2}>
              <QueryView query={panchang} skeleton={<SkeletonCard />}>
                {p => <PanchangCard panchang={p} />}
              </QueryView>
            </FadeInView>

            <FadeInView index={3}>
              <Card tint={colors.goldLight} elevated={false}>
                <View style={styles.tipRow}>
                  <Lightbulb size={20} color={colors.warning} />
                  <AppText variant="bodyStrong" style={styles.flex}>
                    {data.dailyTip.title}
                  </AppText>
                </View>
                <AppText
                  variant="small"
                  color={colors.textSecondary}
                  style={styles.tipBody}
                >
                  {data.dailyTip.body}
                </AppText>
              </Card>
            </FadeInView>

            {data.recentReports.length > 0 && (
              <FadeInView index={4}>
                <SectionHeader
                  title="Recent reports"
                  actionLabel="All reports"
                  onAction={() =>
                    navigation.navigate(ROUTES.TABS, { screen: ROUTES.REPORTS })
                  }
                />
                <View style={styles.list}>
                  {data.recentReports.map(r => (
                    <ReportCard
                      key={r.id}
                      report={r}
                      onPress={() => openReport(r)}
                    />
                  ))}
                </View>
              </FadeInView>
            )}
          </>
        )}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  skeleton: { gap: spacing.xl },
  plus: {
    gap: spacing.xs,
    padding: spacing.xl,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  plusArt: { position: 'absolute', right: -30, top: -20 },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  tipBody: { marginTop: spacing.xs },
  list: { gap: spacing.md },
});
