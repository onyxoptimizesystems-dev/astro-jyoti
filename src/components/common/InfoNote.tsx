import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AlertTriangle, Info, LucideIcon, ShieldCheck } from 'lucide-react-native';
import { colors, radius, spacing } from '@/utils/theme';
import { AppText } from './AppText';

type Tone = 'info' | 'warning' | 'success';

const TONES: Record<Tone, { bg: string; fg: string; icon: LucideIcon }> = {
  info: { bg: colors.primaryLight, fg: colors.primary, icon: Info },
  warning: { bg: colors.warningLight, fg: colors.warning, icon: AlertTriangle },
  success: { bg: colors.successLight, fg: colors.success, icon: ShieldCheck },
};

/** Small boxed note: disclaimers, privacy notes, parser warnings. */
export function InfoNote({ text, tone = 'info' }: { text: string; tone?: Tone }) {
  const t = TONES[tone];
  const Icon = t.icon;
  return (
    <View style={[styles.box, { backgroundColor: t.bg }]}>
      <Icon size={16} color={t.fg} style={styles.icon} />
      <AppText variant="small" color={colors.textSecondary} style={styles.text}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md },
  icon: { marginTop: 2 },
  text: { flex: 1 },
});
