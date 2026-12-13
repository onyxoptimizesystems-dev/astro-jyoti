import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BadgeCheck,
  BookOpen,
  BookOpenText,
  HandHeart,
  Users,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  Combine,
  Compass,
  DoorOpen,
  Hand,
  Brain,
  ClipboardList,
  Clock,
  Crown,
  Download,
  Grid3x3,
  HeartHandshake,
  Hourglass,
  LucideIcon,
  MessageCircle,
  MessageCircleQuestion,
  Moon,
  Network,
  Orbit,
  ScrollText,
  Sparkles,
  Star,
  Sun,
  Target,
  X,
} from 'lucide-react-native';
import {
  AppText,
  GradientBackground,
  IconButton,
  PressableScale,
  SegmentedControl,
} from '@/components/common';
import type { Language } from '@/redux/slices/appSlice';
import {
  KUNDALI_MENU,
  KundaliMenuItem,
  menuLabel,
  sectionTitle,
} from '@/utils/kundaliMenu';
import { colors, moduleColors, motion, radius, spacing } from '@/utils/theme';

const C = moduleColors.astrology;
const MAX_WIDTH = 340;

const ICONS: Record<string, LucideIcon> = {
  chart: Star,
  moon: Moon,
  vargas: Grid3x3,
  transit: Orbit,
  planets: Sun,
  dasha: Hourglass,
  yogas: Sparkles,
  predictions: ScrollText,
  details: ClipboardList,
  kp: Target,
  kpSignificators: Network,
  kpPromises: BadgeCheck,
  kpTimeline: CalendarClock,
  kpRuling: Crown,
  kpHorary: MessageCircleQuestion,
  kpRectify: Clock,
  varshphal: CalendarDays,
  lalKitab: BookOpen,
  lalKitabReading: BookOpenText,
  lalKitabRemedies: HandHeart,
  lalKitabRin: Users,
  lalKitabVarshphal: CalendarRange,
  lalKitabCombos: Combine,
  lalKitabLife: Compass,
  lalKitabMakaan: DoorOpen,
  lalKitabCorrection: Hand,
  lalKitabMind: Brain,
  lalKitabPlanets: Sun,
  lalKitabFacts: ScrollText,
  milan: HeartHandshake,
  chat: MessageCircle,
  pdf: Download,
};

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
] as const;

interface KundaliDrawerProps {
  visible: boolean;
  onClose: () => void;
  name: string;
  /** "23 Dec 1981 · 09:40" */
  birth?: string;
  /** "Pathankot · 32°17′N 75°39′E · Asia/Kolkata" */
  place?: string;
  lang: Language;
  onLangChange: (lang: Language) => void;
  activeId?: string;
  /** Runs after the drawer has slid away, so a new screen or share sheet opens cleanly. */
  onSelect: (item: KundaliMenuItem) => void;
}

/** Side drawer on the Kundali screen: birth details, then every view and tool for this chart. */
export function KundaliDrawer({
  visible,
  onClose,
  name,
  birth,
  place,
  lang,
  onLangChange,
  activeId,
  onSelect,
}: KundaliDrawerProps) {
  const insets = useSafeAreaInsets();
  const { width: screen } = useWindowDimensions();
  const width = Math.min(MAX_WIDTH, Math.round(screen * 0.82));
  const progress = useSharedValue(0);
  const [mounted, setMounted] = useState(visible);
  const pending = useRef<KundaliMenuItem | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      progress.value = withTiming(1, motion.timing);
      return;
    }
    progress.value = withTiming(0, motion.timing);
    const t = setTimeout(() => {
      setMounted(false);
      const item = pending.current;
      pending.current = null;
      if (item) onSelectRef.current(item);
    }, motion.timing.duration);
    return () => clearTimeout(t);
  }, [visible, progress]);

  const backdrop = useAnimatedStyle(() => ({ opacity: progress.value }));
  const panel = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - progress.value) * width }],
  }));

  const select = (item: KundaliMenuItem) => {
    pending.current = item;
    onClose();
  };

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.backdrop, backdrop]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Close menu"
        />
      </Animated.View>
      <Animated.View style={[styles.panel, { width }, panel]}>
        <View style={[styles.head, { paddingTop: insets.top + spacing.md }]}>
          <GradientBackground from={C.dark} to={C.main} />
          <View style={styles.headRow}>
            <AppText
              variant="h3"
              color={colors.textOnDark}
              numberOfLines={1}
              style={styles.flex}
            >
              {name}
            </AppText>
            <IconButton
              icon={X}
              accessibilityLabel="Close menu"
              onPress={onClose}
              color={colors.textOnDark}
              background="rgba(255,255,255,0.14)"
              size={32}
            />
          </View>
          {birth ? (
            <AppText variant="small" color={colors.textOnDarkMuted}>
              {birth}
            </AppText>
          ) : null}
          {place ? (
            <AppText variant="small" color={colors.textOnDarkMuted}>
              {place}
            </AppText>
          ) : null}
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.list,
            { paddingBottom: insets.bottom + spacing.lg },
          ]}
        >
          {KUNDALI_MENU.map(section => (
            <View key={section.title} style={styles.section}>
              <AppText
                variant="label"
                color={colors.textMuted}
                uppercase
                style={styles.sectionTitle}
              >
                {sectionTitle(section, lang)}
              </AppText>
              {section.items.map(item => (
                <DrawerRow
                  key={item.id}
                  label={menuLabel(item, lang)}
                  icon={ICONS[item.id] ?? Star}
                  active={item.id === activeId}
                  onPress={() => select(item)}
                />
              ))}
            </View>
          ))}
          <View style={styles.lang}>
            <SegmentedControl
              segments={LANGUAGES}
              value={lang}
              onChange={onLangChange}
              color={C.main}
            />
          </View>
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

function DrawerRow({
  label,
  icon: Icon,
  active,
  onPress,
}: {
  label: string;
  icon: LucideIcon;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      style={[styles.row, active && styles.rowActive]}
    >
      <View style={[styles.icon, active && styles.iconActive]}>
        <Icon size={18} color={active ? colors.textOnDark : C.main} />
      </View>
      <AppText
        variant={active ? 'bodyStrong' : 'body'}
        color={active ? C.dark : colors.text}
        style={styles.flex}
      >
        {label}
      </AppText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: colors.overlay },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderBottomLeftRadius: radius.xl,
    overflow: 'hidden',
  },
  head: {
    overflow: 'hidden',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.xxs,
  },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  list: { paddingTop: spacing.sm },
  section: { paddingHorizontal: spacing.sm, paddingTop: spacing.md },
  sectionTitle: { paddingHorizontal: spacing.sm, paddingBottom: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  rowActive: { backgroundColor: C.light },
  icon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.light,
  },
  iconActive: { backgroundColor: C.main },
  lang: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
});
