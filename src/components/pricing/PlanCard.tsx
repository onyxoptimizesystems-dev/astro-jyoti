import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Check, Crown } from 'lucide-react-native';
import { AppText, Badge, PressableScale } from '@/components/common';
import type { SubscriptionPlan } from '@/services/api/modules/pricing';
import { formatINR } from '@/utils/format';
import { colors, radius, spacing } from '@/utils/theme';

interface PlanCardProps {
  plan: SubscriptionPlan;
  selected: boolean;
  onPress: () => void;
}

/** Selectable Plus plan with price and features. */
export function PlanCard({ plan, selected, onPress }: PlanCardProps) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={[styles.card, selected && styles.selected]}
    >
      <View style={styles.head}>
        <Crown size={20} color={colors.gold} />
        <AppText variant="h3" color={colors.textOnDark} style={styles.flex}>
          {plan.name}
        </AppText>
        {plan.badge && <Badge label={plan.badge} color={colors.primary} background={colors.gold} />}
      </View>
      <View style={styles.price}>
        <AppText variant="display" color={colors.textOnDark}>
          {formatINR(plan.priceInr)}
        </AppText>
        <AppText variant="body" color={colors.textOnDarkMuted}>
          /{plan.period}
        </AppText>
      </View>
      {plan.features.map(f => (
        <View key={f} style={styles.feature}>
          <Check size={16} color={colors.gold} />
          <AppText variant="small" color={colors.textOnDark} style={styles.flex}>
            {f}
          </AppText>
        </View>
      ))}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  selected: { borderColor: colors.gold, backgroundColor: 'rgba(212,165,55,0.12)' },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  price: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs, marginVertical: spacing.xs },
  feature: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
});
