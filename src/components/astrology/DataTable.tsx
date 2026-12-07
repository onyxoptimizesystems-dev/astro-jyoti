import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Divider } from '@/components/common';
import { colors, moduleColors, spacing } from '@/utils/theme';

interface DataTableProps {
  headers: string[];
  rows: string[][];
  /** Relative width of each column; defaults to equal. */
  flex?: number[];
}

/** A plain text table: header labels, then rows; the first column is emphasised. */
export function DataTable({ headers, rows, flex }: DataTableProps) {
  const C = moduleColors.astrology;
  const width = (i: number) => ({ flex: flex?.[i] ?? 1 });
  return (
    <View>
      <View style={styles.row}>
        {headers.map((h, i) => (
          <AppText
            key={h}
            variant="label"
            color={colors.textMuted}
            style={width(i)}
          >
            {h.toUpperCase()}
          </AppText>
        ))}
      </View>
      {rows.map(r => (
        <View key={r[0]}>
          <Divider />
          <View style={styles.row}>
            {r.map((cell, i) => (
              <AppText
                key={i}
                variant={i === 0 ? 'bodyStrong' : 'caption'}
                color={i === 0 ? C.dark : colors.text}
                style={width(i)}
              >
                {cell}
              </AppText>
            ))}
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
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
});
