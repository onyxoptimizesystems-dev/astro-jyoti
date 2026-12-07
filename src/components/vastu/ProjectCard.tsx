import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Building2, Factory, Home, LandPlot, LucideIcon, Store } from 'lucide-react-native';
import { AppText, PressableScale } from '@/components/common';
import type { PlanType, VastuProject } from '@/services/api/modules/vastu';
import { formatDate, humanize, scoreBand } from '@/utils/format';
import { bandColors, colors, moduleColors, radius, shadows, spacing } from '@/utils/theme';

export const PLAN_TYPE_ICONS: Record<PlanType, LucideIcon> = {
  house: Home,
  flat: Building2,
  office: Building2,
  shop: Store,
  industrial: Factory,
  society: Building2,
  empty_plot: LandPlot,
};

/** A property in the Vastu home list. */
export function ProjectCard({ project, onPress }: { project: VastuProject; onPress: () => void }) {
  const c = moduleColors.vastu;
  const Icon = PLAN_TYPE_ICONS[project.planType];
  const score = project.latestScore ?? null;
  const band = score !== null ? bandColors[scoreBand(score)] : null;

  return (
    <PressableScale onPress={onPress} style={[styles.card, shadows.sm]} accessibilityLabel={project.name}>
      <View style={[styles.icon, { backgroundColor: c.light }]}>
        <Icon size={22} color={c.main} />
      </View>
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {project.name}
        </AppText>
        <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
          {humanize(project.planType)} · {project.address ?? 'No address'} · {formatDate(project.createdAt)}
        </AppText>
      </View>
      <View style={[styles.score, { backgroundColor: band?.light ?? colors.surfaceMuted }]}>
        <AppText variant="bodyStrong" color={band?.main ?? colors.textMuted}>
          {score ?? '—'}
        </AppText>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  icon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  score: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
