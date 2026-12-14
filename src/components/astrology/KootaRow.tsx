import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, ProgressBar } from '@/components/common';
import type { Koota } from '@/services/api/modules/astrology';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { formatGuna, kootaTone } from '@/utils/milan';
import { colors, spacing } from '@/utils/theme';

const TONE_COLOUR = {
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
};

/** One of the eight kootas: score bar, what it measures, both sides and the reason. */
export function KootaRow({
  koota,
  lang = 'en',
}: {
  koota: Koota;
  lang?: KundaliLang;
}) {
  const colour = TONE_COLOUR[kootaTone(koota)];
  return (
    <View style={styles.row}>
      <View style={styles.head}>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{bi(lang, koota.name, koota.nameHi)}</AppText>
          <AppText variant="caption" color={colors.textMuted}>
            {bi(lang, koota.meaning, koota.meaningHi)}
          </AppText>
        </View>
        <AppText variant="h3" color={colour}>
          {formatGuna(koota.points)}
          <AppText variant="small" color={colors.textMuted}>
            {` / ${koota.max}`}
          </AppText>
        </AppText>
      </View>
      <ProgressBar value={koota.points / koota.max} color={colour} height={6} />
      <AppText variant="small" color={colors.textSecondary}>
        {bi(
          lang,
          `Boy: ${koota.boy}  ·  Girl: ${koota.girl}`,
          `वर: ${koota.boyHi}  ·  कन्या: ${koota.girlHi}`,
        )}
      </AppText>
      <AppText variant="small" color={colors.textMuted}>
        {bi(lang, koota.note, koota.noteHi)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.xs, paddingVertical: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
