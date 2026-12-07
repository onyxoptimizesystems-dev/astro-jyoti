import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { ArrowRight, Check, LayoutGrid, Plus } from 'lucide-react-native';
import {
  AppText,
  Button,
  errorMessage,
  Header,
  InfoNote,
  Input,
  QueryView,
  Screen,
  SegmentedControl,
  Skeleton,
} from '@/components/common';
import { NorthPicker, PlanCanvas, RoomInteriorEditor, RoomList, RoomPicker } from '@/components/vastu';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import {
  useGetVastuPlanQuery,
  useGetVastuProjectQuery,
  useSaveVastuPlanModelMutation,
  VastuPlan,
  VastuProject,
} from '@/services/api/modules/vastu';
import {
  blankPlan,
  clampRoom,
  DIRECTION_NAMES,
  EditorMode,
  EditorPlan,
  EditorRoom,
  fromModel,
  nearestOnBoundary,
  newRoom,
  roomKinds,
  sideDirections,
  toModel,
  withRoomChange,
} from '@/utils/planEditor';
import { colors, moduleColors, radius, SCREEN_PADDING, spacing } from '@/utils/theme';

const C = moduleColors.vastu;

const MODES = [
  { value: 'plot', label: 'Plot' },
  { value: 'rooms', label: 'Rooms' },
  { value: 'door', label: 'Door' },
  { value: 'north', label: 'North' },
] as const;

const HINTS: Record<EditorMode, string> = {
  plot: 'Set the plot width and depth',
  rooms: 'Drag to move · drag the dot to resize',
  door: 'Tap the wall with the main door',
  north: 'Point the arrow to north',
};

/** Draw a floor plan by hand, or correct a parsed one. */
export function PlanEditorScreen({ route, navigation }: MainScreenProps<typeof ROUTES.VASTU_PLAN_EDITOR>) {
  const plan = useGetVastuPlanQuery(route.params.planId);
  const project = useGetVastuProjectQuery(plan.data?.projectId ?? '', { skip: !plan.data });

  if (plan.data && project.data) {
    return <Editor key={plan.data.id} plan={plan.data} project={project.data} navigation={navigation} />;
  }
  const failed = plan.isError ? plan : project;
  return (
    <Screen header={<Header title="Draw your plan" />} scroll={false}>
      <QueryView
        query={{
          data: undefined,
          isLoading: !plan.isError && !project.isError,
          isError: plan.isError || project.isError,
          error: failed.error,
          refetch: () => (plan.isError ? plan.refetch() : project.refetch()),
        }}
        skeleton={
          <View style={styles.gap}>
            <Skeleton height={340} radius={radius.lg} />
            <Skeleton height={44} radius={radius.md} />
          </View>
        }
      >
        {() => null}
      </QueryView>
    </Screen>
  );
}

interface EditorProps {
  plan: VastuPlan;
  project: VastuProject;
  navigation: MainScreenProps<typeof ROUTES.VASTU_PLAN_EDITOR>['navigation'];
}

