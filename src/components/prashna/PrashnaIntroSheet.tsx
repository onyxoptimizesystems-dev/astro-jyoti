import React from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { AppText, Button } from '@/components/common';
import { colors, moduleColors, spacing } from '@/utils/theme';

const POINTS = [
  'The chart is cast for the exact moment and place you tap Ask. Ask one clear question, when your mind is on it.',
  'Answers show tendencies, not certainties — "the chart suggests", never "it will definitely happen".',
  'Every answer lists the yogas and rules behind it, with the book and page they come from.',
  'This is traditional guidance, not medical, legal or financial advice. Please make important decisions with a professional.',
  'Some topics we never answer — death, a baby\'s sex, a partner\'s faithfulness, curses, naming a thief and a few more.',
];

interface PrashnaIntroSheetProps {
  visible: boolean;
  onClose: () => void;
}

/** One-time "how Prashna works" sheet; closing it is enough, no acknowledgement is asked for. */
export function PrashnaIntroSheet({ visible, onClose }: PrashnaIntroSheetProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.sheet}>
        <ScrollView contentContainerStyle={styles.content}>
          <AppText variant="label" color={moduleColors.prashna.dark} uppercase>
            प्रश्न शास्त्र
          </AppText>
          <AppText variant="h2">Before you ask</AppText>
          {POINTS.map(p => (
            <View key={p} style={styles.point}>
              <View style={styles.dot} />
              <AppText variant="body" color={colors.textSecondary} style={styles.flex}>
                {p}
              </AppText>
            </View>
          ))}
        </ScrollView>
        <View style={styles.footer}>
          <Button title="Got it" onPress={onClose} fullWidth />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.md },
  point: { flexDirection: 'row', gap: spacing.md },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 9, backgroundColor: moduleColors.prashna.main },
  flex: { flex: 1 },
  footer: { padding: spacing.xl },
});
