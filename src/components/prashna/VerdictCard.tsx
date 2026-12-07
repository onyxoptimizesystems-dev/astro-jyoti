import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Clock, CircleCheck, CircleSlash, Hourglass, Scale } from 'lucide-react-native';
import { AppText, Card, ProgressBar } from '@/components/common';
import type { PrashnaTiming, Verdict } from '@/services/api/modules/prashna';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';

const VERDICTS: Record<Verdict, { label: string; labelHi: string; color: string; light: string; icon: typeof Clock }> = {
  yes: { label: 'Favourable', labelHi: 'अनुकूल', color: colors.success, light: colors.successLight, icon: CircleCheck },
  no: { label: 'Not favourable', labelHi: 'प्रतिकूल', color: colors.danger, light: colors.dangerLight, icon: CircleSlash },
  delayed: { label: 'Favourable, with delay', labelHi: 'अनुकूल, देरी से', color: colors.warning, light: colors.warningLight, icon: Hourglass },
  mixed: { label: 'Mixed', labelHi: 'मिश्रित', color: moduleColors.prashna.main, light: moduleColors.prashna.light, icon: Scale },
};

interface VerdictCardProps {
  verdict: Verdict;
  /** Chart support, 0..100. */
  confidence: number;
  timing: PrashnaTiming | null;
  summary: string;
  /** The short disclaimer line every answer card carries. */
  note: string | null;
  hindi?: boolean;
}

/** The answer at a glance: verdict, chart support, timing and the short disclaimer. */
export function VerdictCard({ verdict, confidence, timing, summary, note, hindi = false }: VerdictCardProps) {
  const v = VERDICTS[verdict];
  const Icon = v.icon;
  return (
    <Card>
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: v.light }]}>
          <Icon size={30} color={v.color} />
        </View>
        <View style={styles.flex}>
          <AppText variant="label" color={colors.textMuted} uppercase>
            {hindi ? 'उत्तर' : 'The chart suggests'}
          </AppText>
          <AppText variant="h2" color={v.color}>
            {hindi ? v.labelHi : v.label}
          </AppText>
        </View>
      </View>
      <View style={styles.conf}>
        <View style={styles.confRow}>
          <AppText variant="small" color={colors.textSecondary}>
            {hindi ? 'कुंडली का समर्थन' : 'Chart support'}
          </AppText>
          <AppText variant="small" weight="700">
            {confidence}%
          </AppText>
        </View>
        <ProgressBar value={confidence / 100} color={v.color} />
      </View>
      <View style={styles.timing}>
        <Clock size={16} color={moduleColors.prashna.main} />
        <AppText variant="small" style={styles.flex}>
          {timing
            ? hindi
              ? timing.textHi
              : timing.text
            : hindi
              ? 'समय अनिश्चित — शास्त्रीय विधियाँ अभी एकमत नहीं हैं।'
              : "Timing uncertain — the classical timing methods don't agree for this chart."}
        </AppText>
      </View>
      <AppText variant="body" color={colors.textSecondary} style={styles.summary}>
        {summary}
      </AppText>
      {note && (
        <AppText variant="caption" color={colors.textMuted} style={styles.note}>
          {note}
        </AppText>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  icon: { width: 64, height: 64, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  conf: { gap: spacing.xs, marginTop: spacing.lg },
  confRow: { flexDirection: 'row', justifyContent: 'space-between' },
  timing: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: moduleColors.prashna.light,
  },
  summary: { marginTop: spacing.md },
  note: { marginTop: spacing.sm },
});
