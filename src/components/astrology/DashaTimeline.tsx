import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ChevronDown, ChevronRight } from 'lucide-react-native';
import { AppText, Badge, PressableScale } from '@/components/common';
import type { DashaPeriod } from '@/services/api/modules/astrology';
import { untilLabel } from '@/utils/dashaNow';
import { formatDate } from '@/utils/format';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';
import { vedicName } from '@/utils/vedicNames';

const keyOf = (d: { planet: string; start: string }) => `${d.planet}${d.start}`;

/**
 * Vimshottari mahadashas as a vertical timeline; tap one to see its antardashas (the current one
 * starts open). Pratyantars come only for the running mahadasha: the running antardasha starts
 * open and the others in that mahadasha open on tap.
 */
export function DashaTimeline({
  dashas,
  lang = 'en',
}: {
  dashas: DashaPeriod[];
  lang?: KundaliLang;
}) {
  const name = (planet: string) => vedicName('graha', planet, lang);
  const date = (iso: string) => formatDate(iso, lang);
  const a = moduleColors.astrology;
  const current = dashas.find(d => d.current);
  const [open, setOpen] = useState<string | null>(
    current ? keyOf(current) : null,
  );
  const runningAntar = current?.antardashas.find(ad => ad.current);
  const [openAntar, setOpenAntar] = useState<string | null>(
    runningAntar ? keyOf(runningAntar) : null,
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
                accessibilityLabel={bi(
                  lang,
                  `${d.planet} mahadasha, ${date(d.start)} to ${date(d.end)}`,
                  `${name(d.planet)} महादशा, ${date(d.start)} से ${date(
                    d.end,
                  )} तक`,
                )}
              >
                <View style={styles.row}>
                  <AppText variant="bodyStrong" style={styles.flex}>
                    {name(d.planet)} {bi(lang, 'Mahadasha', 'महादशा')}
                  </AppText>
                  {d.current && (
                    <Badge
                      label={bi(lang, 'Now', 'अभी')}
                      color={colors.textOnDark}
                      background={a.main}
                    />
                  )}
                  <Chevron size={18} color={colors.textMuted} />
                </View>
                <AppText variant="caption" color={colors.textMuted}>
                  {date(d.start)} – {date(d.end)}
                  {i === 0
                    ? bi(lang, ' · balance at birth', ' · जन्म के समय शेष')
                    : ''}
                </AppText>
              </PressableScale>
              {expanded && (
                <View style={styles.sub}>
                  {d.antardashas.map(ad => {
                    const adKey = keyOf(ad);
                    const pts = ad.pratyantars ?? [];
                    const adOpen = pts.length > 0 && openAntar === adKey;
                    const row = (
                      <View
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
                          {name(d.planet)} / {name(ad.planet)}
                          {pts.length > 0 ? (adOpen ? '  ▾' : '  ▸') : ''}
                        </AppText>
                        <AppText variant="caption" color={colors.textMuted}>
                          {untilLabel(date(ad.end), lang)}
                        </AppText>
                      </View>
                    );
                    return (
                      <View key={adKey}>
                        {pts.length > 0 ? (
                          <PressableScale
                            onPress={() =>
                              setOpenAntar(adOpen ? null : adKey)
                            }
                            accessibilityRole="button"
                            accessibilityState={{ expanded: adOpen }}
                            accessibilityLabel={bi(
                              lang,
                              `${d.planet} ${ad.planet} antardasha until ${date(
                                ad.end,
                              )}, show pratyantars`,
                              `${name(d.planet)} ${name(
                                ad.planet,
                              )} अन्तर्दशा ${date(
                                ad.end,
                              )} तक, प्रत्यन्तर दिखाएँ`,
                            )}
                          >
                            {row}
                          </PressableScale>
                        ) : (
                          row
                        )}
                        {adOpen &&
                          pts.map(pd => (
                            <View
                              key={keyOf(pd)}
                              style={[
                                styles.subRow,
                                styles.pratyantar,
                                pd.current && { backgroundColor: a.light },
                              ]}
                            >
                              <AppText
                                variant="caption"
                                weight={pd.current ? '700' : '400'}
                                color={pd.current ? a.dark : colors.textMuted}
                              >
                                {name(ad.planet)} / {name(pd.planet)}
                              </AppText>
                              <AppText variant="caption" color={colors.textMuted}>
                                {untilLabel(date(pd.end), lang)}
                              </AppText>
                            </View>
                          ))}
                      </View>
                    );
                  })}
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
  pratyantar: { marginLeft: spacing.lg },
});
