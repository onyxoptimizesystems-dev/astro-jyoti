import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common';
import type { ChatTurn } from '@/services/api/modules/astrology';
import { colors, radius, spacing } from '@/utils/theme';

interface ChatBubbleProps {
  turn: ChatTurn;
  /** Module colour for the user's bubbles. */
  color: string;
  /** Shown as a failed message (the reply did not arrive). */
  error?: boolean;
}

export function ChatBubble({ turn, color, error }: ChatBubbleProps) {
  const mine = turn.role === 'user';
  return (
    <View
      style={[
        styles.bubble,
        mine ? [styles.mine, { backgroundColor: color }] : styles.theirs,
        error && styles.error,
      ]}
    >
      <AppText
        variant="body"
        color={mine ? colors.textOnDark : error ? colors.danger : colors.text}
        selectable
      >
        {turn.text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: '86%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  },
  mine: { alignSelf: 'flex-end', borderBottomRightRadius: radius.sm },
  theirs: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderBottomLeftRadius: radius.sm,
  },
  error: {
    backgroundColor: colors.dangerLight,
    borderColor: colors.dangerLight,
  },
});
