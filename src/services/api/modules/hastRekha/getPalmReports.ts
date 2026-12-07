import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { PalmReport } from './types';

/** GET /palm/reports — previous palm readings. */
export const getPalmReportsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getPalmReports: build.query<PalmReport[], void>({
      query: () => '/palm/reports',
      transformResponse: (res: ApiEnvelope<PalmReport[]>) => unwrap(res),
      providesTags: [{ type: 'Palm', id: 'LIST' }],
    }),
  }),
});

export const { useGetPalmReportsQuery } = getPalmReportsApi;
