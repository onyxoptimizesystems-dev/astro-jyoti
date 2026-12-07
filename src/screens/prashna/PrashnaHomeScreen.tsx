import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Award,
  Baby,
  Briefcase,
  Droplets,
  GraduationCap,
  Handshake,
  Heart,
  HeartPulse,
  Home,
  LucideIcon,
  MessageCircleQuestion,
  MoonStar,
  Newspaper,
  Plane,
  Scale,
  Search,
  ShoppingBag,
  TrendingUp,
  UserRoundSearch,
  Wallet,
} from 'lucide-react-native';
import {
  Badge,
  Card,
  Divider,
  EmptyState,
  FadeInView,
  Grid,
  HeroHeader,
  IconTile,
  InfoNote,
  ListItem,
  QueryView,
  Screen,
  SectionHeader,
  SkeletonGrid,
  SkeletonList,
} from '@/components/common';
import { ExcludedTopicsCard, PrashnaIntroSheet } from '@/components/prashna';
import { useOneTimeNotice } from '@/hooks/useOneTimeNotice';
import { Mandala } from '@/images';
import { ROUTES } from '@/navigation/routes';
import {
  useGetPrashnaCategoriesQuery,
  useGetPrashnaExcludedTopicsQuery,
  useGetPrashnaHistoryQuery,
  Verdict,
} from '@/services/api/modules/prashna';
import { formatDate } from '@/utils/format';
import { moduleColors } from '@/utils/theme';

const C = moduleColors.prashna;

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  job: Briefcase,
  promotion: Award,
  marriage: Heart,
  health: HeartPulse,
  money: Wallet,
  property: Home,
  travel: Plane,
  lost: Search,
  missing: UserRoundSearch,
  court: Scale,
  children: Baby,
  news: Newspaper,
  education: GraduationCap,
  partnership: Handshake,
  buysell: ShoppingBag,
  trade: TrendingUp,
  water: Droplets,
};

const VERDICT_BADGE: Record<Verdict, { label: string; tone: 'success' | 'danger' | 'warning' | 'info' }> = {
  yes: { label: 'Favourable', tone: 'success' },
  no: { label: 'Not favourable', tone: 'danger' },
  delayed: { label: 'Delayed', tone: 'warning' },
  mixed: { label: 'Mixed', tone: 'info' },
};

export function PrashnaHomeScreen() {
  const navigation = useNavigation();
  const categories = useGetPrashnaCategoriesQuery();
  const history = useGetPrashnaHistoryQuery();
  const excluded = useGetPrashnaExcludedTopicsQuery();
  const intro = useOneTimeNotice('prashnaIntro');

  return (
    <Screen
      header={
        <HeroHeader
          eyebrow="प्रश्न शास्त्र"
          title="Ask a question"
          subtitle="The chart is cast for the exact moment you ask."
          from={C.dark}
          to={C.main}
          art={<Mandala size={200} />}
        />
      }
      onRefresh={history.refetch}
      refreshing={history.isFetching && !history.isLoading}
    >
      <View>
        <SectionHeader title="What is it about?" />
        <QueryView query={categories} skeleton={<SkeletonGrid count={6} />}>
          {cats => (
            <Grid columns={2}>
              {cats.map(cat => (
                <IconTile
                  key={cat.id}
                  title={cat.title}
                  subtitle={cat.titleHi}
                  icon={CATEGORY_ICONS[cat.id] ?? MessageCircleQuestion}
                  color={C.main}
                  background={C.light}
                  onPress={() => navigation.navigate(ROUTES.PRASHNA_ASK, { categoryId: cat.id })}
                />
              ))}
            </Grid>
          )}
        </QueryView>
      </View>

      <View>
        <SectionHeader title="Your questions" />
        <QueryView
          query={history}
          skeleton={<SkeletonList count={2} />}
          isEmpty={d => d.length === 0}
          empty={<EmptyState title="No questions yet" message="Pick a topic above to ask your first question." color={C.main} />}
        >
          {items => (
            <FadeInView>
              <Card>
                {items.map((q, i) => (
                  <View key={q.id}>
                    {i > 0 && <Divider inset={50} />}
                    <ListItem
                      icon={CATEGORY_ICONS[q.categoryId] ?? MessageCircleQuestion}
                      iconColor={C.main}
                      iconBackground={C.light}
                      title={q.question}
                      subtitle={`${q.categoryTitle} · ${formatDate(q.askedAt)}`}
                      right={q.verdict ? <Badge {...VERDICT_BADGE[q.verdict]} /> : undefined}
                      onPress={() => navigation.navigate(ROUTES.PRASHNA_ANSWER, { questionId: q.id })}
                    />
                  </View>
                ))}
              </Card>
            </FadeInView>
          )}
        </QueryView>
      </View>

      <Card>
        <ListItem
          icon={MoonStar}
          iconColor={C.main}
          iconBackground={C.light}
          title="Dream meaning"
          subtitle="Pleasant dreams and when they bear fruit"
          onPress={() => navigation.navigate(ROUTES.PRASHNA_DREAMS)}
        />
      </Card>

      {excluded.data && <ExcludedTopicsCard topics={excluded.data} />}

      <InfoNote text="Free: 1 question a month. Classical Prashna advises asking about a topic only once — repeat questions on the same topic are paused for a while." />
      <PrashnaIntroSheet visible={intro.visible} onClose={intro.dismiss} />
    </Screen>
  );
}

