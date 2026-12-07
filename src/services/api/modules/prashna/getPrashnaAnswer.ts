import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { PrashnaAnswer } from './types';

/** GET /prashna/questions/:id — verdict, timing, chart and the rules that decided it. */
export const getPrashnaAnswerApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getPrashnaAnswer: build.query<PrashnaAnswer, string>({
      query: id => `/prashna/questions/${id}`,
      transformResponse: (res: ApiEnvelope<PrashnaAnswer>) => unwrap(res),
      providesTags: (_r, _e, id) => [{ type: 'Prashna', id }],
    }),
  }),
});

export const { useGetPrashnaAnswerQuery } = getPrashnaAnswerApi;
