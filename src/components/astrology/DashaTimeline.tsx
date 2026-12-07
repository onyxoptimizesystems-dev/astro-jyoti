import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ChevronDown, ChevronRight } from 'lucide-react-native';
import { AppText, Badge, PressableScale } from '@/components/common';
import type { DashaPeriod } from '@/services/api/modules/astrology';
import { formatDate } from '@/utils/format';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';

const keyOf = (d: DashaPeriod) => `${d.planet}${d.start}`;

/** Vimshottari mahadashas as a vertical timeline; tap one to see its antardashas (the current one starts open). */
export function DashaTimeline({ dashas }: { dashas: DashaPeriod[] }) {
  const a = moduleColors.astrology;
  const current = dashas.find(d => d.current);
  const [open, setOpen] = useState<string | null>(
    current ? keyOf(current) : null,
  );

  return (
    <View>
      {dashas.map((d, i) => {
        const key = keyOf(d);
        const expanded = open === key;
        const Chevron = expanded ? ChevronDown : ChevronRight;
        return (
          <View key={key} style={styles.item}>
            <View style={styles.rail}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: d.current ? a.main : colors.border },
                ]}
              />
              {i < dashas.length - 1 && <View style={styles.line} />}
            </View>
            <View style={styles.body}>
              <PressableScale
                onPress={() => setOpen(expanded ? null : key)}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                accessibilityLabel={`${d.planet} mahadasha, ${formatDate(
                  d.start,
                )} to ${formatDate(d.end)}`}
              >
                <View style={styles.row}>
                  <AppText variant="bodyStrong" style={styles.flex}>
                    {d.planet} Mahadasha
                  </AppText>
                  {d.current && (
                    <Badge
                      label="Now"
                      color={colors.textOnDark}
                      background={a.main}
                    />
                  )}
                  <Chevron size={18} color={colors.textMuted} />
                </View>
                <AppText variant="caption" color={colors.textMuted}>
                  {formatDate(d.start)} – {formatDate(d.end)}
                  {i === 0 ? ' · balance at birth' : ''}
                </AppText>
              </PressableScale>
              {expanded && (
                <View style={styles.sub}>
                  {d.antardashas.map(ad => (
                    <View
                      key={ad.planet + ad.start}
                      style={[
                        styles.subRow,
                        ad.current && { backgroundColor: a.light },
                      ]}
                    >
                      <AppText
                        variant="small"
                        weight={ad.current ? '700' : '400'}
                        color={ad.current ? a.dark : colors.textSecondary}
                      >
                        {d.planet} / {ad.planet}
                      </AppText>
                      <AppText variant="caption" color={colors.textMuted}>
                        until {formatDate(ad.end)}
                      </AppText>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', gap: spacing.md },
  rail: { width: 14, alignItems: 'center' },
  dot: { width: 14, height: 14, borderRadius: 7, marginTop: 3 },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: colors.border,
    marginVertical: 2,
  },
  body: { flex: 1, gap: 2, paddingBottom: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  sub: { marginTop: spacing.sm, gap: spacing.xs },
  subRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
});
