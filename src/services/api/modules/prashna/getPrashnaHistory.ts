import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { PrashnaAnswer } from './types';

/** GET /prashna/questions — questions the user has asked before. */
export const getPrashnaHistoryApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getPrashnaHistory: build.query<PrashnaAnswer[], void>({
      query: () => '/prashna/questions',
      transformResponse: (res: ApiEnvelope<PrashnaAnswer[]>) => unwrap(res),
      providesTags: [{ type: 'Prashna', id: 'LIST' }],
    }),
  }),
});

export const { useGetPrashnaHistoryQuery } = getPrashnaHistoryApi;
