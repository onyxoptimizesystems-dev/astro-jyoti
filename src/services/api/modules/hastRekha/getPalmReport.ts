import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { PalmReport } from './types';

/** GET /palm/reports/:id — reading per line, mount and mark. */
export const getPalmReportApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getPalmReport: build.query<PalmReport, string>({
      query: id => `/palm/reports/${id}`,
      transformResponse: (res: ApiEnvelope<PalmReport>) => unwrap(res),
      providesTags: (_r, _e, id) => [{ type: 'Palm', id }],
    }),
  }),
});

export const { useGetPalmReportQuery } = getPalmReportApi;
