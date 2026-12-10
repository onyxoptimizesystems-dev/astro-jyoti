import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Card } from '@/components/common';
import type { HouseNote, HouseReading } from '@/services/api/modules/astrology';
import { houseSubtitle, houseTitle } from '@/utils/houseReadings';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, moduleColors, spacing } from '@/utils/theme';

function Notes({ notes, lang }: { notes: HouseNote[]; lang: KundaliLang }) {
  return (
    <>
      {notes.map(n => (
        <AppText key={n.text} variant="caption" color={colors.textMuted}>
          • {bi(lang, n.text, n.textHi)}
        </AppText>
      ))}
    </>
  );
}

/** One house: its sign and lord, where the lord sits, and the grahas in it. */
export function HouseReadingCard({
  house: h,
  lang,
}: {
  house: HouseReading;
  lang: KundaliLang;
}) {
  const a = moduleColors.astrology;
  return (
    <Card>
      <AppText variant="bodyStrong" color={a.dark}>
        {houseTitle(h, lang)}
      </AppText>
      <AppText variant="caption" color={colors.textMuted}>
        {bi(lang, h.theme, h.themeHi)} · {houseSubtitle(h, lang)}
      </AppText>
      <View style={styles.block}>
        <AppText variant="small" color={colors.textSecondary}>
          {bi(lang, h.lordText, h.lordTextHi)}
        </AppText>
        <Notes notes={h.lordNotes} lang={lang} />
      </View>
      {h.occupants.map(o => (
        <View key={o.graha} style={styles.block}>
          <AppText variant="small" color={colors.textSecondary}>
            <AppText variant="small" weight="700" color={colors.text}>
              {bi(lang, o.name, o.nameHi)}:{' '}
            </AppText>
            {bi(lang, o.text, o.textHi)}
          </AppText>
          <Notes notes={o.notes} lang={lang} />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  block: { marginTop: spacing.sm, gap: 2 },
});
