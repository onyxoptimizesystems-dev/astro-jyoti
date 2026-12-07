import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CheckCircle2, ChevronDown, ChevronUp, Circle, Sunrise, TriangleAlert, XCircle } from 'lucide-react-native';
import { AppText, Badge, Card } from '@/components/common';
import type { MuhuratCheck, MuhuratDay } from '@/services/api/modules/vastu';
import { CHECK_TONE, Lang, muhuratDateParts, pick, VERDICT_META } from '@/utils/muhurat';
import { colors, radius, spacing } from '@/utils/theme';

interface MuhuratDayCardProps {
  day: MuhuratDay;
  lang: Lang;
  /** Module colour pair for the date tile. */
  color: { main: string; light: string };
  expanded: boolean;
  onToggle: () => void;
}

const CHECK_ICON = { success: CheckCircle2, neutral: Circle, danger: XCircle, warning: Circle } as const;
const CHECK_COLOR = { success: colors.success, neutral: colors.textMuted, danger: colors.danger, warning: colors.warning } as const;

function CheckRow({ check, lang }: { check: MuhuratCheck; lang: Lang }) {
  const tone = CHECK_TONE[check.status];
  const Icon = CHECK_ICON[tone];
  return (
    <View style={styles.check}>
      <Icon size={16} color={CHECK_COLOR[tone]} style={styles.checkIcon} />
      <View style={styles.flex}>
        <AppText variant="caption" color={colors.textMuted}>
          {pick(lang, check.label, check.labelHi)}
        </AppText>
        <AppText variant="small" color={colors.textSecondary}>
          {pick(lang, check.detail, check.detailHi)}
        </AppText>
      </View>
    </View>
  );
}

/** One day of the Muhurat calendar: date, verdict, panchang and (expanded) the rule checks. */
export function MuhuratDayCard({ day, lang, color, expanded, onToggle }: MuhuratDayCardProps) {
  const p = day.panchang;
  const date = muhuratDateParts(day.date);
  const verdict = VERDICT_META[day.verdict];
  const Chevron = expanded ? ChevronUp : ChevronDown;
  const avoid = day.verdict === 'avoid';

  return (
    <Card onPress={onToggle} accessibilityLabel={`${date.weekday} ${date.day} ${date.month}, ${verdict.label}`}>
      <View style={styles.row}>
        <View style={[styles.dateTile, { backgroundColor: avoid ? colors.surfaceMuted : color.light }]}>
          <AppText variant="label" color={avoid ? colors.textMuted : color.main} uppercase>
            {date.weekday}
          </AppText>
          <AppText variant="h2" color={avoid ? colors.textMuted : color.main}>
            {date.day}
          </AppText>
          <AppText variant="caption" color={colors.textMuted}>
            {date.month}
          </AppText>
        </View>

        <View style={styles.flex}>
          <View style={styles.titleRow}>
            <Badge label={pick(lang, verdict.label, verdict.labelHi)} tone={verdict.tone} />
            <AppText variant="caption" color={colors.textMuted}>
              {`${day.score}/100`}
            </AppText>
          </View>
          <AppText variant="bodyStrong">{pick(lang, p.tithi, p.tithiHi)}</AppText>
          <AppText variant="small" color={colors.textSecondary}>
            {`${pick(lang, p.nakshatra, p.nakshatraHi)} · ${pick(lang, p.lunarMonth, p.lunarMonthHi)}`}
          </AppText>
          <View style={styles.meta}>
            {p.sunrise && (
              <View style={styles.metaItem}>
                <Sunrise size={13} color={colors.accent} />
                <AppText variant="caption" color={colors.textMuted}>
                  {`${p.sunrise}–${p.sunset}`}
                </AppText>
              </View>
            )}
            {p.rahuKaal && (
              <View style={styles.metaItem}>
                <TriangleAlert size={13} color={colors.danger} />
                <AppText variant="caption" color={colors.textMuted}>
                  {`${pick(lang, 'Rahu Kaal', 'राहु काल')} ${p.rahuKaal.start}–${p.rahuKaal.end}`}
                </AppText>
              </View>
            )}
          </View>
        </View>
        <Chevron size={18} color={colors.textMuted} />
      </View>

      {expanded && (
        <View style={styles.checks}>
          {day.checks.map(c => (
            <CheckRow key={c.key} check={c} lang={lang} />
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  flex: { flex: 1 },
  dateTile: { width: 56, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: radius.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.xs },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  checks: {
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  check: { flexDirection: 'row', gap: spacing.sm },
  checkIcon: { marginTop: 2 },
});
