import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { SamudrikReport } from './types';

/** GET /samudrik/reports/:id — feature-by-feature reading. */
export const getSamudrikReportApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getSamudrikReport: build.query<SamudrikReport, string>({
      query: id => `/samudrik/reports/${id}`,
      transformResponse: (res: ApiEnvelope<SamudrikReport>) => unwrap(res),
      providesTags: (_r, _e, id) => [{ type: 'Samudrik', id }],
    }),
  }),
});

export const { useGetSamudrikReportQuery } = getSamudrikReportApi;
