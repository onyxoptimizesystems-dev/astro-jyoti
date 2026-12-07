import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LayoutGrid, Trash2 } from 'lucide-react-native';
import { AppText, Badge, Divider, IconButton, PressableScale } from '@/components/common';
import { colors, radius, spacing } from '@/utils/theme';
import { DIRECTION_NAMES, EditorPlan, roomZone } from '@/utils/planEditor';
import { roomIcon } from './RoomPicker';

interface RoomListProps {
  plan: EditorPlan;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  /** Open the room's interior (furniture) editor. */
  onInterior?: (id: string) => void;
  color: string;
  light: string;
}

const num = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

/** Rooms on this floor: size and Vastu zone, tap to select, bin to remove. */
export function RoomList({ plan, selectedId, onSelect, onDelete, onInterior, color, light }: RoomListProps) {
  if (plan.rooms.length === 0) return null;
  const unit = plan.unit === 'ft' ? 'ft' : 'm';

  return (
    <View style={styles.card}>
      <AppText variant="label" color={colors.textSecondary} uppercase style={styles.title}>
        Rooms on this floor ({plan.rooms.length}) · tap to edit
      </AppText>
      {plan.rooms.map((room, i) => {
        const Icon = roomIcon(room.type);
        const zone = roomZone(room, plan);
        const selected = room.id === selectedId;
        return (
          <View key={room.id}>
            {i > 0 && <Divider inset={52} />}
            <PressableScale
              onPress={() => onSelect(room.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${room.label}, ${zone === 'Centre' ? 'centre' : DIRECTION_NAMES[zone]} zone`}
              style={[styles.row, selected && { backgroundColor: light }]}
            >
              <View style={[styles.icon, { backgroundColor: selected ? color : light }]}>
                <Icon size={18} color={selected ? colors.textOnDark : color} />
              </View>
              <View style={styles.text}>
                <AppText variant="bodyStrong" numberOfLines={1}>
                  {room.label || 'Unnamed room'}
                </AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  {num(room.w)} × {num(room.h)} {unit}
                </AppText>
                {onInterior && (
                  <PressableScale
                    onPress={() => onInterior(room.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Plan the interior of ${room.label}`}
                    style={[styles.interior, { borderColor: color }]}
                  >
                    <LayoutGrid size={12} color={color} />
                    <AppText variant="caption" weight="700" color={color}>
                      {room.interior?.length
                        ? `Interior · ${room.interior.length} ${room.interior.length === 1 ? 'item' : 'items'}`
                        : 'Plan interior'}
                    </AppText>
                  </PressableScale>
                )}
              </View>
              <Badge label={zone === 'Centre' ? 'Centre' : zone} tone={zone === 'Centre' ? 'warning' : 'neutral'} />
              <IconButton
                icon={Trash2}
                size={34}
                color={colors.danger}
                background="transparent"
                onPress={() => onDelete(room.id)}
                accessibilityLabel={`Delete ${room.label}`}
              />
            </PressableScale>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingVertical: spacing.sm },
  title: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.sm,
  },
  icon: { width: 32, height: 32, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 1, alignItems: 'flex-start' },
  interior: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
});
