import React, { useMemo, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  ArrowUp,
  Check,
  CheckCircle2,
  CircleDashed,
  Plus,
  RotateCcw,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react-native';
import type { Direction8 } from '@/services/api/modules/vastu';
import { AppText, Badge, Button, Divider, IconButton, Input, PressableScale } from '@/components/common';
import {
  applyInterior,
  clampRoom,
  directionOf,
  EditorPlan,
  EditorRoom,
  interiorPlan,
  newRoom,
} from '@/utils/planEditor';
import { checkItem, FACING_LABEL, interiorKind, interiorKinds, itemTone, zoneName } from '@/utils/interior';
import { colors, radius, SCREEN_PADDING, spacing } from '@/utils/theme';
import { PlanCanvas } from './PlanCanvas';
import { RoomPicker, roomIcon } from './RoomPicker';

interface RoomInteriorEditorProps {
  /** The room being furnished; null = closed. */
  room: EditorRoom | null;
  plan: EditorPlan;
  color: string;
  light: string;
  onSave: (room: EditorRoom) => void;
  onClose: () => void;
}

const COMPASS: Direction8[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const num = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

/**
 * Room interior: place furniture and fittings inside one room and see the
 * room's own 8 directions, with live Vastu checks for each item.
 */
export function RoomInteriorEditor({ room, plan, ...rest }: RoomInteriorEditorProps) {
  return (
    <Modal visible={!!room} animationType="slide" presentationStyle="fullScreen" onRequestClose={rest.onClose}>
      {room && <Editor key={room.id} room={room} plan={plan} {...rest} />}
    </Modal>
  );
}

function Editor({ room, plan, color, light, onSave, onClose }: RoomInteriorEditorProps & { room: EditorRoom }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const canvasSize = Math.min(width - SCREEN_PADDING * 2, height * 0.4, 420);
  const [sub, setSub] = useState<EditorPlan>(() => interiorPlan(room, plan));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [dirty, setDirty] = useState(false);

  const update = (fn: (p: EditorPlan) => EditorPlan) => {
    setSub(fn);
    setDirty(true);
  };
  const changeItem = (item: EditorRoom) => update(p => ({ ...p, rooms: p.rooms.map(r => (r.id === item.id ? item : r)) }));

  const results = useMemo(() => sub.rooms.map(item => ({ item, ...checkItem(item, sub) })), [sub]);
  const tones = Object.fromEntries(results.map(r => [r.item.id, itemTone(r.checks)]));
  const good = results.filter(r => itemTone(r.checks) === 'good').length;
  const bad = results.filter(r => itemTone(r.checks) === 'bad').length;
  const unset = results.filter(r => interiorKind(r.item.type)?.facing && r.item.facingDeg == null).length;

  const selected = sub.rooms.find(r => r.id === selectedId) ?? null;
  // Compass direction ↔ angle on the drawing (north may be turned).
  const drawingDeg = (dir: Direction8) => (COMPASS.indexOf(dir) * 45 + sub.northAngleDeg) % 360;
  const facingDir = (deg: number) =>
    directionOf({ x: Math.sin((deg * Math.PI) / 180), y: Math.cos((deg * Math.PI) / 180) }, sub.northAngleDeg);
  const rotateTo = (deg: number) => {
    if (!selected) return;
    changeItem(clampRoom({ ...selected, facingDeg: ((Math.round(deg) % 360) + 360) % 360 }, sub));
  };
  const selectedKind = selected ? interiorKind(selected.type) : undefined;
  const unit = plan.unit === 'ft' ? 'ft' : 'm';

  const close = () => {
    if (!dirty) return onClose();
    Alert.alert('Discard interior changes?', undefined, [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: onClose },
    ]);
  };

  const remove = (id: string) =>
    Alert.alert(`Remove ${sub.rooms.find(r => r.id === id)?.label ?? 'item'}?`, undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          update(p => ({ ...p, rooms: p.rooms.filter(r => r.id !== id) }));
          setSelectedId(s => (s === id ? null : s));
        },
      },
    ]);

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.head}>
        <View style={styles.flex}>
          <AppText variant="h2" numberOfLines={1}>
            {room.label} interior
          </AppText>
          <AppText variant="small" color={colors.textMuted}>
            The room's own 8 directions · drag items into place
          </AppText>
        </View>
        <IconButton icon={X} onPress={close} accessibilityLabel="Close interior" />
      </View>

      <PlanCanvas
        plan={sub}
        mode="rooms"
        selectedId={selectedId}
        onSelect={setSelectedId}
        onChangeRoom={changeItem}
        onPlaceDoor={() => undefined}
        size={canvasSize}
        color={color}
        tones={tones}
        centreLabel="Centre"
        accessibilityLabel={`${room.label} interior drawing board`}
      />

      <ScrollView style={styles.flex} contentContainerStyle={styles.panel} keyboardShouldPersistTaps="handled">
        {selected ? (
          <View style={styles.gap}>
            <Input
              label={`Name · ${num(selected.w)} × ${num(selected.h)} ${unit}`}
              value={selected.label}
              onChangeText={label => changeItem({ ...selected, label })}
              maxLength={40}
            />
            <View style={styles.gap}>
              <AppText
                variant="caption"
                color={selectedKind?.facing && selected.facingDeg == null ? colors.warning : colors.textSecondary}
              >
                {selectedKind?.facing ? FACING_LABEL[selectedKind.facing] : 'Rotate'}
                {selected.facingDeg == null
                  ? selectedKind?.facing
                    ? ' — not set yet · tap a direction or drag the ⟳ handle'
                    : ' · drag the ⟳ handle or tap a direction'
                  : ` ${facingDir(selected.facingDeg)} · ${Math.round(selected.facingDeg)}° on the drawing`}
              </AppText>
              <View style={styles.compass}>
                {COMPASS.map(dir => {
                  const deg = drawingDeg(dir);
                  const on = selected.facingDeg != null && facingDir(selected.facingDeg) === dir;
                  return (
                    <PressableScale
                      key={dir}
                      onPress={() => rotateTo(deg)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      accessibilityLabel={`${selectedKind?.facing ? FACING_LABEL[selectedKind.facing] : 'Turn to'} ${dir}`}
                      style={[styles.dir, on && { backgroundColor: color, borderColor: color }]}
                    >
                      <View style={{ transform: [{ rotate: `${deg}deg` }] }}>
                        <ArrowUp size={14} color={on ? colors.textOnDark : colors.text} />
                      </View>
                      <AppText variant="caption" weight="700" color={on ? colors.textOnDark : colors.text}>
                        {dir}
                      </AppText>
                    </PressableScale>
                  );
                })}
              </View>
            </View>
            <View style={styles.row}>
              <Button
                title="15°"
                icon={RotateCcw}
                variant="outline"
                size="sm"
                style={styles.flex}
                accessibilityLabel="Rotate 15 degrees anticlockwise"
                onPress={() => rotateTo((selected.facingDeg ?? 0) - 15)}
              />
              <Button
                title="15°"
                icon={RotateCw}
                variant="outline"
                size="sm"
                style={styles.flex}
                accessibilityLabel="Rotate 15 degrees clockwise"
                onPress={() => rotateTo((selected.facingDeg ?? 0) + 15)}
              />
              <Button
                title="90°"
                icon={RotateCw}
                variant="outline"
                size="sm"
                style={styles.flex}
                accessibilityLabel="Rotate 90 degrees clockwise"
                onPress={() => rotateTo((selected.facingDeg ?? 0) + 90)}
              />
            </View>
            <View style={styles.row}>
              <Button title="Remove" icon={Trash2} variant="danger" size="sm" style={styles.flex} onPress={() => remove(selected.id)} />
              <Button title="Done" variant="outline" size="sm" style={styles.flex} onPress={() => setSelectedId(null)} />
            </View>
          </View>
        ) : (
          <View style={styles.gap}>
            <Button title="Add furniture or fitting" icon={Plus} color={color} onPress={() => setPickerOpen(true)} />
            {sub.rooms.length === 0 && (
              <AppText variant="small" color={colors.textMuted} align="center">
                Add the bed, stove, toilet seat, mandir… then drag each one to where it is in the room.
              </AppText>
            )}
          </View>
        )}

        {results.length > 0 && (
          <View style={styles.card}>
            <View style={styles.summary}>
              <AppText variant="label" color={colors.textSecondary} uppercase>
                Vastu inside this room
              </AppText>
              <View style={styles.badges}>
                {good > 0 && <Badge label={`${good} good`} tone="success" />}
                {bad > 0 && <Badge label={`${bad} to fix`} tone="danger" />}
                {unset > 0 && <Badge label={`${unset} facing not set`} tone="warning" />}
              </View>
            </View>
            {results.map(({ item, facts, checks }, i) => {
              const Icon = roomIcon(item.type);
              const kind = interiorKind(item.type);
              const isSel = item.id === selectedId;
              return (
                <View key={item.id}>
                  {i > 0 && <Divider inset={52} />}
                  <PressableScale
                    onPress={() => setSelectedId(item.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSel }}
                    style={[styles.item, isSel && { backgroundColor: light }]}
                  >
                    <View style={[styles.icon, { backgroundColor: isSel ? color : light }]}>
                      <Icon size={18} color={isSel ? colors.textOnDark : color} />
                    </View>
                    <View style={styles.flex}>
                      <AppText variant="bodyStrong" numberOfLines={1}>
                        {item.label}
                      </AppText>
                      <AppText variant="caption" color={colors.textMuted}>
                        In the {zoneName(facts.zone)} of the room
                        {facts.facing && kind?.facing ? ` · ${FACING_LABEL[kind.facing].toLowerCase()} ${facts.facing}` : ''}
                        {facts.againstWall && item.type === 'dressing_mirror' ? ` · on the ${facts.againstWall} wall` : ''}
                      </AppText>
                      {checks.map((c, j) => (
                        <View key={j} style={styles.check}>
                          {c.effect === 'good' ? (
                            <CheckCircle2 size={14} color={colors.success} />
                          ) : (
                            <AlertTriangle size={14} color={colors.danger} />
                          )}
                          <AppText variant="small" color={c.effect === 'good' ? colors.success : colors.danger} style={styles.flex}>
                            {c.text}
                          </AppText>
                        </View>
                      ))}
                      {kind?.facing && item.facingDeg == null && (
                        <View style={styles.check}>
                          <CircleDashed size={14} color={colors.warning} />
                          <AppText variant="small" color={colors.warning} style={styles.flex}>
                            Tap it and set which way {kind.facing === 'head' ? 'the head points' : kind.facing === 'door' ? 'the door opens' : 'you face'}.
                          </AppText>
                        </View>
                      )}
                      {checks.length === 0 && !(kind?.facing && item.facingDeg == null) && (
                        <AppText variant="small" color={colors.textMuted}>
                          No specific rule for this spot — it's fine here.
                        </AppText>
                      )}
                    </View>
                    <IconButton
                      icon={Trash2}
                      size={34}
                      color={colors.danger}
                      background="transparent"
                      onPress={() => remove(item.id)}
                      accessibilityLabel={`Remove ${item.label}`}
                    />
                  </PressableScale>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button
          title={`Save ${room.label} interior`}
          icon={Check}
          color={color}
          onPress={() => onSave(applyInterior(room, sub))}
        />
      </View>

      <RoomPicker
        visible={pickerOpen}
        kinds={interiorKinds(room.type, room.label)}
        plan={sub}
        placed={sub.rooms}
        color={color}
        light={light}
        title="Add to the room"
        subtitle="Pick an item — it appears in the middle of the room, then drag it into place."
        onClose={() => setPickerOpen(false)}
        onPick={kind => {
          const item = newRoom(kind, sub);
          update(p => ({ ...p, rooms: [...p.rooms, { ...item, facingDeg: null }] }));
          setSelectedId(item.id);
          setPickerOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, gap: spacing.md },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, paddingHorizontal: SCREEN_PADDING },
  flex: { flex: 1 },
  panel: { paddingHorizontal: SCREEN_PADDING, gap: spacing.md, paddingBottom: spacing.lg },
  gap: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  compass: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  dir: {
    width: '23.5%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  facing: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingVertical: spacing.sm },
  summary: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, gap: spacing.xs },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  item: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  icon: { width: 32, height: 32, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  check: { flexDirection: 'row', gap: spacing.xs, alignItems: 'flex-start', marginTop: 2 },
  footer: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
