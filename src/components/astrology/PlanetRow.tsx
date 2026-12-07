import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, BadgeTone } from '@/components/common';
import type { PlanetPosition } from '@/services/api/modules/astrology';
import { capitalize } from '@/utils/format';
import { signName } from '@/utils/astrology';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';

const DIGNITY_TONE: Record<PlanetPosition['dignity'], BadgeTone> = {
  exalted: 'success',
  own: 'success',
  friendly: 'info',
  neutral: 'neutral',
  enemy: 'warning',
  debilitated: 'danger',
};

/** One planet: house, sign, degree, nakshatra (pada, lord), navamsa and dignity. */
export function PlanetRow({ planet }: { planet: PlanetPosition }) {
  const a = moduleColors.astrology;
  return (
    <View style={styles.row}>
      <View style={[styles.code, { backgroundColor: a.light }]}>
        <AppText variant="bodyStrong" color={a.dark}>
          {planet.code}
        </AppText>
      </View>
      <View style={styles.text}>
        <AppText variant="bodyStrong">
          {planet.name}
          {planet.retrograde ? ' (R)' : ''}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          House {planet.house} · {planet.sign} {planet.degree}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {planet.nakshatra} pada {planet.nakshatraPada} · lord{' '}
          {planet.nakshatraLord} · D9 {signName(planet.navamsaSign)}
        </AppText>
      </View>
      <Badge
        label={capitalize(planet.dignity)}
        tone={DIGNITY_TONE[planet.dignity]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  code: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
});
