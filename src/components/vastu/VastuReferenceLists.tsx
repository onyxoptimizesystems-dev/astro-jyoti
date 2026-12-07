import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Card, Divider, FadeInView } from '@/components/common';
import type { DirectionInfo, EntrancePada, PlanTypeInfo, ZoneInfo } from '@/services/api/modules/vastu/types';
import { capitalize, humanize } from '@/utils/format';
import { moduleColors, colors, radius, spacing } from '@/utils/theme';
import { PADA_SIDES, padasOn, zoneName, zoneRange } from '@/utils/vastuReference';

const C = moduleColors.vastu;

/** The 8 directions and the Brahmasthan, each with its deity, planet and element. */
export function DirectionList({ directions }: { directions: DirectionInfo[] }) {
  return (
    <View style={styles.list}>
      {directions.map((d, i) => (
        <FadeInView key={d.code} index={i}>
          <Card>
            <View style={styles.row}>
              <View style={[styles.code, { backgroundColor: C.light }]}>
                <AppText variant="bodyStrong" color={C.main}>
                  {d.code}
                </AppText>
              </View>
              <View style={styles.flex}>
                <AppText variant="bodyStrong">
                  {d.nameEn} · {d.nameHi}
                </AppText>
                <AppText variant="small" color={colors.textMuted}>
                  {d.sanskrit}
                  {d.bearingDeg !== null ? ` · ${d.bearingDeg}°` : ' · centre'}
                </AppText>
              </View>
            </View>
            <View style={styles.badges}>
              <Badge label={`Deity: ${d.deity}`} tone="accent" />
              {d.planet && <Badge label={`Planet: ${d.planet}`} tone="info" />}
              {d.element && <Badge label={`Element: ${capitalize(d.element)}`} tone="neutral" />}
            </View>
          </Card>
        </FadeInView>
      ))}
    </View>
  );
}

/** The 16 zones of 22.5° each, with the main direction they belong to. */
export function ZoneList({ zones }: { zones: ZoneInfo[] }) {
  return (
    <Card>
      {zones.map((z, i) => (
        <View key={z.code}>
          {i > 0 && <Divider />}
          <View style={[styles.row, styles.zone]}>
            <AppText variant="bodyStrong" style={styles.zoneCode} color={C.main}>
              {z.code}
            </AppText>
            <View style={styles.flex}>
              <AppText variant="body">{zoneName(z.code)}</AppText>
              <AppText variant="small" color={colors.textMuted}>
                {zoneRange(z)}
              </AppText>
            </View>
            {z.parent !== z.code && <Badge label={`in ${z.parent}`} tone="neutral" />}
          </View>
        </View>
      ))}
    </Card>
  );
}

/** The 32 entrance padas: 8 on each wall, numbered from the wall's starting corner. */
export function PadaList({ padas }: { padas: EntrancePada[] }) {
  return (
    <View style={styles.list}>
      {PADA_SIDES.map(({ side, label }, i) => (
        <FadeInView key={side} index={i}>
          <Card>
            <AppText variant="bodyStrong">{label}</AppText>
            <View style={styles.padas}>
              {padasOn(padas, side).map(p => (
                <View key={p.code} style={[styles.pada, { backgroundColor: colors.surfaceMuted }]}>
                  <AppText variant="caption" color={C.main}>
                    {p.code}
                  </AppText>
                  <AppText variant="small">{p.deity}</AppText>
                </View>
              ))}
            </View>
          </Card>
        </FadeInView>
      ))}
    </View>
  );
}

/** Property types the analysis supports, with how each is handled. */
export function PlanTypeList({ planTypes }: { planTypes: PlanTypeInfo[] }) {
  return (
    <Card>
      {planTypes.map((t, i) => (
        <View key={t.code}>
          {i > 0 && <Divider />}
          <View style={styles.zone}>
            <AppText variant="bodyStrong">{humanize(t.code)}</AppText>
            <AppText variant="small" color={colors.textMuted}>
              {t.description}
            </AppText>
          </View>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1, gap: spacing.xxs },
  code: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.md },
  zone: { paddingVertical: spacing.sm, gap: spacing.xxs },
  zoneCode: { width: 44 },
  padas: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  pada: { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm, borderRadius: radius.sm, gap: spacing.xxs },
});
