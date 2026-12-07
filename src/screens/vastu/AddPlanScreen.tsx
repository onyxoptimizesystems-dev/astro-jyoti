import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Camera, FileCode2, FileText, PencilRuler } from 'lucide-react-native';
import {
  AppText,
  Button,
  FadeInView,
  Header,
  InfoNote,
  OptionCard,
  Screen,
  Skeleton,
} from '@/components/common';
import { FloorPicker, PlanFilePicker } from '@/components/vastu';
import { AddPlanStage, useAddPlan } from '@/hooks/useAddPlan';
import { usePlanFilePicker } from '@/hooks/usePlanFilePicker';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { PlanFileType, useGetVastuProjectQuery } from '@/services/api/modules/vastu';
import { config } from '@/utils/config';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';
import { floorLabel, FLOORS } from '@/utils/vastu';

type Method = PlanFileType | 'manual';

const METHODS: {
  value: Method;
  title: string;
  description: string;
  icon: typeof Camera;
  tag?: string;
}[] = [
  { value: 'dxf', title: 'AutoCAD DXF', description: 'From your architect — read automatically', icon: FileCode2, tag: 'Most accurate' },
  { value: 'pdf', title: 'PDF drawing', description: 'Vector PDF — read automatically', icon: FileText },
  { value: 'image', title: 'Photo of a printed plan', description: 'Straighten it, then trace with AI help', icon: Camera },
  { value: 'manual', title: 'Draw by hand', description: 'Enter plot size and rooms yourself', icon: PencilRuler },
];

export function AddPlanScreen({ route, navigation }: MainScreenProps<typeof ROUTES.VASTU_ADD_PLAN>) {
  const { projectId } = route.params;
  const project = useGetVastuProjectQuery(projectId);
  const taken = (project.data?.plans ?? []).map(p => p.floorNumber);
  const firstFree = FLOORS.find(f => !taken.includes(f.number))?.number ?? null;
  const [floor, setFloor] = useState<number | null>(null);
  const [method, setMethod] = useState<Method>('dxf');
  const picker = usePlanFilePicker();
  const { add, stage, busy, error } = useAddPlan(projectId);
  const c = moduleColors.vastu;
  const fileType: PlanFileType | null = method === 'manual' ? null : method;
  const needsFile = !!fileType && !picker.file && !config.useMocks;

  // Pre-select the lowest floor without a plan once the project has loaded.
  useEffect(() => {
    if (floor === null && project.data) setFloor(firstFree);
  }, [floor, firstFree, project.data]);

  const allFloorsAdded = !!project.data && firstFree === null;

  const chooseMethod = (m: Method) => {
    if (m !== method) picker.clear();
    setMethod(m);
  };

  const submit = async () => {
    if (floor === null) return;
    const plan = await add(floor, fileType, picker.file);
    if (!plan) return;
    navigation.replace(ROUTES.VASTU_PLAN_REVIEW, { planId: plan.id });
    // Drawing by hand: open the editor on top, so saving lands on the review screen.
    if (!fileType) navigation.navigate(ROUTES.VASTU_PLAN_EDITOR, { planId: plan.id });
  };

  return (
    <Screen
      header={<Header title="Add floor plan" />}
      keyboard
      footer={
        <Button
          title={
            STAGE_TITLES[stage] ??
            (floor === null ? 'Continue' : `Continue with ${floorLabel(floor).toLowerCase()}`)
          }
          color={c.main}
          onPress={submit}
          loading={busy}
          disabled={floor === null || needsFile}
        />
      }
    >
      <FadeInView style={styles.list}>
        <View>
          <AppText variant="h3">Which floor?</AppText>
          <AppText variant="small" color={colors.textMuted}>
            Ground to third floor · one plan for each floor
          </AppText>
        </View>
        {project.isLoading ? (
          <Skeleton height={76} radius={radius.lg} />
        ) : (
          <FloorPicker value={floor} onChange={setFloor} taken={taken} color={c.main} />
        )}
        {allFloorsAdded && (
          <InfoNote tone="warning" text="All four floors already have a plan. Open a floor from the property to change it." />
        )}
      </FadeInView>
      <View style={styles.list}>
        <AppText variant="h3">How will you add the plan?</AppText>
        {METHODS.map((m, i) => (
          <FadeInView key={m.value} index={i}>
            <OptionCard
              title={m.title}
              description={m.description}
              icon={m.icon}
              tag={m.tag}
              selected={method === m.value}
              onPress={() => chooseMethod(m.value)}
              color={c.main}
            />
          </FadeInView>
        ))}
      </View>
      {fileType && (
        <PlanFilePicker
          fileType={fileType}
          file={picker.file}
          error={picker.error}
          onChoose={source => picker.choose(fileType, source)}
          onClear={picker.clear}
          color={c.main}
          light={c.light}
        />
      )}
      {config.useMocks && fileType && (
        <InfoNote text="Demo mode: a sample 40 × 60 ft house plan is used, whichever file you choose." />
      )}
      {error && (
        <AppText variant="small" color={colors.danger}>
          {error}
        </AppText>
      )}
    </Screen>
  );
}

const STAGE_TITLES: Partial<Record<AddPlanStage, string>> = {
  uploading: 'Uploading file…',
  finishing: 'Reading the plan…',
};

const styles = StyleSheet.create({ list: { gap: spacing.md } });
