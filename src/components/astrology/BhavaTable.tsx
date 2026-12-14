import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Divider } from '@/components/common';
import type { Bhava } from '@/services/api/modules/astrology';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, spacing } from '@/utils/theme';
import { vedicName } from '@/utils/vedicNames';

/** "Simh 08°32′"; Hindi names are short enough to show whole. */
const short = (p: Bhava['start'], lang: KundaliLang) =>
  `${bi(
    lang,
    p.sign.slice(0, 4),
    vedicName('sign', p.sign, lang),
  )} ${p.degree.slice(0, 6)}`;

const HEADERS = {
  en: ['House', 'Start', 'Madhya', 'End'],
  hi: ['भाव', 'आरम्भ', 'मध्य', 'अन्त'],
};

/** Bhava Chalit table: each house's start sandhi, middle (madhya) and end sandhi. */
export function BhavaTable({
  bhavas,
  lang = 'en',
}: {
  bhavas: Bhava[];
  lang?: KundaliLang;
}) {
  return (
    <View>
      <View style={styles.row}>
        {HEADERS[lang].map((h, i) => (
          <AppText
            key={h}
            variant="label"
            color={colors.textMuted}
            style={i === 0 ? styles.house : styles.cell}
          >
            {h.toUpperCase()}
          </AppText>
        ))}
      </View>
      {bhavas.map(b => (
        <View key={b.house}>
          <Divider />
          <View style={styles.row}>
            <AppText variant="bodyStrong" style={styles.house}>
              {b.house}
            </AppText>
            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={styles.cell}
            >
              {short(b.start, lang)}
            </AppText>
            <AppText variant="caption" style={styles.cell}>
              {short(b.middle, lang)}
            </AppText>
            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={styles.cell}
            >
              {short(b.end, lang)}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  house: { width: 44 },
  cell: { flex: 1 },
});
