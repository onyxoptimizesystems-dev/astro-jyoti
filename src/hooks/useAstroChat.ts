import { useCallback, useRef, useState } from 'react';
import { errorMessage } from '@/components/common';
import {
  ChatTurn,
  useAskAstroChatMutation,
} from '@/services/api/modules/astrology';
import { chatPayload } from '@/utils/astroChat';

export interface ChatMessage extends ChatTurn {
  id: number;
  /** A failed request, shown in place of the reply (not sent back as history). */
  error?: boolean;
}

/**
 * Conversation state for the kundali AI chat. The server is stateless, so the conversation lives
 * here for the screen's lifetime and the recent turns go with every question.
 */
export function useAstroChat(profileId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [ask, { isLoading }] = useAskAstroChatMutation();
  const nextId = useRef(1);
  const add = (m: Omit<ChatMessage, 'id'>) =>
    setMessages(list => [...list, { ...m, id: nextId.current++ }]);

  const send = useCallback(
    async (question: string) => {
      const text = question.trim();
      if (!text || isLoading) return;
      const history = messages
        .filter(m => !m.error)
        .map(({ role, text: t }) => ({ role, text: t }));
      add({ role: 'user', text });
      const result = await ask({
        profileId,
        messages: chatPayload(history, text),
      });
      if ('error' in result) {
        add({
          role: 'assistant',
          text:
            errorMessage(result.error) ??
            'Something went wrong. Please try again.',
          error: true,
        });
      } else {
        add({ role: 'assistant', text: result.data.reply });
      }
    },
    [ask, isLoading, messages, profileId],
  );

  return { messages, send, isLoading };
}
