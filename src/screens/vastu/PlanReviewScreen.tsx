import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Camera,
  Compass,
  DoorOpen,
  FileBarChart,
  Footprints,
  Gauge,
  LayoutGrid,
  Mountain,
  PencilLine,
  Play,
  RefreshCw,
  Shovel,
  Trash2,
} from 'lucide-react-native';
import {
  AppText,
  Button,
  Card,
  Divider,
  errorMessage,
  FadeInView,
  Header,
  InfoNote,
  ListItem,
  ProgressBar,
  QueryView,
  Screen,
  SectionHeader,
  Skeleton,
  SkeletonList,
} from '@/components/common';
import { ScorePreviewCard, ZoneMap } from '@/components/vastu';
import { useConfirmAction } from '@/hooks/useConfirmAction';
import { useJobPolling, useRunningEffect } from '@/hooks/useJobPolling';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import {
  useConfirmVastuPlanMutation,
  useDeleteVastuPlanMutation,
  useGetVastuPlanAnalysesQuery,
  useGetVastuPlanQuery,
  useGetVastuProjectQuery,
  usePreviewVastuAnalysisMutation,
  useReparseVastuPlanMutation,
  useRequestVastuAnalysisMutation,
} from '@/services/api/modules/vastu';
import { humanize } from '@/utils/format';
import { canReparse } from '@/utils/vastu';
import { answeredCount, QuestionSection, SECTION_TITLES } from '@/utils/vastuQuestions';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';

const C = moduleColors.vastu;
const SECTIONS: { key: QuestionSection; icon: typeof Mountain }[] = [
  { key: 'shape', icon: Mountain },
  { key: 'land', icon: Shovel },
  { key: 'building', icon: Footprints },
];

function ReviewSkeleton() {
  return (
    <View style={styles.gap}>
      <Skeleton height={300} radius={radius.lg} />
      <SkeletonList count={2} />
    </View>
  );
}

