import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { ExcludedTopic } from './types';

/** GET /prashna/excluded-topics — topics we don't answer, with the reason and where to ask instead */
export const getPrashnaExcludedTopicsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getPrashnaExcludedTopics: build.query<ExcludedTopic[], void>({
      query: () => '/prashna/excluded-topics',
      transformResponse: (res: ApiEnvelope<ExcludedTopic[]>) => unwrap(res),
      keepUnusedDataFor: 3600,
    }),
  }),
});

export const { useGetPrashnaExcludedTopicsQuery } = getPrashnaExcludedTopicsApi;
