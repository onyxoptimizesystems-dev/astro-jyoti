import ashtamangalaJson from '@/data/prashna/ashtamangala.json';
import answersVariantsJson from '@/data/prashna/answers-variants.json';
import answersJson from '@/data/prashna/answers.json';
import categoriesJson from '@/data/prashna/categories.json';
import excludedJson from '@/data/prashna/excluded-topics.json';
import {
  ashtamangalaPanel,
  declineMessage,
  ExcludedTopicWithKeywords,
  matchExcludedTopic,
  readingForInputs,
} from '@/utils/prashna';
import type {
  AnswerVariantsData,
  AshtamangalaData,
  ExcludedTopic,
  PrashnaAnswer,
  PrashnaCategory,
} from '../api/modules/prashna/types';
import { daysAgo, MockHttpError, newId, route } from './core';
import { reportsDb } from './home';

/** Real engine output (npm run export:prashna-app in astro-backend). */
const categories = categoriesJson as PrashnaCategory[];
const excluded = excludedJson as ExcludedTopicWithKeywords[];
const samples = answersJson as unknown as Record<string, PrashnaAnswer>;
/** Engine readings for a chosen sign or a number/letter lagna (one shared sample moment). */
const variants = answersVariantsJson as unknown as AnswerVariantsData;
/** Ritual rows, so the mock panel shows the numbers the user cast. */
const ritualData = ashtamangalaJson as AshtamangalaData;

const REPEAT_HOURS = 24;

const sample = (categoryId: string, id: string, question: string, askedAt: string): PrashnaAnswer => ({
  ...(samples[categoryId] ?? samples.job),
  id,
  question,
  askedAt,
});

const questions: PrashnaAnswer[] = [
  sample('job', 'prq_demo', 'Will I get the new job offer?', daysAgo(3, 18)),
  sample('property', 'prq_old', 'Should we buy the flat in Vaishali Nagar?', daysAgo(20, 11)),
];

export const prashnaRoutes = [
  route('GET', '/prashna/categories', () => categories),
  route('GET', '/prashna/excluded-topics', () =>
    excluded.map(({ keywords: _k, ...t }): ExcludedTopic => t),
  ),
  route('GET', '/prashna/questions', () => questions),
  route('GET', '/prashna/questions/:id', ({ params }) => {
    const q = questions.find(x => x.id === params.id);
    if (!q) throw new MockHttpError(404, 'Question not found', 'NOT_FOUND');
    return q;
  }),
  route('POST', '/prashna/questions', ({ body }) => {
    const text = String(body?.question ?? '').trim();
    if (text.length < 8) throw new MockHttpError(400, 'Please write your question in a full sentence');
    const ritual = body.ashtamangala as unknown;
    if (ritual !== undefined && !(Array.isArray(ritual) && ritual.length === 3 && ritual.every(n => Number.isInteger(n) && n >= 1 && n <= 8))) {
      throw new MockHttpError(400, 'Validation failed');
    }
    const badNumber = body.number !== undefined && variants.lagnaSignOf.numbers[Number(body.number) - 1] === undefined;
    const badLetter = body.firstLetter !== undefined && variants.lagnaSignOf.letters[String(body.firstLetter)] === undefined;
    const badSign = body.aroodhaSign !== undefined && !(Number.isInteger(body.aroodhaSign) && body.aroodhaSign >= 1 && body.aroodhaSign <= 12);
    if (badNumber || badLetter || badSign) throw new MockHttpError(400, 'Validation failed');
    if (body.number !== undefined && body.firstLetter !== undefined) {
      throw new MockHttpError(400, 'Give either a number or a first letter for the lagna, not both.');
    }
    const hit = matchExcludedTopic(text, excluded);
    if (hit) throw new MockHttpError(422, declineMessage(hit), 'UNPROCESSABLE_ENTITY');
    const recent = questions.find(
      q => q.categoryId === body.categoryId && Date.now() - new Date(q.askedAt).getTime() < REPEAT_HOURS * 3600 * 1000,
    );
    if (recent) {
      throw new MockHttpError(429, 'You asked about this topic today. Classical Prashna advises waiting before asking again.', 'TOO_MANY_REQUESTS');
    }
    const q: PrashnaAnswer = {
      ...sample(String(body.categoryId), newId('prq'), text, new Date().toISOString()),
      ...readingForInputs(variants, String(body.categoryId), {
        aroodhaSign: body.aroodhaSign,
        number: body.number,
        firstLetter: body.firstLetter,
      }),
      ashtamangala: Array.isArray(ritual) ? ashtamangalaPanel(ritualData, ritual as number[]) : null,
      locationSource: body.latitude !== undefined ? 'device' : 'profile',
    };
    questions.unshift(q);
    reportsDb.unshift({
      id: newId('rep'),
      module: 'prashna',
      title: text,
      subtitle: q.categoryTitle,
      status: 'ready',
      score: null,
      targetId: q.id,
      createdAt: q.askedAt,
    });
    return q;
  }),
];
