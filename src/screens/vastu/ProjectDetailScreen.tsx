import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Plus, Ruler, Trash2 } from 'lucide-react-native';
import {
  Button,
  Card,
  Divider,
  EmptyState,
  errorMessage,
  FadeInView,
  HeroHeader,
  InfoNote,
  ListItem,
  QueryView,
  Screen,
  SectionHeader,
  Skeleton,
  SkeletonList,
} from '@/components/common';
import { PlanRow } from '@/components/vastu';
import { useConfirmAction } from '@/hooks/useConfirmAction';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { useDeleteVastuProjectMutation, useGetVastuProjectQuery } from '@/services/api/modules/vastu';
import { humanize } from '@/utils/format';
import { moduleColors, radius, spacing } from '@/utils/theme';
import { formatPlotDimensions, hasPlotSize, MAX_FLOOR_NUMBER, plotAreaText } from '@/utils/vastu';

const C = moduleColors.vastu;

export function ProjectDetailScreen({ route, navigation }: MainScreenProps<typeof ROUTES.VASTU_PROJECT>) {
  const { projectId } = route.params;
  const query = useGetVastuProjectQuery(projectId);
  const addPlan = () => navigation.navigate(ROUTES.VASTU_ADD_PLAN, { projectId });
  const editPlot = () => navigation.navigate(ROUTES.VASTU_PLOT_SIZE, { projectId });
  const floorCount = query.data?.plans?.length ?? 0;
  const allFloorsAdded = floorCount > MAX_FLOOR_NUMBER;
  const confirmAction = useConfirmAction();
  const [deleteProject, deleteState] = useDeleteVastuProjectMutation();

  const askDelete = () =>
    confirmAction({
      title: 'Delete this property?',
      message: 'All its floor plans and reports will be removed. This cannot be undone.',
      confirmLabel: 'Delete',
      onConfirm: async () => {
        try {
          await deleteProject(projectId).unwrap();
          navigation.goBack();
        } catch {
          // shown below
        }
      },
    });

  return (
    <Screen
      header={
        <HeroHeader
          eyebrow={query.data ? humanize(query.data.planType) : 'Property'}
          title={query.data?.name ?? ' '}
          subtitle={query.data?.address ?? undefined}
          from={C.dark}
          to={C.main}
        />
      }
      footer={
        <Button
          title={allFloorsAdded ? 'All floors added' : 'Add floor plan'}
          icon={Plus}
          color={C.main}
          onPress={addPlan}
          disabled={!query.data || allFloorsAdded}
        />
      }
      onRefresh={query.refetch}
      refreshing={query.isFetching && !query.isLoading}
    >
      <QueryView
        query={query}
        skeleton={
          <View style={styles.gap}>
            <Skeleton width="40%" height={18} />
            <SkeletonList count={2} />
          </View>
        }
      >
        {project => (
          <View style={styles.gap}>
            <FadeInView>
              <Card padding={spacing.md}>
                {hasPlotSize(project.plotDimensions) ? (
                  <ListItem
                    icon={Ruler}
                    iconColor={C.main}
                    iconBackground={C.light}
                    title={formatPlotDimensions(project.plotDimensions)}
                    subtitle={plotAreaText(project.plotDimensions) ?? 'Plot size'}
                    onPress={editPlot}
                  />
                ) : (
                  <ListItem
                    icon={Ruler}
                    iconColor={C.main}
                    iconBackground={C.light}
                    title="Add plot size"
                    subtitle="Length of each side, e.g. north 30′, west 40′"
                    onPress={editPlot}
                    showChevron
                  />
                )}
              </Card>
            </FadeInView>
            <SectionHeader
              title="Floor plans"
              subtitle={`Ground to third floor · ${floorCount} of ${MAX_FLOOR_NUMBER + 1} added`}
            />
            {(project.plans ?? []).length === 0 ? (
              <EmptyState
                title="No floor plans yet"
                message="Upload a DXF or PDF, take a photo of a printed plan, or draw it by hand."
                actionLabel="Add floor plan"
                onAction={addPlan}
                color={C.main}
              />
            ) : (
              <FadeInView>
                <Card padding={spacing.md}>
                  {(project.plans ?? []).map((plan, i) => (
                    <View key={plan.id}>
                      {i > 0 && <Divider inset={52} />}
                      <PlanRow plan={plan} onPress={() => navigation.navigate(ROUTES.VASTU_PLAN_REVIEW, { planId: plan.id })} />
                    </View>
                  ))}
                </Card>
              </FadeInView>
            )}
            {allFloorsAdded && <InfoNote text="All four floors have a plan. Open a floor to review or change it." />}
            <Card padding={spacing.md}>
              <ListItem icon={Trash2} title={deleteState.isLoading ? 'Deleting…' : 'Delete property'} onPress={askDelete} danger />
            </Card>
            {deleteState.error && <InfoNote tone="warning" text={errorMessage(deleteState.error) ?? 'Could not delete'} />}
          </View>
        )}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md, borderRadius: radius.lg },
});
