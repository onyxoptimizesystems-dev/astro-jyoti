import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Crown } from 'lucide-react-native';
import {
  AppText,
  Button,
  Card,
  Divider,
  FadeInView,
  FocusAwareStatusBar,
  GradientBackground,
  Header,
  QueryView,
  Screen,
  Skeleton,
} from '@/components/common';
import { PlanCard } from '@/components/pricing';
import { Mandala } from '@/images';
import { SubscriptionPlan, useGetPricingQuery } from '@/services/api/modules/pricing';
import { formatINR } from '@/utils/format';
import { getModule } from '@/utils/modules';
import { colors, moduleColors, palette, radius, spacing } from '@/utils/theme';

/** Plus paywall + per-report prices (shown as a modal sheet). */
export function PricingScreen() {
  const query = useGetPricingQuery();
  const [selected, setSelected] = useState<SubscriptionPlan['id']>('plus_yearly');

  const subscribe = () =>
    Alert.alert('Payments coming soon', 'Razorpay and in-app purchases are being connected. You have not been charged.');

  return (
    <View style={styles.root}>
      <GradientBackground from={palette.indigo900} to="#3A2380" vertical />
      <View style={styles.art} pointerEvents="none">
        <Mandala size={320} color={colors.gold} opacity={0.14} />
      </View>
      <Screen
        background="transparent"
        header={
          <>
            <FocusAwareStatusBar barStyle="light-content" />
            <Header dark title="VastuJyoti Plus" />
          </>
        }
        footer={
          <Button title="Continue" variant="accent" onPress={subscribe} disabled={!query.data} />
        }
      >
        <FadeInView style={styles.hero}>
          <Crown size={36} color={colors.gold} />
          <AppText variant="h1" color={colors.textOnDark} align="center">
            All five shastras, one plan
          </AppText>
          <AppText variant="body" color={colors.textOnDarkMuted} align="center">
            Cancel anytime. Prices include GST.
          </AppText>
        </FadeInView>

        <QueryView
          query={query}
          skeleton={
            <View style={styles.list}>
              <Skeleton height={220} radius={radius.xl} />
              <Skeleton height={160} radius={radius.xl} />
            </View>
          }
        >
          {catalog => (
            <>
              <View style={styles.list}>
                {catalog.plans.map((p, i) => (
                  <FadeInView key={p.id} index={i}>
                    <PlanCard plan={p} selected={p.id === selected} onPress={() => setSelected(p.id)} />
                  </FadeInView>
                ))}
              </View>

              <FadeInView index={3}>
                <Card>
                  <AppText variant="h3">Or pay per report</AppText>
                  {catalog.reportPrices.map((r, i) => (
                    <View key={r.label}>
                      {i > 0 && <Divider />}
                      <View style={styles.priceRow}>
                        <View style={[styles.dot, { backgroundColor: moduleColors[r.module].main }]} />
                        <View style={styles.flex}>
                          <AppText variant="bodyStrong">{r.label}</AppText>
                          <AppText variant="caption" color={colors.textMuted}>
                            {getModule(r.module).title}
                          </AppText>
                        </View>
                        <AppText variant="bodyStrong">{formatINR(r.priceInr)}</AppText>
                      </View>
                    </View>
                  ))}
                </Card>
              </FadeInView>

              <FadeInView index={4}>
                <Card tint={colors.goldLight} elevated={false}>
                  <AppText variant="h3">Always free</AppText>
                  {catalog.freeTier.map(f => (
                    <AppText key={f.module} variant="small" color={colors.textSecondary} style={styles.free}>
                      • {getModule(f.module).title}: {f.text}
                    </AppText>
                  ))}
                </Card>
              </FadeInView>
            </>
          )}
        </QueryView>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primary },
  art: { position: 'absolute', top: -60, alignSelf: 'center' },
  hero: { alignItems: 'center', gap: spacing.sm },
  list: { gap: spacing.md },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  dot: { width: 10, height: 10, borderRadius: 5 },
  flex: { flex: 1 },
  free: { marginTop: spacing.xs },
});