/** "Check what we read": the parsed/corrected plan before analysis. */
export function PlanReviewScreen({ route, navigation }: MainScreenProps<typeof ROUTES.VASTU_PLAN_REVIEW>) {
  const { planId } = route.params;
  const poll = useJobPolling();
  const plan = useGetVastuPlanQuery(planId, { pollingInterval: poll.interval });
  const parsing = plan.data?.status === 'parsing';
  useRunningEffect(poll, parsing);

  const analyses = useGetVastuPlanAnalysesQuery(planId);
  const [confirm, confirmState] = useConfirmVastuPlanMutation();
  const [analyse, analyseState] = useRequestVastuAnalysisMutation();
  const latest = analyses.data?.items[0];
  const project = useGetVastuProjectQuery(plan.data?.projectId ?? '', { skip: !plan.data });
  const [reparse, reparseState] = useReparseVastuPlanMutation();
  const [preview, previewState] = usePreviewVastuAnalysisMutation();
  const [deletePlan, deleteState] = useDeleteVastuPlanMutation();
  const confirmAction = useConfirmAction();
  // A preview is only valid for the drawing it was made from.
  const currentPreview =
    previewState.originalArgs?.model === plan.data?.planModel ? previewState.data : undefined;

  const runAnalysis = async () => {
    try {
      const a = await analyse(planId).unwrap();
      navigation.navigate(ROUTES.VASTU_ANALYSIS, { analysisId: a.id });
    } catch {
      // shown below
    }
  };

  const openEditor = () => navigation.navigate(ROUTES.VASTU_PLAN_EDITOR, { planId });
  const interiorCount = (plan.data?.planModel?.rooms ?? []).reduce((n, r) => n + (r.interior?.items.length ?? 0), 0);
  const status = plan.data?.status;
  const confirmed = status === 'confirmed';
  const canConfirm = status === 'parsed' || status === 'model_draft';
  const mutationError =
    confirmState.error ?? analyseState.error ?? reparseState.error ?? previewState.error ?? deleteState.error;

  const openTrace = () => navigation.navigate(ROUTES.VASTU_TRACE_PHOTO, { planId });
  const runPreview = () => {
    if (plan.data?.planModel && project.data) {
      preview({ planType: project.data.planType, model: plan.data.planModel });
    }
  };
  const askReparse = () =>
    confirmAction({
      title: 'Read the file again?',
      message: 'Your corrections to this floor will be replaced by a fresh reading of the uploaded file.',
      confirmLabel: 'Read again',
      destructive: false,
      onConfirm: () => reparse({ planId }),
    });
  const askDelete = () =>
    confirmAction({
      title: `Delete ${plan.data?.floorLabel.toLowerCase() ?? 'this floor plan'}?`,
      message: 'The plan, its file and its reports will be removed. This cannot be undone.',
      confirmLabel: 'Delete',
      onConfirm: async () => {
        if (!plan.data) return;
        try {
          await deletePlan({ planId, projectId: plan.data.projectId }).unwrap();
          navigation.goBack();
        } catch {
          // shown below
        }
      },
    });

  const footer = plan.data?.planModel ? (
    <>
      {latest && (
        <Button
          title="View last report"
          icon={FileBarChart}
          variant="outline"
          onPress={() => navigation.navigate(ROUTES.VASTU_ANALYSIS, { analysisId: latest.id })}
        />
      )}
      {confirmed ? (
        <Button title="Run Vastu analysis" icon={Play} color={C.main} onPress={runAnalysis} loading={analyseState.isLoading} />
      ) : (
        <Button
          title="Looks right — confirm"
          color={C.main}
          onPress={() => confirm(planId)}
          loading={confirmState.isLoading}
          disabled={!canConfirm}
        />
      )}
    </>
  ) : undefined;

  return (
    <Screen
      header={<Header title={plan.data?.floorLabel ?? 'Floor plan'} subtitle={status ? humanize(status) : undefined} />}
      footer={footer}
    >
      <QueryView query={plan} skeleton={<ReviewSkeleton />}>
        {p => (
          <>
          {!p.planModel ? (
            <Card>
              <AppText variant="h3">
                {parsing ? 'Reading your plan…' : p.fileType ? 'Trace your plan' : 'Draw your plan'}
              </AppText>
              <AppText variant="small" color={colors.textSecondary}>
                {parsing
                  ? 'This usually takes under a minute. You can leave this screen.'
                  : p.fileType
                    ? 'Mark the plot, rooms, main door and north over your photo — or draw it by hand.'
                    : 'Set the plot size, place each room, mark the main door and point the arrow to north.'}
              </AppText>
              {p.status === 'failed' && p.errorMessage && <InfoNote text={p.errorMessage} tone="warning" />}
              {parsing ? (
                <ProgressBar value={0.6} color={C.main} />
              ) : (
                <View style={styles.buttons}>
                  {p.fileType === 'image' && (
                    <Button title="Trace over photo" icon={Camera} color={C.main} onPress={openTrace} />
                  )}
                  {canReparse(p) && (
                    <Button
                      title="Read the file again"
                      icon={RefreshCw}
                      variant="outline"
                      onPress={() => reparse({ planId })}
                      loading={reparseState.isLoading}
                    />
                  )}
                  {p.fileType === 'image' || canReparse(p) ? (
                    <Button title="Start drawing" icon={PencilLine} variant="outline" onPress={openEditor} />
                  ) : (
                    <Button title="Start drawing" icon={PencilLine} color={C.main} onPress={openEditor} />
                  )}
                </View>
              )}
            </Card>
          ) : (
            <>
              <FadeInView>
                <Card padding={spacing.sm}>
                  <ZoneMap model={p.planModel} />
                </Card>
              </FadeInView>

              {p.parseConfidence !== null && (
                <FadeInView index={1} style={styles.gap}>
                  <View style={styles.row}>
                    <AppText variant="bodyStrong">Plan accuracy</AppText>
                    <AppText variant="bodyStrong" color={C.main}>
                      {Math.round(p.parseConfidence * 100)}%
                    </AppText>
                  </View>
                  <ProgressBar value={p.parseConfidence} color={C.main} />
                </FadeInView>
              )}

              {(p.parseReport?.warnings ?? []).map(w => (
                <InfoNote key={w} text={w} tone="warning" />
              ))}

              <FadeInView index={2}>
                <Card>
                  <SectionHeader title={`${p.planModel.rooms.length} ${p.planModel.rooms.length === 1 ? 'room' : 'rooms'} ${p.fileType ? 'found' : 'drawn'}`} />
                  {p.planModel.rooms.map((r, i) => (
                    <View key={r.id}>
                      {i > 0 && <Divider />}
                      <ListItem title={r.label ?? humanize(r.type)} subtitle={humanize(r.type)} />
                    </View>
                  ))}
                </Card>
              </FadeInView>

              <FadeInView index={3}>
                <Card>
                  <ListItem icon={Compass} iconColor={C.main} iconBackground={C.light} title="True north" right={`${p.planModel.northAngleDeg}° from up`} />
                  <Divider inset={50} />
                  <ListItem
                    icon={DoorOpen}
                    iconColor={C.main}
                    iconBackground={C.light}
                    title="Main entrance"
                    right={p.planModel.entrance ? 'Marked' : 'Not marked'}
                  />
                  <Divider inset={50} />
                  <ListItem
                    icon={PencilLine}
                    title="Edit the plan"
                    subtitle="Move and resize rooms, mark the door, set north"
                    onPress={openEditor}
                    showChevron
                  />
                  <Divider inset={50} />
                  <ListItem
                    icon={LayoutGrid}
                    title="Room interiors"
                    subtitle={
                      interiorCount
                        ? `${interiorCount} items placed · bed, stove, toilet seat, mandir…`
                        : 'Place the bed, stove, toilet seat, mandir… inside each room'
                    }
                    onPress={openEditor}
                    showChevron
                  />
                  {p.fileType === 'image' && (
                    <>
                      <Divider inset={50} />
                      <ListItem
                        icon={Camera}
                        title="Trace over photo"
                        subtitle="Straighten the photo and let AI suggest the rooms"
                        onPress={openTrace}
                        showChevron
                      />
                    </>
                  )}
                  {canReparse(p) && !confirmed && (
                    <>
                      <Divider inset={50} />
                      <ListItem
                        icon={RefreshCw}
                        title={reparseState.isLoading ? 'Reading…' : 'Read the file again'}
                        subtitle="Replace this drawing with a fresh reading of your file"
                        onPress={askReparse}
                      />
                    </>
                  )}
                </Card>
              </FadeInView>

              {!confirmed && (
                <FadeInView index={4}>
                  {currentPreview ? (
                    <ScorePreviewCard preview={currentPreview} />
                  ) : (
                    <Card>
                      <ListItem
                        icon={Gauge}
                        iconColor={C.main}
                        iconBackground={C.light}
                        title={previewState.isLoading ? 'Checking…' : 'Preview the score'}
                        subtitle="Free quick score before you confirm — nothing is saved"
                        onPress={runPreview}
                        showChevron
                      />
                    </Card>
                  )}
                </FadeInView>
              )}

              <FadeInView index={5}>
                <Card>
                  <SectionHeader
                    title="Questions from the Vastu book"
                    subtitle="Things the drawing can't show — each answer adds checks to your report"
                  />
                  {SECTIONS.filter(s => s.key !== 'building' || p.planModel?.rooms.length).map((s, i) => {
                    const meta = SECTION_TITLES[s.key];
                    const [done, total] = answeredCount(s.key, p.planModel?.plotDetails);
                    return (
                      <View key={s.key}>
                        {i > 0 && <Divider inset={50} />}
                        <ListItem
                          icon={s.icon}
                          iconColor={C.main}
                          iconBackground={C.light}
                          title={meta.title}
                          subtitle={done ? `${done} of ${total} answered` : meta.subtitle}
                          onPress={() => navigation.navigate(ROUTES.VASTU_PLOT_QUESTIONS, { planId, section: s.key })}
                          showChevron
                        />
                      </View>
                    );
                  })}
                </Card>
              </FadeInView>

            </>
          )}
            <Card padding={spacing.md}>
              <ListItem
                icon={Trash2}
                title={deleteState.isLoading ? 'Deleting…' : 'Delete this floor plan'}
                onPress={askDelete}
                danger
              />
            </Card>
            {mutationError && <InfoNote text={errorMessage(mutationError) ?? 'Something went wrong'} tone="warning" />}
          </>
        )}
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  buttons: { gap: spacing.sm, marginTop: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
});
