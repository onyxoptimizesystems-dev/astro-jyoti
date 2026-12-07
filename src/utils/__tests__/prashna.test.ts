import excluded from '@/data/prashna/excluded-topics.json';
import variantsJson from '@/data/prashna/answers-variants.json';
import ritual from '@/data/prashna/ashtamangala.json';
import dreams from '@/data/prashna/dreams.json';
import {
  ashtamangalaPanel,
  castAshtamangala,
  citation,
  dreamReading,
  EMPTY_INPUTS,
  inputsComplete,
  inputsRequest,
  lagnaSourceLabel,
  matchExcludedTopic,
  parseLagnaNumber,
  readingForInputs,
  unpackShared,
  splitDisclaimers,
} from '@/utils/prashna';
import type { AnswerVariantsData } from '@/services/api/modules/prashna';

const variants = variantsJson as unknown as AnswerVariantsData;

describe('matchExcludedTopic', () => {
  it.each([
    ['Will my father die this year?', 'DEATH'],
    ['Is my wife having an affair?', 'FIDELITY'],
    ['Who stole my phone?', 'THIEF_IDENTITY'],
    ['क्या हमारा बच्चा लड़का या लड़की होगा?', 'CHILD_SEX'],
  ])('declines %s', (q, code) => {
    expect(matchExcludedTopic(q, excluded)?.code).toBe(code);
  });

  it.each(['Will I get the job I am hunting for?', 'Will my deadline be met?'])('allows %s', q => {
    expect(matchExcludedTopic(q, excluded)).toBeNull();
  });
});

describe('splitDisclaimers', () => {
  it('separates the card line, the footer and topic notes', () => {
    const d = splitDisclaimers([
      { code: 'SHORT', text: 's', textHi: 's' },
      { code: 'TOPIC_HEALTH', text: 'h', textHi: 'h' },
      { code: 'GENERAL', text: 'g', textHi: 'g' },
    ]);
    expect(d.short?.code).toBe('SHORT');
    expect(d.general?.code).toBe('GENERAL');
    expect(d.notes.map(n => n.code)).toEqual(['TOPIC_HEALTH']);
  });
});

describe('citation', () => {
  it('shortens the book title', () => {
    expect(citation({ book: 'Prasna Tantra (B. V. Raman)', page: 197, chapter: 'Ch. IV st.54-55' })).toBe(
      'Prasna Tantra, p.197, Ch. IV st.54-55',
    );
  });
});

describe('optional inputs', () => {
  it('parses a lagna number from 1 to max', () => {
    expect(parseLagnaNumber('42', 108)).toBe(42);
    expect(parseLagnaNumber(' 108 ', 108)).toBe(108);
    expect(parseLagnaNumber('0', 108)).toBeNull();
    expect(parseLagnaNumber('109', 108)).toBeNull();
    expect(parseLagnaNumber('4.5', 108)).toBeNull();
  });

  it('sends only what the user gave', () => {
    expect(inputsRequest(EMPTY_INPUTS, 108)).toEqual({});
    expect(inputsRequest({ ...EMPTY_INPUTS, aroodhaSign: 7, lagnaFrom: 'number', number: '42', letter: 'क' }, 108)).toEqual({
      aroodhaSign: 7,
      number: 42,
    });
    expect(inputsRequest({ ...EMPTY_INPUTS, lagnaFrom: 'letter', number: '42', letter: 'क' }, 108)).toEqual({ firstLetter: 'क' });
  });

  it('needs the number or letter for its lagna source', () => {
    expect(inputsComplete(EMPTY_INPUTS, 108)).toBe(true);
    expect(inputsComplete({ ...EMPTY_INPUTS, lagnaFrom: 'number', number: '200' }, 108)).toBe(false);
    expect(inputsComplete({ ...EMPTY_INPUTS, lagnaFrom: 'letter' }, 108)).toBe(false);
  });

  it('labels the lagna source', () => {
    expect(lagnaSourceLabel({ lagnaSource: 'time', lagnaInput: null })).toBeNull();
    expect(lagnaSourceLabel({ lagnaSource: 'letter', lagnaInput: 'क' })).toBe('First letter क');
  });
});

describe('ritual mode and dreams', () => {
  it('casts three numbers from 1 to max', () => {
    expect(castAshtamangala(8, () => 0)).toEqual([1, 1, 1]);
    expect(castAshtamangala(8, () => 0.999)).toEqual([8, 8, 8]);
  });

  it('sends ritual numbers only when all three are cast', () => {
    expect(inputsComplete({ ...EMPTY_INPUTS, ashtamangala: [1, null, 3] }, 108)).toBe(false);
    expect(inputsRequest({ ...EMPTY_INPUTS, ashtamangala: [1, 2, 3] }, 108)).toEqual({ ashtamangala: [1, 2, 3] });
  });

  it('builds the ritual panel from the cast numbers', () => {
    const p = ashtamangalaPanel(ritual, [7, 5, 5]);
    expect(p?.items.map(i => i.value.split(' · ')[0])).toEqual(['7', '5', '5']);
    expect(p?.items[0].label).toMatch(/Past/);
    expect(p?.note).toMatch(/odd/);
    expect(ashtamangalaPanel(ritual, [9, 1, 1])).toBeNull();
  });

  it('reads a pleasant dream with its timing', () => {
    const r = dreamReading(dreams, 'COW', 'DAWN', 'en');
    expect(r?.meaning).toMatch(/Prosperity/);
    expect(r?.when).toMatch(/days to a month/);
    expect(dreamReading(dreams, 'NOPE', 'DAWN', 'en')).toBeNull();
  });
});

describe('mock readings for the optional inputs', () => {
  it('unpacks shared pieces', () => {
    expect(unpackShared([{ a: 1 }, [{ $: 0 }, 2]], { x: { $: 1 } })).toEqual({ x: [{ a: 1 }, 2] });
  });

  it('uses the chosen sign', () => {
    const r = readingForInputs(variants, 'job', { aroodhaSign: 7 });
    expect(r?.aroodha).toMatchObject({ sign: 7, source: 'chosen' });
  });

  it('sets the lagna from a number, with the user\'s number in the reason', () => {
    const r = readingForInputs(variants, 'job', { number: 42 });
    expect(r?.chart.lagna).toBe('Simha');
    expect(r?.chart).toMatchObject({ lagnaSource: 'number', lagnaInput: '42' });
    expect(r?.reasons.find(x => x.ruleCode === 'PRASHNA-LAGNA-NUMBER')?.text).toMatch(/number 42/);
  });

  it('sets the lagna from a letter', () => {
    const r = readingForInputs(variants, 'marriage', { firstLetter: 'क' });
    expect(r?.chart.lagna).toBe('Mesha');
    expect(r?.reasons.find(x => x.ruleCode === 'PRASHNA-LAGNA-LETTER')?.text).toMatch(/"क"/);
  });

  it('joins a chosen sign with a number lagna', () => {
    const r = readingForInputs(variants, 'job', { number: 42, aroodhaSign: 7 });
    expect(r?.chart.lagna).toBe('Simha');
    expect(r?.aroodha?.sign).toBe(7);
  });

  it('returns null when no input applies', () => {
    expect(readingForInputs(variants, 'job', {})).toBeNull();
  });
});
