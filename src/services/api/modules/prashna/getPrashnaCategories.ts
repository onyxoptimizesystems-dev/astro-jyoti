import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { PrashnaCategory } from './types';

/** GET /prashna/categories — job, marriage, health, lost item, travel... */
export const getPrashnaCategoriesApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getPrashnaCategories: build.query<PrashnaCategory[], void>({
      query: () => '/prashna/categories',
      transformResponse: (res: ApiEnvelope<PrashnaCategory[]>) => unwrap(res),
      keepUnusedDataFor: 3600,
    }),
  }),
});

export const { useGetPrashnaCategoriesQuery } = getPrashnaCategoriesApi;
