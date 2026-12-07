import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { HealthCheck } from './types';

/** GET /health — liveness + database readiness (public). Answers 503 when the database is down. */
export const getHealthApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getHealth: build.query<HealthCheck, void>({
      query: () => '/health',
      transformResponse: (res: ApiEnvelope<HealthCheck>) => unwrap(res),
      providesTags: ['Health'],
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useGetHealthQuery } = getHealthApi;
