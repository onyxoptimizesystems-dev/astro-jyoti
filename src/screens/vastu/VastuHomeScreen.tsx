import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { CalendarHeart, CheckCircle2, Compass, Droplets, Plus, ScanLine, Upload } from 'lucide-react-native';
import {
  Button,
  Card,
  Divider,
  EmptyState,
  FadeInView,
  HeroHeader,
  ListItem,
  QueryView,
  Screen,
  SectionHeader,
  Skeleton,
  SkeletonList,
} from '@/components/common';
import { ArticleCard, ProjectCard } from '@/components/vastu';
import { Mandala } from '@/images';
import { ROUTES } from '@/navigation/routes';
import { useGetVastuKnowledgeQuery, useGetVastuProjectsQuery } from '@/services/api/modules/vastu';
import { moduleColors, radius, SCREEN_PADDING, spacing } from '@/utils/theme';

const C = moduleColors.vastu;

export function VastuHomeScreen() {
  const navigation = useNavigation();
  const projects = useGetVastuProjectsQuery();
  const knowledge = useGetVastuKnowledgeQuery();

  return (
    <Screen
      header={
        <HeroHeader
          eyebrow="वास्तु शास्त्र"
          title="Vastu Shastra"
          subtitle="Zones, Brahmasthan, entrance pada and remedies for your real plan."
          from={C.dark}
          to={C.main}
          art={<Mandala size={210} />}
        >
          <View style={styles.cta}>
            <Button
              title="Analyse a property"
              icon={Plus}
              variant="accent"
              onPress={() => navigation.navigate(ROUTES.VASTU_CREATE_PROJECT)}
            />
          </View>
        </HeroHeader>
      }
      onRefresh={() => {
        projects.refetch();
        knowledge.refetch();
      }}
      refreshing={projects.isFetching && !projects.isLoading}
    >
      <View>
        <SectionHeader title="My properties" />
        <QueryView
          query={projects}
          skeleton={<SkeletonList count={2} />}
          isEmpty={d => d.items.length === 0}
          empty={
            <EmptyState
              title="No properties yet"
              message="Add your home, flat or shop to get a Vastu report."
              actionLabel="Add property"
              onAction={() => navigation.navigate(ROUTES.VASTU_CREATE_PROJECT)}
              color={C.main}
            />
          }
        >
          {page => (
            <View style={styles.list}>
              {page.items.map((p, i) => (
                <FadeInView key={p.id} index={i}>
                  <ProjectCard project={p} onPress={() => navigation.navigate(ROUTES.VASTU_PROJECT, { projectId: p.id })} />
                </FadeInView>
              ))}
            </View>
          )}
        </QueryView>
      </View>

      <Card>
        <ListItem
          icon={CalendarHeart}
          iconColor={C.main}
          iconBackground={C.light}
          title="Vastu Muhurat"
          subtitle="Auspicious days for bhoomi pujan, foundation and griha pravesh"
          onPress={() => navigation.navigate(ROUTES.VASTU_MUHURAT)}
        />
        <Divider inset={50} />
        <ListItem
          icon={Compass}
          iconColor={C.main}
          iconBackground={C.light}
          title="Vastu basics"
          subtitle="Directions, 16 zones and the 32 door padas"
          onPress={() => navigation.navigate(ROUTES.VASTU_REFERENCE)}
        />
        <Divider inset={50} />
        <ListItem
          icon={Droplets}
          iconColor={C.main}
          iconBackground={C.light}
          title="Water under the plot?"
          subtitle="Jal prashna — a traditional reading before a borewell"
          onPress={() => navigation.navigate(ROUTES.PRASHNA_ASK, { categoryId: 'water' })}
        />
      </Card>

      <View>
        <SectionHeader title="Learn Vastu" subtitle="Free guides from Saral Vastu Shastra" />
        <QueryView
          query={knowledge}
          skeleton={
            <View style={styles.row}>
              <Skeleton width={220} height={150} radius={radius.lg} />
              <Skeleton width={220} height={150} radius={radius.lg} />
            </View>
          }
        >
          {articles => (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.carousel}>
              {articles.map(a => (
                <ArticleCard
                  key={a.id}
                  article={a}
                  onPress={() => navigation.navigate(ROUTES.VASTU_KNOWLEDGE, { articleId: a.id, title: a.title })}
                />
              ))}
            </ScrollView>
          )}
        </QueryView>
      </View>

      <Card>
        <SectionHeader title="How it works" />
        <ListItem icon={Upload} iconColor={C.main} iconBackground={C.light} title="1. Add your floor plan" subtitle="DXF or PDF from your architect, a photo, or draw it" />
        <Divider inset={50} />
        <ListItem icon={ScanLine} iconColor={C.main} iconBackground={C.light} title="2. Check what we read" subtitle="Set true north, fix room names, mark the main door" />
        <Divider inset={50} />
        <ListItem icon={CheckCircle2} iconColor={C.main} iconBackground={C.light} title="3. Get your report" subtitle="Score, zone map, defects and remedies" />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cta: { marginTop: spacing.md },
  list: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  bleed: { marginHorizontal: -SCREEN_PADDING },
  carousel: { gap: spacing.md, paddingHorizontal: SCREEN_PADDING, paddingBottom: spacing.sm },
});
