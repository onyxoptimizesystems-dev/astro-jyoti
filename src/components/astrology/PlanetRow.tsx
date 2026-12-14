import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, BadgeTone } from '@/components/common';
import type { PlanetPosition } from '@/services/api/modules/astrology';
import { capitalize } from '@/utils/format';
import { signName } from '@/utils/astrology';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';
import { grahaCode, vedicName } from '@/utils/vedicNames';

const DIGNITY_TONE: Record<PlanetPosition['dignity'], BadgeTone> = {
  exalted: 'success',
  own: 'success',
  friendly: 'info',
  neutral: 'neutral',
  enemy: 'warning',
  debilitated: 'danger',
};

/** One planet: house, sign, degree, nakshatra (pada, lord), navamsa and dignity. */
export function PlanetRow({
  planet,
  lang = 'en',
}: {
  planet: PlanetPosition;
  lang?: KundaliLang;
}) {
  const a = moduleColors.astrology;
  return (
    <View style={styles.row}>
      <View style={[styles.code, { backgroundColor: a.light }]}>
        <AppText variant="bodyStrong" color={a.dark}>
          {grahaCode(planet.code, lang)}
        </AppText>
      </View>
      <View style={styles.text}>
        <AppText variant="bodyStrong">
          {vedicName('graha', planet.name, lang)}
          {planet.retrograde ? bi(lang, ' (R)', ' (वक्री)') : ''}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {bi(lang, 'House', 'भाव')} {planet.house} ·{' '}
          {vedicName('sign', planet.sign, lang)} {planet.degree}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {vedicName('nakshatra', planet.nakshatra, lang)}{' '}
          {bi(lang, 'pada', 'पद')} {planet.nakshatraPada} ·{' '}
          {bi(lang, 'lord', 'स्वामी')}{' '}
          {vedicName('graha', planet.nakshatraLord, lang)} · D9{' '}
          {signName(planet.navamsaSign, lang)}
        </AppText>
      </View>
      <Badge
        label={capitalize(vedicName('dignity', planet.dignity, lang))}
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
