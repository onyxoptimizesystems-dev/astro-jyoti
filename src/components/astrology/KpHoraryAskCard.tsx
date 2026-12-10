import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Dices, Sparkles } from 'lucide-react-native';
import { AppText, Button, Card, ChipGroup, Input } from '@/components/common';
import { relationOptions, topicNote, topicOptions } from '@/utils/kpHorary';
import { bi, KundaliLang } from '@/utils/kundaliYogas';
import { colors, spacing } from '@/utils/theme';

interface KpHoraryAskCardProps {
  lang: KundaliLang;
  topic: string;
  relation: string;
  numberText: string;
  /** The typed number is a whole number from 1 to 249. */
  canAsk: boolean;
  loading: boolean;
  onTopic: (topic: string) => void;
  onRelation: (relation: string) => void;
  onNumber: (text: string) => void;
  onRandom: () => void;
  onAsk: () => void;
}

/** The horary question: topic, whose question, and the number 1–249. */
export function KpHoraryAskCard({
  lang,
  topic,
  relation,
  numberText,
  canAsk,
  loading,
  onTopic,
  onRelation,
  onNumber,
  onRandom,
  onAsk,
}: KpHoraryAskCardProps) {
  const showError = numberText.trim() !== '' && !canAsk;
  return (
    <Card style={styles.gap}>
      <AppText variant="h3">{bi(lang, 'Your question', 'आपका प्रश्न')}</AppText>
      <ChipGroup
        options={topicOptions(lang)}
        value={topic}
        onChange={onTopic}
      />
      <AppText variant="small" color={colors.textSecondary}>
        {topicNote(topic, lang)}
      </AppText>
      <AppText variant="h3">
        {bi(lang, 'Whose question?', 'किसका प्रश्न?')}
      </AppText>
      <ChipGroup
        options={relationOptions(lang)}
        value={relation}
        onChange={onRelation}
      />
      <Input
        label={bi(lang, 'Your number (1–249)', 'आपकी संख्या (1–249)')}
        hint={
          showError
            ? undefined
            : bi(
                lang,
                'Hold the question in mind and type the first number that comes.',
                'प्रश्न मन में रखें और जो संख्या पहले आए वह लिखें।',
              )
        }
        error={
          showError
            ? bi(
                lang,
                'Enter a whole number from 1 to 249.',
                '1 से 249 तक की पूरी संख्या लिखें।',
              )
            : undefined
        }
        value={numberText}
        onChangeText={onNumber}
        keyboardType="number-pad"
        maxLength={3}
        returnKeyType="done"
        onSubmitEditing={canAsk ? onAsk : undefined}
      />
      <View style={styles.row}>
        <Button
          title={bi(lang, 'Pick for me', 'मेरे लिए चुनें')}
          icon={Dices}
          variant="outline"
          onPress={onRandom}
          style={styles.flex}
        />
        <Button
          title={bi(lang, 'Get answer', 'उत्तर देखें')}
          icon={Sparkles}
          onPress={onAsk}
          disabled={!canAsk}
          loading={loading}
          style={styles.flex}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
});
