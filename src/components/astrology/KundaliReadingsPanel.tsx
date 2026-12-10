import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Card,
  FadeInView,
  InfoNote,
  SectionHeader,
  SegmentedControl,
} from '@/components/common';
import type { Kundali } from '@/services/api/modules/astrology';
import { houseSourceLines, occupiedSummary } from '@/utils/houseReadings';
import { bi, KUNDALI_LANGS, KundaliLang, sourceLine } from '@/utils/kundaliYogas';
import { colors, spacing } from '@/utils/theme';
import { HouseReadingCard } from './HouseReadingCard';
import { PredictionCard } from './PredictionCard';

interface KundaliReadingsPanelProps {
  kundali: Pick<
    Kundali,
    'predictions' | 'predictionNotes' | 'predictionNotesHi' | 'houseReadings'
  >;
  initialLang: KundaliLang;
  color: string;
}

/** The Insights tab: life-area readings, then house by house (bhava phal), English or Hindi. */
export function KundaliReadingsPanel({
  kundali: k,
  initialLang,
  color,
}: KundaliReadingsPanelProps) {
  const [lang, setLang] = useState<KundaliLang>(initialLang);
  const r = k.houseReadings;
  const areaSource = k.predictions[0]?.citation;
  return (
    <View style={styles.gap}>
      <SegmentedControl
        segments={KUNDALI_LANGS}
        value={lang}
        onChange={setLang}
        color={color}
      />
      <SectionHeader
        title={bi(lang, 'Life areas', 'जीवन के क्षेत्र')}
        subtitle={bi(
          lang,
          'Career, marriage, health, wealth and learning',
          'करियर, विवाह, स्वास्थ्य, धन और शिक्षा',
        )}
      />
      {k.predictions.map((p, i) => (
        <FadeInView key={p.area} index={i}>
          <PredictionCard prediction={p} color={color} lang={lang} />
        </FadeInView>
      ))}
      {areaSource && (
        <AppText variant="caption" color={colors.textMuted}>
          {sourceLine(areaSource, lang)}
        </AppText>
      )}
      {k.predictionNotes.length > 0 && (
        <InfoNote
          text={bi(
            lang,
            k.predictionNotes.join(' '),
            k.predictionNotesHi.join(' '),
          )}
        />
      )}
      <SectionHeader
        title={bi(lang, 'House by house', 'भाव फल')}
        subtitle={occupiedSummary(r, lang)}
      />
      {r.houses.map(h => (
        <HouseReadingCard key={h.house} house={h} lang={lang} />
      ))}
      <Card>
        {houseSourceLines(r, lang).map(line => (
          <AppText key={line} variant="caption" color={colors.textMuted}>
            {line}
          </AppText>
        ))}
      </Card>
      {r.notes.map(n => (
        <InfoNote key={n.text} text={bi(lang, n.text, n.textHi)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
});
