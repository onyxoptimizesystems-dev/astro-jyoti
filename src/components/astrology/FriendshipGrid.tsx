import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, SegmentedControl } from '@/components/common';
import type { Friendship, Relation } from '@/services/api/modules/astrology';
import { RELATIONS } from '@/utils/astrology';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';
import { grahaCode } from '@/utils/vedicNames';

type Kind = keyof Omit<Friendship, 'grahas'>;
const KINDS: { value: Kind; label: string; labelHi: string }[] = [
  { value: 'compound', label: 'Five-fold', labelHi: 'पंचधा' },
  { value: 'natural', label: 'Natural', labelHi: 'नैसर्गिक' },
  { value: 'temporary', label: 'Temporary', labelHi: 'तात्कालिक' },
];
const CAPTIONS: Record<Kind, { en: string; hi: string }> = {
  compound: {
    en: 'Natural and temporary friendship combined (Panchadha maitri).',
    hi: 'नैसर्गिक और तात्कालिक मैत्री मिलाकर (पंचधा मैत्री)।',
  },
  natural: {
    en: 'Fixed friendships between the grahas (Naisargika).',
    hi: 'ग्रहों की स्थायी मित्रता (नैसर्गिक)।',
  },
  temporary: {
    en: 'From this chart: grahas 2, 3, 4, 10, 11 and 12 signs away are friends (Tatkalika).',
    hi: 'इस कुंडली से: जो ग्रह 2, 3, 4, 10, 11 या 12वीं राशि में हैं, वे मित्र हैं (तात्कालिक)।',
  },
};

const CELL: Record<Relation, { bg: string; fg: string }> = {
  'great-friend': { bg: colors.success, fg: colors.surface },
  friend: { bg: colors.successLight, fg: colors.success },
  neutral: { bg: colors.surfaceMuted, fg: colors.textSecondary },
  enemy: { bg: colors.warningLight, fg: colors.warning },
  'great-enemy': { bg: colors.dangerLight, fg: colors.danger },
};

/** 7×7 grid: how the row graha regards the column graha. */
export function FriendshipGrid({
  friendship,
  lang = 'en',
}: {
  friendship: Friendship;
  lang?: KundaliLang;
}) {
  const [kind, setKind] = useState<Kind>('compound');
  const C = moduleColors.astrology;
  const grid = friendship[kind];
  const code = (g: string) => grahaCode(g, lang);
  const segments = KINDS.map(k => ({
    value: k.value,
    label: bi(lang, k.label, k.labelHi),
  }));

  return (
    <View style={styles.gap}>
      <SegmentedControl
        segments={segments}
        value={kind}
        onChange={setKind}
        color={C.main}
      />
      <View>
        <View style={styles.row}>
          <View style={styles.cell} />
          {friendship.grahas.map(g => (
            <View key={g} style={styles.cell}>
              <AppText variant="caption" color={C.dark}>
                {code(g)}
              </AppText>
            </View>
          ))}
        </View>
        {friendship.grahas.map((g, r) => (
          <View key={g} style={styles.row}>
            <View style={styles.cell}>
              <AppText variant="caption" color={C.dark}>
                {code(g)}
              </AppText>
            </View>
            {grid[r].map((rel, c) => (
              <View
                key={friendship.grahas[c]}
                style={[styles.cell, styles.box, rel && fills[rel]]}
                accessibilityLabel={
                  rel
                    ? bi(
                        lang,
                        `${g} to ${friendship.grahas[c]}: ${RELATIONS[rel].label}`,
                        `${code(g)} – ${code(friendship.grahas[c])}: ${
                          RELATIONS[rel].labelHi
                        }`,
                      )
                    : undefined
                }
              >
                <AppText
                  variant="caption"
                  color={rel ? CELL[rel].fg : colors.textMuted}
                >
                  {rel
                    ? bi(lang, RELATIONS[rel].short, RELATIONS[rel].shortHi)
                    : '·'}
                </AppText>
              </View>
            ))}
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        {(Object.keys(RELATIONS) as Relation[])
          .filter(rel => grid.some(row => row.includes(rel)))
          .map(rel => (
            <View key={rel} style={styles.legendItem}>
              <View style={[styles.swatch, fills[rel]]} />
              <AppText variant="caption" color={colors.textMuted}>
                {bi(lang, RELATIONS[rel].short, RELATIONS[rel].shortHi)}{' '}
                {bi(lang, RELATIONS[rel].label, RELATIONS[rel].labelHi)}
              </AppText>
            </View>
          ))}
      </View>
      <AppText variant="caption" color={colors.textMuted}>
        {bi(
          lang,
          "Row graha's view of the column graha.",
          'पंक्ति का ग्रह स्तम्भ के ग्रह को कैसे देखता है।',
        )}{' '}
        {bi(lang, CAPTIONS[kind].en, CAPTIONS[kind].hi)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.xs },
  cell: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  box: { borderRadius: radius.sm },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  swatch: { width: 12, height: 12, borderRadius: radius.sm },
});

const fills = StyleSheet.create(
  Object.fromEntries(
    Object.entries(CELL).map(([rel, c]) => [rel, { backgroundColor: c.bg }]),
  ) as Record<Relation, { backgroundColor: string }>,
);
