import React from 'react';
import { StyleSheet, View } from 'react-native';
import { RotateCcw, Sparkles, Undo2 } from 'lucide-react-native';
import {
  AppText,
  Badge,
  Button,
  Card,
  errorMessage,
  FadeInView,
  Header,
  InfoNote,
  Input,
  SegmentedControl,
  Screen,
  Skeleton,
} from '@/components/common';
import { NorthPicker, PhotoCornerPicker, TracePreview } from '@/components/vastu';
import { useImageAspect } from '@/hooks/useImageAspect';
import { useTracePhotoFlow } from '@/hooks/useTracePhotoFlow';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { config } from '@/utils/config';
import { humanize } from '@/utils/format';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';
import { CORNER_LABELS, suggestionSummary } from '@/utils/trace';

const C = moduleColors.vastu;
const UNITS = [
  { value: 'ft', label: 'Feet' },
  { value: 'm', label: 'Metres' },
] as const;
const CONFIDENCE_TONE = { high: 'success', medium: 'warning', low: 'danger' } as const;

/** Trace over photo: straighten a photo of a printed plan, then let AI suggest the rooms. */
export function VastuTracePhotoScreen({ route, navigation }: MainScreenProps<typeof ROUTES.VASTU_TRACE_PHOTO>) {
  const { planId } = route.params;
  const flow = useTracePhotoFlow(planId);
  const aspect = useImageAspect(flow.plan.data?.fileUrl);
  const loading = flow.plan.isLoading || flow.trace.isLoading;

  const finish = async () => {
    if (await flow.acceptSuggestion()) navigation.goBack();
  };

  const footer =
    flow.step === 'corners' ? (
      <Button
        title={flow.corners.length < 4 ? `Tap corner ${flow.corners.length + 1} of 4` : 'Straighten photo'}
        color={C.main}
        onPress={flow.submitCorners}
        disabled={!flow.canRectify}
        loading={flow.rectifyState.isLoading}
      />
    ) : flow.suggestion ? (
      <Button title="Use these rooms" color={C.main} onPress={finish} loading={flow.saveState.isLoading} />
    ) : (
      <Button
        title="Suggest rooms with AI"
        icon={Sparkles}
        color={C.main}
        onPress={() => flow.askAi()}
        loading={flow.suggestState.isLoading}
      />
    );

  return (
    <Screen
      header={<Header title="Trace over photo" subtitle={flow.plan.data?.floorLabel} />}
      footer={loading ? undefined : footer}
      keyboard
    >
      {loading ? (
        <Skeleton height={360} radius={radius.lg} />
      ) : flow.step === 'corners' ? (
        <FadeInView style={styles.gap}>
          <View>
            <AppText variant="h3">Mark the plot corners</AppText>
            <AppText variant="small" color={colors.textSecondary}>
              {flow.corners.length < 4
                ? `Tap the four corners of the plot in order: ${CORNER_LABELS[flow.corners.length].toLowerCase()} next.`
                : 'All four corners marked. Undo to move one, or carry on.'}
            </AppText>
          </View>
          <PhotoCornerPicker
            uri={flow.plan.data?.fileUrl ?? null}
            aspect={aspect}
            corners={flow.corners}
            onTap={flow.tapCorner}
            color={C.main}
          />
          {flow.corners.length > 0 && (
            <Button title="Undo last corner" icon={Undo2} variant="ghost" onPress={flow.undoCorner} />
          )}
          <Card>
            <AppText variant="bodyStrong">Plot size</AppText>
            <SegmentedControl
              segments={UNITS}
              value={flow.size.unit}
              onChange={unit => flow.setSize({ ...flow.size, unit })}
              color={C.main}
            />
            <View style={styles.row}>
              <View style={styles.flex}>
                <Input
                  label="Top edge (1 → 2)"
                  value={flow.size.width}
                  onChangeText={width => flow.setSize({ ...flow.size, width })}
                  keyboardType="decimal-pad"
                  placeholder={flow.size.unit}
                  maxLength={7}
                />
              </View>
              <View style={styles.flex}>
                <Input
                  label="Side edge (1 → 4)"
                  value={flow.size.depth}
                  onChangeText={depth => flow.setSize({ ...flow.size, depth })}
                  keyboardType="decimal-pad"
                  placeholder={flow.size.unit}
                  maxLength={7}
                />
              </View>
            </View>
          </Card>
          {config.useMocks && <InfoNote text="Demo mode: the photo is a placeholder — tap any four points." />}
        </FadeInView>
      ) : flow.trace.data ? (
        <FadeInView style={styles.gap}>
          <TracePreview
            setup={flow.trace.data}
            rooms={flow.suggestion?.draft.rooms ?? flow.trace.data.lastTrace?.rooms}
            fixtures={flow.suggestion?.draft.fixtures ?? flow.trace.data.lastTrace?.fixtures}
            entrance={(flow.suggestion?.draft.entrance ?? flow.trace.data.lastTrace?.entrance)?.point}
            color={C.main}
          />
          <Button title="Mark the corners again" icon={RotateCcw} variant="ghost" onPress={flow.restart} />
          {flow.suggestion ? (
            <>
              <Card>
                <View style={styles.between}>
                  <AppText variant="bodyStrong">{suggestionSummary(flow.suggestion.suggestions)}</AppText>
                  {flow.suggestion.cached && <Badge label="Saved earlier" tone="neutral" />}
                </View>
                {flow.suggestion.suggestions.rooms.map(r => (
                  <View key={r.id} style={styles.between}>
                    <AppText variant="small">{r.label ?? humanize(r.type)}</AppText>
                    <Badge label={r.confidence} tone={CONFIDENCE_TONE[r.confidence]} />
                  </View>
                ))}
                {flow.suggestion.suggestions.notes.map(n => (
                  <AppText key={n} variant="small" color={colors.textMuted}>
                    {n}
                  </AppText>
                ))}
              </Card>
              {flow.suggestion.suggestions.warnings.map(w => (
                <InfoNote key={w} text={w} tone="warning" />
              ))}
              {!flow.suggestion.draft.north && (
                <Card>
                  <AppText variant="bodyStrong">Which way is north on the photo?</AppText>
                  <NorthPicker value={flow.northDeg} onChange={flow.setNorthDeg} color={C.main} />
                </Card>
              )}
              <InfoNote text="You can fix any room on the next screen with “Edit the plan”." />
              <Button
                title="Ask AI again"
                icon={Sparkles}
                variant="outline"
                onPress={() => flow.askAi(true)}
                loading={flow.suggestState.isLoading}
              />
            </>
          ) : (
            <InfoNote text="AI reads the straightened photo and suggests rooms, fixtures, the main door and north. Nothing is saved until you accept." />
          )}
        </FadeInView>
      ) : null}
      {flow.error && <InfoNote text={errorMessage(flow.error) ?? 'Something went wrong'} tone="warning" />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
