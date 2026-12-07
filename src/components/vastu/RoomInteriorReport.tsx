import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { AlertTriangle, CheckCircle2 } from 'lucide-react-native';
import { AppText, Card, Divider } from '@/components/common';
import type { Finding, PlanModel } from '@/services/api/modules/vastu';
import { FACING_LABEL, interiorKind, itemFacts, zoneName } from '@/utils/interior';
import { fromModel, interiorPlan } from '@/utils/planEditor';
import { colors, radius, SCREEN_PADDING, spacing } from '@/utils/theme';
import { PlanCanvas } from './PlanCanvas';
import { roomIcon } from './RoomPicker';

interface RoomInteriorReportProps {
  model: PlanModel;
  defects: Finding[];
  strengths: Finding[];
  color: string;
  light: string;
}

/**
 * Report section: every furnished room drawn on its own 8-direction grid with
 * item icons (as the user placed them), then each item's Vastu verdicts.
 */
export function RoomInteriorReport({ model, defects, strengths, color, light }: RoomInteriorReportProps) {
  const { width } = useWindowDimensions();
  const size = Math.min(width - SCREEN_PADDING * 2 - spacing.lg * 2, 360);
  const plan = fromModel(model);
  const rooms = plan.rooms.filter(r => r.interior?.length);

  if (!rooms.length) {
    return (
      <Card>
        <AppText variant="bodyStrong">No room interiors yet</AppText>
        <AppText variant="small" color={colors.textMuted}>
          Open the plan, tap “Plan interior” on a room and place the bed, stove, toilet seat, mandir… to get Vastu
          checks inside each room.
        </AppText>
      </Card>
    );
  }

  return (
    <View style={styles.list}>
      {rooms.map(room => {
        const sub = interiorPlan(room, plan);
        const findingsOf = (itemId: string) => ({
          bad: defects.filter(f => f.subjectId === `${room.id}/${itemId}`),
          good: strengths.filter(f => f.subjectId === `${room.id}/${itemId}`),
        });
        const tones = Object.fromEntries(
          sub.rooms.map(it => {
            const f = findingsOf(it.id);
            return [it.id, f.bad.length ? 'bad' : f.good.length ? 'good' : undefined];
          }),
        ) as Record<string, 'good' | 'bad' | undefined>;
        const Icon = roomIcon(room.type);
        return (
          <Card key={room.id}>
            <View style={styles.head}>
              <View style={[styles.roomIcon, { backgroundColor: light }]}>
                <Icon size={18} color={color} />
              </View>
              <View style={styles.flex}>
                <AppText variant="h3">{room.label} interior</AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  {sub.rooms.length} {sub.rooms.length === 1 ? 'item' : 'items'} · the room's own 8 directions
                </AppText>
              </View>
            </View>
            <PlanCanvas
              plan={sub}
              mode="rooms"
              selectedId={null}
              onSelect={() => undefined}
              onChangeRoom={() => undefined}
              onPlaceDoor={() => undefined}
              size={size}
              color={color}
              tones={tones}
              centreLabel="Centre"
              readOnly
              accessibilityLabel={`${room.label} interior map`}
            />
            {sub.rooms.map((item, i) => {
              const facts = itemFacts(item, sub);
              const kind = interiorKind(item.type);
              const { bad, good } = findingsOf(item.id);
              const ItemIcon = roomIcon(item.type);
              const tone = tones[item.id];
              return (
                <View key={item.id}>
                  {i > 0 && <Divider inset={44} />}
                  <View style={styles.item}>
                    <View
                      style={[
                        styles.itemIcon,
                        { backgroundColor: tone === 'bad' ? colors.dangerLight : tone === 'good' ? colors.successLight : light },
                      ]}
                    >
                      <ItemIcon
                        size={16}
                        color={tone === 'bad' ? colors.danger : tone === 'good' ? colors.success : color}
                      />
                    </View>
                    <View style={styles.flex}>
                      <AppText variant="bodyStrong">{item.label}</AppText>
                      <AppText variant="caption" color={colors.textMuted}>
                        In the {zoneName(facts.zone)} of the room
                        {facts.facing && kind?.facing ? ` · ${FACING_LABEL[kind.facing].toLowerCase()} ${facts.facing}` : ''}
                      </AppText>
                      {[...bad.map(f => ({ f, ok: false })), ...good.map(f => ({ f, ok: true }))].map(({ f, ok }) => (
                        <View key={f.ruleCode + f.number} style={styles.check}>
                          {ok ? (
                            <CheckCircle2 size={14} color={colors.success} />
                          ) : (
                            <AlertTriangle size={14} color={colors.danger} />
                          )}
                          <AppText variant="small" color={ok ? colors.success : colors.danger} style={styles.flex}>
                            {f.messageEn}
                          </AppText>
                        </View>
                      ))}
                      {!bad.length && !good.length && (
                        <AppText variant="small" color={colors.textMuted}>
                          No specific rule for this spot.
                        </AppText>
                      )}
                    </View>
                  </View>
                </View>
              );
            })}
          </Card>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  roomIcon: { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  item: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.sm },
  itemIcon: { width: 30, height: 30, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  check: { flexDirection: 'row', gap: spacing.xs, alignItems: 'flex-start', marginTop: 2 },
});