function Editor({ plan, project, navigation }: EditorProps) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  // Leave room below the drawing for the tabs and the room list.
  const canvasSize = Math.min(windowWidth - SCREEN_PADDING * 2, windowHeight * 0.36, 420);
  const [draft, setDraft] = useState<EditorPlan>(() =>
    plan.planModel ? fromModel(plan.planModel) : blankPlan(project.plotDimensions),
  );
  const [mode, setMode] = useState<EditorMode>(plan.planModel ? 'rooms' : 'plot');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sizeText, setSizeText] = useState({ w: String(draft.width), d: String(draft.depth) });
  const [dirty, setDirty] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [interiorId, setInteriorId] = useState<string | null>(null);
  const [save, { isLoading, error }] = useSaveVastuPlanModelMutation();
  const leaving = useRef(false);

  const update = (fn: (p: EditorPlan) => EditorPlan) => {
    setDraft(fn);
    setDirty(true);
  };

  // Ask before throwing away unsaved drawing.
  useEffect(
    () =>
      navigation.addListener('beforeRemove', e => {
        if (!dirty || leaving.current) return;
        e.preventDefault();
        Alert.alert('Discard your drawing?', 'Your changes to this plan are not saved.', [
          { text: 'Keep drawing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => navigation.dispatch(e.data.action) },
        ]);
      }),
    [navigation, dirty],
  );

  const selected = draft.rooms.find(r => r.id === selectedId) ?? null;
  const unit = draft.unit === 'ft' ? 'ft' : 'm';

  const deleteRoom = (id: string) => {
    const room = draft.rooms.find(r => r.id === id);
    Alert.alert(`Delete ${room?.label || 'this room'}?`, undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          update(p => ({ ...p, rooms: p.rooms.filter(r => r.id !== id) }));
          if (selectedId === id) setSelectedId(null);
        },
      },
    ]);
  };

  // Furniture inside a room moves with it (see withRoomChange).
  const changeRoom = (room: EditorRoom) =>
    update(p => ({ ...p, rooms: p.rooms.map(r => (r.id === room.id ? withRoomChange(r, room) : r)) }));

  const setPlotSize = (key: 'w' | 'd', text: string) => {
    setSizeText(s => ({ ...s, [key]: text }));
    const v = Number(text.replace(',', '.'));
    const min = draft.unit === 'ft' ? 5 : 2;
    if (!Number.isFinite(v) || v < min || v > 2000) return;
    update(p => {
      const next = { ...p, [key === 'w' ? 'width' : 'depth']: Math.round(v * 100) / 100 };
      return {
        ...next,
        rooms: next.rooms.map(r => withRoomChange(r, clampRoom(r, next))),
        entrance: next.entrance ? nearestOnBoundary(next.entrance, next.width, next.depth) : null,
      };
    });
  };

  const doorSide = (() => {
    const e = draft.entrance;
    if (!e) return null;
    const sides = sideDirections(draft.northAngleDeg);
    if (e.y === draft.depth) return sides.top;
    if (e.y === 0) return sides.bottom;
    if (e.x === 0) return sides.left;
    return sides.right;
  })();

  const submit = async () => {
    try {
      await save({ planId: plan.id, model: toModel(draft) }).unwrap();
      leaving.current = true;
      navigation.goBack();
    } catch {
      // shown below
    }
  };

  const onSave = () => {
    if (draft.rooms.length === 0 && project.planType !== 'empty_plot') {
      Alert.alert('Add a room first', 'Open the Rooms tab and add at least one room.');
      setMode('rooms');
      return;
    }
    if (!draft.entrance) {
      Alert.alert('Main door not marked', 'The main door is one of the most important Vastu checks.', [
        { text: 'Mark it', onPress: () => setMode('door') },
        { text: 'Save anyway', onPress: submit },
      ]);
      return;
    }
    submit();
  };

  const kinds = roomKinds(project.planType);

  return (
    <Screen
      header={<Header title={`Draw ${plan.floorLabel.toLowerCase()}`} subtitle={HINTS[mode]} />}
      scroll={false}
      keyboard
      contentStyle={styles.content}
      footer={<Button title="Save plan" icon={Check} color={C.main} onPress={onSave} loading={isLoading} />}
    >
      <PlanCanvas
        plan={draft}
        mode={mode}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onChangeRoom={changeRoom}
        onPlaceDoor={point => update(p => ({ ...p, entrance: point }))}
        size={canvasSize}
        color={C.main}
      />

      <SegmentedControl segments={MODES} value={mode} onChange={setMode} color={C.main} />

      <ScrollView style={styles.flex} contentContainerStyle={styles.panel} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {mode === 'plot' && (
          <View style={styles.row}>
            <View style={styles.flex}>
              <Input
                label={`Width (left to right), ${unit}`}
                value={sizeText.w}
                onChangeText={t => setPlotSize('w', t)}
                keyboardType="decimal-pad"
                maxLength={7}
              />
            </View>
            <View style={styles.flex}>
              <Input
                label={`Depth (top to bottom), ${unit}`}
                value={sizeText.d}
                onChangeText={t => setPlotSize('d', t)}
                keyboardType="decimal-pad"
                maxLength={7}
              />
            </View>
          </View>
        )}
        {mode === 'plot' && (
          <Button title="Next: add rooms" icon={ArrowRight} variant="secondary" onPress={() => setMode('rooms')} />
        )}

        {mode === 'rooms' && (
          <>
            {selected ? (
              <View style={styles.gap}>
                <Input
                  label={`Room name · ${selected.w} × ${selected.h} ${unit}`}
                  value={selected.label}
                  onChangeText={label => changeRoom({ ...selected, label })}
                  maxLength={40}
                />
                <Button
                  title={selected.interior?.length ? `Interior · ${selected.interior.length} items` : 'Plan this room’s interior'}
                  icon={LayoutGrid}
                  variant="secondary"
                  size="sm"
                  onPress={() => setInteriorId(selected.id)}
                />
                <View style={styles.row}>
                  <Button title="Done" variant="outline" size="sm" style={styles.flex} onPress={() => setSelectedId(null)} />
                  <Button title="Add room" icon={Plus} size="sm" color={C.main} style={styles.flex} onPress={() => setPickerOpen(true)} />
                </View>
              </View>
            ) : (
              <View style={styles.gap}>
                <Button title="Add a room" icon={Plus} color={C.main} onPress={() => setPickerOpen(true)} />
                {draft.rooms.length === 0 && (
                  <AppText variant="small" color={colors.textMuted} align="center">
                    Add each room, then drag it to where it is on your plot.
                  </AppText>
                )}
              </View>
            )}
            <RoomList
              plan={draft}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onDelete={deleteRoom}
              onInterior={setInteriorId}
              color={C.main}
              light={C.light}
            />
          </>
        )}

        {mode === 'door' && (
          <InfoNote
            tone={doorSide ? 'success' : 'info'}
            text={
              doorSide
                ? `Main door on the ${DIRECTION_NAMES[doorSide].toLowerCase()} side. Tap another spot on a wall to move it.`
                : 'Tap the wall where your main door is. It snaps to the nearest wall.'
            }
          />
        )}

        {mode === 'north' && (
          <NorthPicker value={draft.northAngleDeg} onChange={deg => update(p => ({ ...p, northAngleDeg: deg }))} color={C.main} />
        )}

        {draft.simplified && mode === 'rooms' && !selected && (
          <InfoNote tone="warning" text="Some walls weren't straight, so they are shown as rectangles here." />
        )}
        {error && <InfoNote tone="warning" text={errorMessage(error) ?? 'Could not save the plan'} />}
      </ScrollView>

      <RoomInteriorEditor
        room={draft.rooms.find(r => r.id === interiorId) ?? null}
        plan={draft}
        color={C.main}
        light={C.light}
        onClose={() => setInteriorId(null)}
        onSave={room => {
          update(p => ({ ...p, rooms: p.rooms.map(r => (r.id === room.id ? room : r)) }));
          setInteriorId(null);
        }}
      />

      <RoomPicker
        visible={pickerOpen}
        kinds={kinds}
        plan={draft}
        color={C.main}
        light={C.light}
        onClose={() => setPickerOpen(false)}
        onPick={kind => {
          const room = newRoom(kind, draft);
          update(p => ({ ...p, rooms: [...p.rooms, room] }));
          setSelectedId(room.id);
          setPickerOpen(false);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: { gap: spacing.md, paddingBottom: spacing.lg },
  content: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  gap: { gap: spacing.sm },
  flex: { flex: 1 },
});

