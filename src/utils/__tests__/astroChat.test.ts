import sampleKundaliJson from '@/data/astrology/sample-kundali.json';
import type { ChatTurn, Kundali } from '@/services/api/modules/astrology/types';
import { CHAT_LIMITS, chatPayload, mockChatReply } from '../astroChat';
import { factorSign, PREDICTION_TONES, visibleFactors } from '../predictions';

const k = sampleKundaliJson as unknown as Kundali;

describe('chatPayload', () => {
  it('appends the trimmed question as the last user turn', () => {
    const out = chatPayload([], '  What about my career?  ');
    expect(out).toEqual([{ role: 'user', text: 'What about my career?' }]);
  });

  it('keeps at most the backend limit and starts with a user turn', () => {
    const history: ChatTurn[] = Array.from({ length: 30 }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      text: `t${i}`,
    }));
    const out = chatPayload(history, 'next');
    expect(out.length).toBeLessThanOrEqual(CHAT_LIMITS.maxTurns);
    expect(out[0].role).toBe('user');
    expect(out[out.length - 1]).toEqual({ role: 'user', text: 'next' });
  });
});

describe('mockChatReply', () => {
  it('answers an area question from that area’s reading', () => {
    const career = k.predictions.find(p => p.area === 'career')!;
    expect(mockChatReply(k, 'How is my job going?')).toContain(career.title);
  });

  it('falls back to lagna and the running dasha', () => {
    const reply = mockChatReply(k, 'Tell me something');
    expect(reply).toContain(`${k.lagnaSign} lagna`);
  });
});

describe('predictions helpers', () => {
  it('exports readings with every tone known to the app', () => {
    expect(k.predictions).toHaveLength(5);
    for (const p of k.predictions)
      expect(PREDICTION_TONES[p.tone]).toBeDefined();
  });

  it('signs and previews factors', () => {
    const fs = [
      { text: 'a', textHi: 'a', points: 2 },
      { text: 'b', textHi: 'b', points: -1 },
      { text: 'c', textHi: 'c', points: 1 },
      { text: 'd', textHi: 'd', points: 1 },
    ];
    expect(fs.map(factorSign)).toEqual(['+', '−', '+', '+']);
    expect(visibleFactors(fs, false)).toHaveLength(3);
    expect(visibleFactors(fs, true)).toHaveLength(4);
  });
});
