import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { ChevronDown, ChevronUp, CircleCheck, Hammer, Sparkles, TriangleAlert } from 'lucide-react-native';
import { AppText, Badge, PressableScale } from '@/components/common';
import type { Finding } from '@/services/api/modules/vastu';
import { colors, radius, shadows, spacing } from '@/utils/theme';

interface FindingCardProps {
  finding: Finding;
  kind: 'defect' | 'strength';
  onFocus?: (subjectId: string) => void;
}

/** A defect (expandable, with remedies) or a strength from the analysis. */
export function FindingCard({ finding, kind, onFocus }: FindingCardProps) {
  const [open, setOpen] = useState(false);
  const isDefect = kind === 'defect';
  const major = finding.severity >= 4;
  const tint = isDefect ? (major ? colors.danger : colors.warning) : colors.success;
  const tintLight = isDefect ? (major ? colors.dangerLight : colors.warningLight) : colors.successLight;
  const Icon = isDefect ? TriangleAlert : CircleCheck;

  return (
    <Animated.View layout={LinearTransition.duration(220)} style={[styles.card, shadows.sm]}>
      <PressableScale
        scaleTo={0.99}
        onPress={() => {
          if (isDefect) setOpen(o => !o);
          onFocus?.(finding.subjectId);
        }}
        style={styles.head}
        accessibilityLabel={finding.messageEn}
        accessibilityState={{ expanded: open }}
      >
        <View style={[styles.icon, { backgroundColor: tintLight }]}>
          <Icon size={18} color={tint} />
        </View>
        <View style={styles.text}>
          <View style={styles.row}>
            <AppText variant="caption" color={colors.textMuted}>
              {finding.subjectLabel}
            </AppText>
            {isDefect && <Badge label={major ? 'Major' : 'Minor'} tone={major ? 'danger' : 'warning'} />}
          </View>
          <AppText variant="bodyStrong">{finding.messageEn}</AppText>
        </View>
        {isDefect && (open ? <ChevronUp size={18} color={colors.textMuted} /> : <ChevronDown size={18} color={colors.textMuted} />)}
      </PressableScale>

      {open && finding.remedies.length > 0 && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.remedies}>
          <AppText variant="label" color={colors.textMuted} uppercase>
            Remedies — try these first
          </AppText>
          {finding.remedies.map(r => {
            const structural = r.type === 'structural';
            const RIcon = structural ? Hammer : Sparkles;
            return (
              <View key={r.code} style={styles.remedy}>
                <RIcon size={16} color={structural ? colors.textMuted : colors.accent} style={styles.remedyIcon} />
                <View style={styles.text}>
                  <AppText variant="small" weight="700">
                    {r.titleEn}
                  </AppText>
                  <AppText variant="small" color={colors.textSecondary}>
                    {r.descriptionEn}
                  </AppText>
                </View>
              </View>
            );
          })}
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden' },
  head: { flexDirection: 'row', gap: spacing.md, padding: spacing.lg, alignItems: 'center' },
  icon: { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  remedies: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  remedy: { flexDirection: 'row', gap: spacing.sm },
  remedyIcon: { marginTop: 2 },
});
