import React from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Archive,
  Armchair,
  Banknote,
  Bath,
  Bed,
  BedDouble,
  BedSingle,
  BookOpen,
  Briefcase,
  Car,
  Cog,
  ConciergeBell,
  Coffee,
  CookingPot,
  Droplets,
  Fence,
  Flame,
  Footprints,
  LucideIcon,
  Package,
  PackageCheck,
  Server,
  Sofa,
  Sparkles,
  Square,
  Toilet,
  Trees,
  Truck,
  Users,
  Utensils,
  WashingMachine,
  X,
  Baby,
  Droplet,
  Flower2,
  Frame,
  GlassWater,
  LampDesk,
  Lock,
  Monitor,
  Refrigerator,
  Shirt,
  ShowerHead,
  Thermometer,
  Tv,
  Store,
  Building2,
  ShieldCheck,
  Clock,
  Image,
  Scale,
} from 'lucide-react-native';
import { AppText, IconButton, PressableScale } from '@/components/common';
import { colors, radius, SCREEN_PADDING, shadows, spacing } from '@/utils/theme';
import { EditorPlan, groupRoomKinds, kindSizeText, RoomKind } from '@/utils/planEditor';

const ROOM_ICONS: Record<string, LucideIcon> = {
  living_room: Sofa,
  master_bedroom: BedDouble,
  bedroom: Bed,
  children_bedroom: Baby,
  guest_room: BedSingle,
  study: BookOpen,
  pooja_room: Sparkles,
  kitchen: CookingPot,
  dining: Utensils,
  balcony: Fence,
  garage: Car,
  toilet: Toilet,
  bathroom: Bath,
  utility: WashingMachine,
  store_room: Archive,
  staircase: Footprints,
  open_area: Trees,
  other: Square,
  owner_cabin: Briefcase,
  cash_room: Banknote,
  reception: ConciergeBell,
  server_room: Server,
  pantry: Coffee,
  machinery: Cog,
  boiler: Flame,
  raw_material: Package,
  finished_goods: PackageCheck,
  loading: Truck,
  etp: Droplets,
  labour_quarters: Users,
  shop: Store,
  admin_office: Building2,
  security_room: ShieldCheck,
  // room interiors
  bed: BedDouble,
  wardrobe: Shirt,
  dressing_mirror: Frame,
  study_desk: LampDesk,
  sofa: Sofa,
  tv_unit: Tv,
  dining_table: Utensils,
  cooking_stove: Flame,
  kitchen_sink: Droplet,
  refrigerator: Refrigerator,
  water_purifier: GlassWater,
  toilet_seat: Toilet,
  shower: ShowerHead,
  wash_basin: Droplets,
  geyser: Thermometer,
  washing_machine: WashingMachine,
  mandir: Flower2,
  cash_locker: Lock,
  office_desk: Monitor,
  cash_counter: Banknote,
  weighing_scale: Scale,
  showcase: Archive,
  wall_clock: Clock,
  ancestor_photo: Image,
};

export const roomIcon = (type: string): LucideIcon => ROOM_ICONS[type] ?? Armchair;

interface RoomPickerProps {
  visible: boolean;
  kinds: RoomKind[];
  plan: EditorPlan;
  color: string;
  light: string;
  onPick: (kind: RoomKind) => void;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  /** Count already-placed boxes of each type from this list (defaults to plan.rooms). */
  placed?: { type: string }[];
}

const COLUMNS = 3;

/**
 * "Add a room" sheet: every room type as a labelled tile with its icon and
 * typical size, grouped (bedrooms, kitchen, bath…). Tiles show how many of
 * that room are already on the plan.
 */
export function RoomPicker({
  visible,
  kinds,
  plan,
  color,
  light,
  onPick,
  onClose,
  title = 'Add a room',
  subtitle = 'Pick a room — it appears in the middle of the plot, then drag it into place.',
  placed,
}: RoomPickerProps) {
  const insets = useSafeAreaInsets();
  const counts = (placed ?? plan.rooms).reduce<Record<string, number>>((acc, r) => {
    acc[r.type] = (acc[r.type] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.sheet}>
        <View style={styles.head}>
          <View style={styles.flex}>
            <AppText variant="h2">{title}</AppText>
            <AppText variant="small" color={colors.textMuted}>
              {subtitle}
            </AppText>
          </View>
          <IconButton icon={X} onPress={onClose} accessibilityLabel="Close" />
        </View>

        <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xl }]}>
          {groupRoomKinds(kinds).map(section => (
            <View key={section.group} style={styles.section}>
              <AppText variant="label" color={colors.textSecondary} uppercase>
                {section.group}
              </AppText>
              <View style={styles.grid}>
                {section.kinds.map(kind => {
                  const Icon = roomIcon(kind.type);
                  const added = counts[kind.type] ?? 0;
                  return (
                    <PressableScale
                      key={kind.type + kind.label}
                      onPress={() => onPick(kind)}
                      accessibilityRole="button"
                      accessibilityLabel={`Add ${kind.label}${added ? `, ${added} already on the plan` : ''}`}
                      style={[styles.tile, shadows.sm]}
                    >
                      {added > 0 && (
                        <View style={[styles.count, { backgroundColor: color }]}>
                          <AppText variant="caption" color={colors.textOnDark}>
                            {added}
                          </AppText>
                        </View>
                      )}
                      <View style={[styles.icon, { backgroundColor: light }]}>
                        <Icon size={22} color={color} />
                      </View>
                      <AppText variant="bodyStrong" align="center" numberOfLines={1}>
                        {kind.label}
                      </AppText>
                      <AppText variant="caption" color={colors.textMuted} align="center">
                        {kindSizeText(kind, plan.unit)}
                      </AppText>
                    </PressableScale>
                  );
                })}
                {/* Keep the last row's tiles the same width. */}
                {Array.from({ length: (COLUMNS - (section.kinds.length % COLUMNS)) % COLUMNS }).map((_, i) => (
                  <View key={`pad${i}`} style={styles.pad} />
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const GAP = spacing.sm;
const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: colors.background },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  flex: { flex: 1, gap: spacing.xs },
  body: { paddingHorizontal: SCREEN_PADDING, gap: spacing.xl },
  section: { gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  tile: {
    flexBasis: '31%',
    flexGrow: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  pad: { flexBasis: '31%', flexGrow: 1 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  count: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
