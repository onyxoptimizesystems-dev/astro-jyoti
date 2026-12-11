import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Button, Card } from '@/components/common';
import type { LkRemedyPick } from '@/services/api/modules/astrology';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { lkSteps, lkText } from '@/utils/lalKitab';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;

interface LkRemedyCardProps {
  pick: LkRemedyPick;
  lang: KundaliLang;
  /** 1-based place in the order, shown for the active remedies. */
  order?: number;
  /** Start-tracking button; omitted for remedies that are not tracked. */
  action?: { label: string; onPress: () => void; disabled?: boolean };
}

/** One Lal Kitab remedy: what to do, why, for how long, and its source. */
export function LkRemedyCard({ pick, lang, order, action }: LkRemedyCardProps) {
  const days =
    pick.days > 1
      ? bi(lang, `${pick.days} days`, `${pick.days} दिन`)
      : bi(lang, 'When needed', 'ज़रूरत पर');
  return (
    <Card>
      <View style={styles.head}>
        <AppText variant="bodyStrong" style={styles.title}>
          {order ? `${order}. ` : ''}
          {lkText(pick.title, lang)}
        </AppText>
        <Badge label={days} tone="neutral" />
      </View>
      <AppText variant="small" color={C.dark} style={styles.gap}>
        {lkText(pick.reason, lang)}
      </AppText>
      <View style={styles.gap}>
        {lkSteps(pick.steps, lang).map(s => (
          <AppText key={s} variant="body" style={styles.step}>
            • {s}
          </AppText>
        ))}
      </View>
      <AppText variant="caption" color={colors.textMuted} style={styles.gap}>
        {pick.source}
      </AppText>
      {action && (
        <Button
          title={action.label}
          onPress={action.onPress}
          disabled={action.disabled}
          variant="outline"
          size="sm"
          style={styles.gap}
        />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1 },
  gap: { marginTop: spacing.sm },
  step: { marginTop: spacing.xxs },
});
