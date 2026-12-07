import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { SamudrikReport } from './types';

/** GET /samudrik/reports — previous face readings. */
export const getSamudrikReportsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getSamudrikReports: build.query<SamudrikReport[], void>({
      query: () => '/samudrik/reports',
      transformResponse: (res: ApiEnvelope<SamudrikReport[]>) => unwrap(res),
      providesTags: [{ type: 'Samudrik', id: 'LIST' }],
    }),
  }),
});

export const { useGetSamudrikReportsQuery } = getSamudrikReportsApi;
