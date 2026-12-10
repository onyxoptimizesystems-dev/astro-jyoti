import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Card,
  Divider,
  FadeInView,
  InfoNote,
  SectionHeader,
  SegmentedControl,
} from '@/components/common';
import type { Kundali } from '@/services/api/modules/astrology';
import {
  bi,
  KUNDALI_LANGS,
  KundaliLang,
  sortDoshas,
  sortYogas,
  yogaSummary,
} from '@/utils/kundaliYogas';
import { remedySourceLines, remedySummary } from '@/utils/remedies';
import { colors, spacing } from '@/utils/theme';
import { DoshaRow } from './DoshaRow';
import { RemedyCard } from './RemedyCard';
import { YogaCard } from './YogaCard';

interface KundaliYogasPanelProps {
  kundali: Pick<Kundali, 'yogas' | 'doshas' | 'yogaNotes' | 'remedies'>;
  initialLang: KundaliLang;
  color: string;
}

/** The Yogas tab: classical yogas, doshas and remedies, English or Hindi, each with its book source. */
export function KundaliYogasPanel({
  kundali: k,
  initialLang,
  color,
}: KundaliYogasPanelProps) {
  const [lang, setLang] = useState<KundaliLang>(initialLang);
  const doshas = sortDoshas(k.doshas);
  return (
    <View style={styles.gap}>
      <SegmentedControl
        segments={KUNDALI_LANGS}
        value={lang}
        onChange={setLang}
        color={color}
      />
      <SectionHeader
        title={bi(lang, 'Yogas', 'योग')}
        subtitle={yogaSummary(k.yogas, lang)}
      />
      {sortYogas(k.yogas).map((y, i) => (
        <FadeInView key={`${y.code}-${y.why}`} index={i}>
          <YogaCard yoga={y} lang={lang} />
        </FadeInView>
      ))}
      <Card>
        <SectionHeader
          title={bi(lang, 'Doshas', 'दोष')}
          subtitle={bi(
            lang,
            'Formed doshas first; reducing factors are listed under each',
            'बने हुए दोष पहले; कम करने वाले कारण हर दोष के नीचे',
          )}
        />
        {doshas.map((d, i) => (
          <View key={d.code}>
            {i > 0 && <Divider />}
            <DoshaRow dosha={d} lang={lang} />
          </View>
        ))}
      </Card>
      {k.yogaNotes.map(n => (
        <InfoNote key={n.text} text={bi(lang, n.text, n.textHi)} />
      ))}
      <SectionHeader
        title={bi(lang, 'Remedies (upaya)', 'उपाय')}
        subtitle={remedySummary(k.remedies, lang)}
      />
      <InfoNote
        text={bi(lang, k.remedies.disclaimer.text, k.remedies.disclaimer.textHi)}
      />
      {k.remedies.items.map((r, i) => (
        <FadeInView key={r.graha} index={i}>
          <RemedyCard item={r} lang={lang} />
        </FadeInView>
      ))}
      {k.remedies.general.length > 0 && (
        <Card>
          {k.remedies.general.map(g => (
            <AppText key={g.text} variant="small" color={colors.textSecondary}>
              • {bi(lang, g.text, g.textHi)}
            </AppText>
          ))}
        </Card>
      )}
      <View>
        {remedySourceLines(k.remedies, lang).map(l => (
          <AppText key={l} variant="caption" color={colors.textMuted}>
            {l}
          </AppText>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
});
