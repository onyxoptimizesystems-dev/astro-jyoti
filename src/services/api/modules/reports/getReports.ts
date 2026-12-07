import type { ModuleKey } from '@/utils/theme';
import { baseApi } from '../../baseApi';
import { ApiEnvelope, Page, PageArgs, unwrapPage } from '../../types';
import { ReportSummary } from './types';

export interface GetReportsArgs extends PageArgs {
  module?: ModuleKey;
}

/** GET /reports — all of the user's reports, newest first, optionally per module. */
export const getReportsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getReports: build.query<Page<ReportSummary>, GetReportsArgs | void>({
      query: args => ({
        url: '/reports',
        params: { page: args?.page ?? 1, limit: args?.limit ?? 30, ...(args?.module ? { module: args.module } : {}) },
      }),
      transformResponse: (res: ApiEnvelope<ReportSummary[]>) => unwrapPage(res),
      providesTags: ['Reports'],
    }),
  }),
});

export const { useGetReportsQuery } = getReportsApi;
