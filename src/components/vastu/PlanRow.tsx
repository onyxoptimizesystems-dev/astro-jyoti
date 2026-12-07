import React from 'react';
import { StyleSheet, View } from 'react-native';
import { FileImage, FileText, LucideIcon, PencilRuler } from 'lucide-react-native';
import { AppText, Badge, BadgeTone, PressableScale } from '@/components/common';
import type { PlanStatus, VastuPlan } from '@/services/api/modules/vastu';
import { colors, radius, spacing } from '@/utils/theme';

const STATUS: Record<PlanStatus, { label: string; tone: BadgeTone }> = {
  awaiting_upload: { label: 'Uploading', tone: 'warning' },
  uploaded: { label: 'Needs tracing', tone: 'warning' },
  parsing: { label: 'Reading plan…', tone: 'info' },
  parsed: { label: 'Review needed', tone: 'accent' },
  model_draft: { label: 'Draft', tone: 'neutral' },
  confirmed: { label: 'Ready', tone: 'success' },
  failed: { label: 'Could not read', tone: 'danger' },
};

const fileIcon = (plan: VastuPlan): LucideIcon =>
  plan.fileType === 'image' ? FileImage : plan.fileType ? FileText : PencilRuler;

/** One floor plan inside a project. */
export function PlanRow({ plan, onPress }: { plan: VastuPlan; onPress: () => void }) {
  const s = STATUS[plan.status];
  const Icon = fileIcon(plan);
  return (
    <PressableScale onPress={onPress} style={styles.row} accessibilityLabel={plan.floorLabel}>
      <View style={styles.icon}>
        <Icon size={20} color={colors.primary} />
      </View>
      <View style={styles.text}>
        <AppText variant="bodyStrong">{plan.floorLabel}</AppText>
        <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
          {plan.originalFileName ?? 'Drawn by hand'}
          {plan.parseConfidence !== null ? ` · ${Math.round(plan.parseConfidence * 100)}% plan accuracy` : ''}
        </AppText>
      </View>
      <Badge label={s.label} tone={s.tone} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
});
