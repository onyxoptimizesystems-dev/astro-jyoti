import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Send, Sparkles } from 'lucide-react-native';
import {
  AppText,
  ChipGroup,
  EmptyState,
  Header,
  IconButton,
  Input,
  InfoNote,
  Screen,
} from '@/components/common';
import { ChatBubble } from '@/components/astrology';
import { useAstroChat } from '@/hooks/useAstroChat';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import { CHAT_LIMITS, CHAT_SUGGESTIONS } from '@/utils/astroChat';
import { colors, moduleColors, SCREEN_PADDING, spacing } from '@/utils/theme';

const C = moduleColors.astrology;
const SUGGESTIONS = CHAT_SUGGESTIONS.map(s => ({ value: s, label: s }));

export function AstroChatScreen({
  route,
}: MainScreenProps<typeof ROUTES.ASTRO_CHAT>) {
  const { profileId, name } = route.params;
  const { messages, send, isLoading } = useAstroChat(profileId);
  const [draft, setDraft] = useState('');
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const submit = (text: string) => {
    if (!text.trim() || isLoading) return;
    setDraft('');
    send(text);
  };

  return (
    <Screen
      header={<Header title="Ask about your chart" subtitle={name} />}
      scroll={false}
      padded={false}
      keyboard
      footer={
        <View style={styles.composer}>
          <View style={styles.flex}>
            <Input
              value={draft}
              onChangeText={setDraft}
              placeholder="Ask about career, marriage, dasha…"
              maxLength={CHAT_LIMITS.maxCharsPerTurn}
              multiline
              style={styles.input}
            />
          </View>
          <IconButton
            icon={Send}
            accessibilityLabel="Send question"
            onPress={() => submit(draft)}
            disabled={!draft.trim() || isLoading}
            color={colors.textOnDark}
            background={C.main}
          />
        </View>
      }
    >
      <ScrollView
        ref={scroll}
        style={styles.flex}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() =>
          scroll.current?.scrollToEnd({ animated: true })
        }
      >
        {messages.length === 0 ? (
          <>
            <EmptyState
              icon={Sparkles}
              title="Your Jyotish guide"
              message="Answers are based on your computed kundali — planets, dashas, Shad Bala and the life-area readings."
              color={C.main}
            />
            <ChipGroup
              options={SUGGESTIONS}
              value={null}
              onChange={submit}
              color={C.main}
            />
            <InfoNote text="Answers come from an AI model and describe tendencies, not certainties. Don't rely on them for medical, legal or financial decisions." />
          </>
        ) : (
          messages.map(m => (
            <ChatBubble key={m.id} turn={m} color={C.main} error={m.error} />
          ))
        )}
        {isLoading && (
          <AppText variant="caption" color={colors.textMuted}>
            Reading your chart…
          </AppText>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: {
    padding: SCREEN_PADDING,
    gap: spacing.md,
  },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  /** Overrides Input's tall multiline default: one line that grows to ~5. */
  input: { minHeight: 22, maxHeight: 120 },
});
