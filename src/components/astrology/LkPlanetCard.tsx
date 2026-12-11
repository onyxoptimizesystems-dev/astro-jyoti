import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Card } from '@/components/common';
import type { LkPlanet } from '@/services/api/modules/astrology';
import { grahaName } from '@/utils/kpPromises';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import {
  housesLabel,
  noteText,
  planetBadges,
  planetList,
  toneBadge,
  toneLabel,
  wakeLine,
} from '@/utils/lalKitab';
import { colors, moduleColors, spacing } from '@/utils/theme';

const C = moduleColors.astrology;

/** One planet in the Lal Kitab chart: its house, state badges and the reasons behind them. */
export function LkPlanetCard({ planet, lang }: { planet: LkPlanet; lang: KundaliLang }) {
  return (
    <Card>
      <View style={styles.head}>
        <AppText variant="bodyStrong" style={styles.title}>
          {grahaName(planet.code, lang)} · {housesLabel(planet.house, lang)}
        </AppText>
        <Badge label={toneLabel(planet.tone, lang)} tone={toneBadge(planet.tone)} />
      </View>
      <View style={styles.badges}>
        {planetBadges(planet, lang).map(b => (
          <Badge key={b} label={b} color={C.dark} background={C.light} />
        ))}
      </View>
      {planet.with.length > 0 && (
        <AppText variant="small" color={colors.textMuted}>
          {bi(lang, 'With', 'साथ')}: {planetList(planet.with, lang)}
        </AppText>
      )}
      {planet.reasons.map(r => (
        <AppText key={`${r.code}-${r.en}`} variant="small" style={styles.reason}>
          • {noteText(r, lang)}
        </AppText>
      ))}
      <AppText variant="caption" color={colors.textMuted} style={styles.foot}>
        {planet.sleeping
          ? wakeLine(planet, lang)
          : bi(lang, `Matures at ${planet.age}`, `${planet.age} साल में पूरा फल`)}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1 },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginVertical: spacing.sm,
  },
  reason: { marginTop: spacing.xxs },
  foot: { marginTop: spacing.sm },
});
