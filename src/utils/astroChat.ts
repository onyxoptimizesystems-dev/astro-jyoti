import type {
  ChatTurn,
  Kundali,
  PredictionArea,
} from '@/services/api/modules/astrology/types';

/** Mirrors the backend's CHAT_LIMITS. */
export const CHAT_LIMITS = { maxTurns: 20, maxCharsPerTurn: 1500 };

export const CHAT_SUGGESTIONS_HI = [
  'मेरी चल रही दशा क्या फल देगी?',
  'मेरा करियर कैसा रहेगा?',
  'विवाह के लिए अच्छा समय कब है?',
  'मेरी कुंडली में सबसे बली ग्रह कौन सा है?',
] as const;

export const CHAT_SUGGESTIONS = [
  'What does my running dasha bring?',
  'How is my career looking?',
  'When is a good time for marriage?',
  'Which planet is strongest in my chart?',
] as const;

/**
 * The turns to send: the history plus the new question, trimmed to the backend's limit.
 * Dropping from the front keeps the most recent context; the first turn must be the user's.
 */
export function chatPayload(history: ChatTurn[], question: string): ChatTurn[] {
  const all = [
    ...history,
    {
      role: 'user' as const,
      text: question.trim().slice(0, CHAT_LIMITS.maxCharsPerTurn),
    },
  ];
  let turns = all.slice(-CHAT_LIMITS.maxTurns);
  while (turns.length > 1 && turns[0].role !== 'user') turns = turns.slice(1);
  return turns;
}

const AREA_WORDS: Record<PredictionArea, string[]> = {
  career: ['career', 'job', 'work', 'business', 'promotion', 'करियर', 'नौकरी'],
  marriage: ['marriage', 'spouse', 'partner', 'relationship', 'love', 'shaadi', 'विवाह', 'शादी'],
  health: ['health', 'illness', 'body', 'fitness'],
  finance: ['money', 'finance', 'wealth', 'income', 'savings'],
  education: ['study', 'education', 'exam', 'learning', 'college'],
};

/**
 * Offline stand-in for the AI (mocks only): answers from the sample chart's rule-based
 * readings, so the chat screen can be built without the server or an API key.
 */
export function mockChatReply(k: Kundali, question: string): string {
  const q = question.toLowerCase();
  const area = (Object.keys(AREA_WORDS) as PredictionArea[]).find(a =>
    AREA_WORDS[a].some(w => q.includes(w)),
  );
  const note =
    '\n\n(Offline sample answer from the app’s rules — connect to the server for the AI guide.)';
  const p = area && k.predictions.find(x => x.area === area);
  if (p) {
    const facts = p.factors
      .slice(0, 3)
      .map(f => `• ${f.text}`)
      .join('\n');
    return `${p.title}: ${p.text}\n\nBased on:\n${facts}${note}`;
  }
  const maha = k.dashas.find(d => d.current);
  const antar = maha?.antardashas.find(a => a.current);
  return (
    `You have ${k.lagnaSign} lagna with the Moon in ${k.moonSign} (${k.nakshatra} nakshatra).` +
    (maha
      ? ` The ${maha.planet} mahadasha runs until ${maha.end}` +
        (antar
          ? `, with the ${antar.planet} antardasha until ${antar.end}.`
          : '.')
      : '') +
    note
  );
}
