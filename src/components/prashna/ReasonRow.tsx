import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Minus, ThumbsDown, ThumbsUp } from 'lucide-react-native';
import { AppText } from '@/components/common';
import type { ReasonEffect, RuleSource } from '@/services/api/modules/prashna';
import { citation } from '@/utils/prashna';
import { colors, radius, spacing } from '@/utils/theme';

export const EFFECT_STYLE = {
  supports: { icon: ThumbsUp, color: colors.success, bg: colors.successLight },
  opposes: { icon: ThumbsDown, color: colors.danger, bg: colors.dangerLight },
  neutral: { icon: Minus, color: colors.textMuted, bg: colors.surfaceMuted },
} as const;

interface ReasonRowProps {
  text: string;
  effect: ReasonEffect;
  source: RuleSource;
  /** Optional heading line, e.g. a yoga's name. */
  title?: string;
  ruleCode?: string;
}

/** One reason (a rule or yoga that fired) with its book and page — every answer is traceable. */
export function ReasonRow({ text, effect, source, title, ruleCode }: ReasonRowProps) {
  const e = EFFECT_STYLE[effect];
  const Icon = e.icon;
  return (
    <View style={styles.row}>
      <View style={[styles.icon, { backgroundColor: e.bg }]}>
        <Icon size={14} color={e.color} />
      </View>
      <View style={styles.text}>
        {title && <AppText variant="bodyStrong">{title}</AppText>}
        <AppText variant="small">{text}</AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {[citation(source), ruleCode].filter(Boolean).join(' · ')}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.sm },
  icon: { width: 28, height: 28, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
});
