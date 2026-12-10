import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Card } from '@/components/common';
import type {
  RemedyItem,
  RemedyText,
} from '@/services/api/modules/astrology';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { mantraCount, REMEDY_KINDS, remedyKinds } from '@/utils/remedies';
import { colors, moduleColors, radius, spacing } from '@/utils/theme';

function Line({
  label,
  t,
  lang,
}: {
  label: string;
  t: RemedyText;
  lang: KundaliLang;
}) {
  return (
    <AppText variant="small" color={colors.textSecondary}>
      <AppText variant="small" weight="700" color={colors.text}>
        {label}:{' '}
      </AppText>
      {bi(lang, t.text, t.textHi)}
    </AppText>
  );
}

/** One graha's remedies: why, mantra, daan, fast, practices and the optional gemstone. */
export function RemedyCard({
  item: r,
  lang,
}: {
  item: RemedyItem;
  lang: KundaliLang;
}) {
  const a = moduleColors.astrology;
  return (
    <Card>
      <View style={styles.head}>
        <AppText variant="bodyStrong" color={a.dark}>
          {bi(lang, r.name, r.nameHi)}
        </AppText>
        <View style={styles.badges}>
          {remedyKinds(r).map(k => (
            <Badge
              key={k}
              label={bi(lang, REMEDY_KINDS[k].en, REMEDY_KINDS[k].hi)}
              tone={REMEDY_KINDS[k].tone}
            />
          ))}
        </View>
      </View>
      {r.reasons.map(x => (
        <AppText key={x.code} variant="caption" color={colors.textMuted}>
          {bi(lang, x.text, x.textHi)}
        </AppText>
      ))}
      <View style={[styles.mantra, { backgroundColor: a.light }]}>
        <AppText variant="body" weight="700" color={a.dark}>
          {r.mantra.deva}
        </AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          {r.mantra.latin} · {mantraCount(r, lang)}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {bi(lang, r.mantra.text, r.mantra.textHi)}
        </AppText>
      </View>
      <View style={styles.block}>
        <Line label={bi(lang, 'Daan', 'दान')} t={r.daan} lang={lang} />
        <Line label={bi(lang, 'Fast', 'व्रत')} t={r.fast} lang={lang} />
        {[...r.practices, ...r.extras].map(p => (
          <AppText key={p.text} variant="small" color={colors.textSecondary}>
            • {bi(lang, p.text, p.textHi)}
          </AppText>
        ))}
      </View>
      <View style={styles.block}>
        {r.gemstone ? (
          <>
            <Line
              label={bi(lang, 'Gemstone (optional)', 'रत्न (वैकल्पिक)')}
              t={{
                text: `${r.gemstone.name}. ${r.gemstone.text}`,
                textHi: `${r.gemstone.nameHi}। ${r.gemstone.textHi}`,
              }}
              lang={lang}
            />
            <AppText variant="caption" color={colors.warning}>
              {bi(lang, r.gemstone.caution, r.gemstone.cautionHi)}
            </AppText>
          </>
        ) : (
          r.gemstoneNote && (
            <AppText variant="caption" color={colors.textMuted}>
              {bi(lang, r.gemstoneNote.text, r.gemstoneNote.textHi)}
            </AppText>
          )
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  badges: { flexDirection: 'row', gap: spacing.xs },
  mantra: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    gap: 2,
  },
  block: { marginTop: spacing.sm, gap: 2 },
});
