import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Card, Divider } from '@/components/common';
import type { GrahaCode, Kundali } from '@/services/api/modules/astrology';
import {
  DASHA_TONES,
  lordMeaning,
  lordName,
  relationFor,
  runningDasha,
  untilLabel,
} from '@/utils/dashaNow';
import { formatDate } from '@/utils/format';
import { bi, KundaliLang, sourceLine } from '@/utils/kundaliYogas';
import { colors, moduleColors, spacing } from '@/utils/theme';

type K = Pick<Kundali, 'dashas' | 'yogini' | 'planets' | 'dashaMeanings'>;

interface Level {
  label: string;
  lord: GrahaCode;
  end: string;
  parent?: GrahaCode;
}

/** "Running now": maha › antar › pratyantar and the Yogini period, each with its reading. */
export function DashaNowCard({ kundali: k, lang }: { kundali: K; lang: KundaliLang }) {
  const a = moduleColors.astrology;
  const m = k.dashaMeanings;
  const { maha, antar, pratyantar, yogini, yoginiAntar } = runningDasha(k);
  if (!maha) return null;
  const name = (l: GrahaCode) => lordName(m, l, lang);

  const levels: Level[] = [
    { label: bi(lang, 'Mahadasha', 'महादशा'), lord: maha.lord, end: maha.end },
    ...(antar
      ? [{ label: bi(lang, 'Antardasha', 'अन्तर्दशा'), lord: antar.lord, end: antar.end, parent: maha.lord }]
      : []),
    ...(antar && pratyantar
      ? [{ label: bi(lang, 'Pratyantar', 'प्रत्यन्तर'), lord: pratyantar.lord, end: pratyantar.end, parent: antar.lord }]
      : []),
  ];

  return (
    <Card>
      <AppText variant="caption" color={colors.textMuted}>
        {bi(lang, 'Running now', 'अभी चल रही दशा')}
      </AppText>
      <AppText variant="h3" color={a.dark}>
        {levels.map(l => name(l.lord)).join(' › ')}
      </AppText>
      {levels.map(l => {
        const lm = lordMeaning(m, l.lord);
        const rel = l.parent && relationFor(m, k.planets, l.parent, l.lord);
        const tone = lm && DASHA_TONES[lm.tone];
        return (
          <View key={l.label} style={styles.level}>
            <Divider />
            <View style={styles.row}>
              <AppText variant="bodyStrong" style={styles.flex}>
                {l.label}: {name(l.lord)}
              </AppText>
              {tone && <Badge label={bi(lang, tone.en, tone.hi)} tone={tone.tone} />}
            </View>
            <AppText variant="caption" color={colors.textMuted}>
              {untilLabel(formatDate(l.end, lang), lang)}
            </AppText>
            {lm && (
              <AppText variant="small" color={colors.textSecondary}>
                {bi(lang, lm.text, lm.textHi)}
              </AppText>
            )}
            {rel && (
              <AppText variant="small" color={colors.textSecondary}>
                {bi(
                  lang,
                  `${name(l.lord)} is ${ordinal(rel.house)} from ${name(l.parent!)}. `,
                  `${name(l.lord)}, ${name(l.parent!)} से भाव ${rel.house} में। `,
                )}
                {bi(lang, rel.text, rel.textHi)}
              </AppText>
            )}
          </View>
        );
      })}
      {yogini && (
        <View style={styles.level}>
          <Divider />
          <View style={styles.row}>
            <AppText variant="bodyStrong" style={styles.flex}>
              {bi(lang, 'Yogini', 'योगिनी')}:{' '}
              {bi(lang, yogini.yogini, yogini.yoginiHi)} ({name(yogini.lord)})
              {yoginiAntar
                ? ` › ${bi(lang, yoginiAntar.yogini, yoginiAntar.yoginiHi)}`
                : ''}
            </AppText>
          </View>
          <AppText variant="caption" color={colors.textMuted}>
            {untilLabel(formatDate((yoginiAntar ?? yogini).end, lang), lang)}
          </AppText>
        </View>
      )}
      <AppText variant="caption" color={colors.textMuted} style={styles.source}>
        {sourceLine(m.source, lang)}
      </AppText>
    </Card>
  );
}

const ordinal = (n: number) =>
  `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

const styles = StyleSheet.create({
  level: { gap: spacing.xs, marginTop: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  source: { marginTop: spacing.sm },
});
