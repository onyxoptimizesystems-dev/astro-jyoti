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
import { ChatBubble, LanguageSwitch } from '@/components/astrology';
import { useAstroChat } from '@/hooks/useAstroChat';
import { useLanguage } from '@/hooks/useLanguage';
import { ROUTES } from '@/navigation/routes';
import type { MainScreenProps } from '@/navigation/types';
import {
  CHAT_LIMITS,
  CHAT_SUGGESTIONS,
  CHAT_SUGGESTIONS_HI,
} from '@/utils/astroChat';
import { bi } from '@/utils/kundaliYogas';
import { colors, moduleColors, SCREEN_PADDING, spacing } from '@/utils/theme';

const C = moduleColors.astrology;
const chips = (list: readonly string[]) =>
  list.map(s => ({ value: s, label: s }));
const SUGGESTIONS = {
  en: chips(CHAT_SUGGESTIONS),
  hi: chips(CHAT_SUGGESTIONS_HI),
};

export function AstroChatScreen({
  route,
}: MainScreenProps<typeof ROUTES.ASTRO_CHAT>) {
  const { profileId, name } = route.params;
  const [lang] = useLanguage();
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
      header={
        <Header
          title={bi(lang, 'Ask about your chart', 'अपनी कुंडली के बारे में पूछें')}
          subtitle={name}
        />
      }
      scroll={false}
      padded={false}
      keyboard
      footer={
        <View style={styles.composer}>
          <View style={styles.flex}>
            <Input
              value={draft}
              onChangeText={setDraft}
              placeholder={bi(lang, 'Ask about career, marriage, dasha…', 'करियर, विवाह, दशा के बारे में पूछें…')}
              maxLength={CHAT_LIMITS.maxCharsPerTurn}
              multiline
              style={styles.input}
            />
          </View>
          <IconButton
            icon={Send}
            accessibilityLabel={bi(lang, 'Send question', 'प्रश्न भेजें')}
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
            <LanguageSwitch />
            <EmptyState
              icon={Sparkles}
              title={bi(lang, 'Your Jyotish guide', 'आपका ज्योतिष मार्गदर्शक')}
              message={bi(lang, 'Answers are based on your computed kundali — planets, dashas, Shad Bala and the life-area readings.', 'उत्तर आपकी गणना की गई कुंडली पर आधारित हैं — ग्रह, दशा, षड्बल और जीवन-क्षेत्र के फल।')}
              color={C.main}
            />
            <ChipGroup
              options={SUGGESTIONS[lang]}
              value={null}
              onChange={submit}
              color={C.main}
            />
            <InfoNote text={bi(lang, 'Answers come from an AI model and describe tendencies, not certainties. Don’t rely on them for medical, legal or financial decisions.', 'उत्तर एक AI मॉडल से आते हैं और प्रवृत्तियाँ बताते हैं, निश्चित बात नहीं। चिकित्सा, कानूनी या आर्थिक निर्णय इन पर न लें।')} />
          </>
        ) : (
          messages.map(m => (
            <ChatBubble key={m.id} turn={m} color={C.main} error={m.error} />
          ))
        )}
        {isLoading && (
          <AppText variant="caption" color={colors.textMuted}>
            {bi(lang, 'Reading your chart…', 'आपकी कुंडली पढ़ रहे हैं…')}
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
