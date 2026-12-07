import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, SegmentedControl } from '@/components/common';
import type { Friendship, Relation } from '@/services/api/modules/astrology';
import { RELATIONS } from '@/utils/astrology';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';

type Kind = keyof Omit<Friendship, 'grahas'>;
const KINDS = [
  { value: 'compound', label: 'Five-fold' },
  { value: 'natural', label: 'Natural' },
  { value: 'temporary', label: 'Temporary' },
] as const;
const CAPTIONS: Record<Kind, string> = {
  compound: 'Natural and temporary friendship combined (Panchadha maitri).',
  natural: 'Fixed friendships between the grahas (Naisargika).',
  temporary:
    'From this chart: grahas 2, 3, 4, 10, 11 and 12 signs away are friends (Tatkalika).',
};

const CELL: Record<Relation, { bg: string; fg: string }> = {
  'great-friend': { bg: colors.success, fg: colors.surface },
  friend: { bg: colors.successLight, fg: colors.success },
  neutral: { bg: colors.surfaceMuted, fg: colors.textSecondary },
  enemy: { bg: colors.warningLight, fg: colors.warning },
  'great-enemy': { bg: colors.dangerLight, fg: colors.danger },
};

/** 7×7 grid: how the row graha regards the column graha. */
export function FriendshipGrid({ friendship }: { friendship: Friendship }) {
  const [kind, setKind] = useState<Kind>('compound');
  const C = moduleColors.astrology;
  const grid = friendship[kind];

  return (
    <View style={styles.gap}>
      <SegmentedControl
        segments={KINDS}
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
                {g}
              </AppText>
            </View>
          ))}
        </View>
        {friendship.grahas.map((g, r) => (
          <View key={g} style={styles.row}>
            <View style={styles.cell}>
              <AppText variant="caption" color={C.dark}>
                {g}
              </AppText>
            </View>
            {grid[r].map((rel, c) => (
              <View
                key={friendship.grahas[c]}
                style={[styles.cell, styles.box, rel && fills[rel]]}
                accessibilityLabel={
                  rel
                    ? `${g} to ${friendship.grahas[c]}: ${RELATIONS[rel].label}`
                    : undefined
                }
              >
                <AppText
                  variant="caption"
                  color={rel ? CELL[rel].fg : colors.textMuted}
                >
                  {rel ? RELATIONS[rel].short : '·'}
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
                {RELATIONS[rel].short} {RELATIONS[rel].label}
              </AppText>
            </View>
          ))}
      </View>
      <AppText variant="caption" color={colors.textMuted}>
        Row graha's view of the column graha. {CAPTIONS[kind]}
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
