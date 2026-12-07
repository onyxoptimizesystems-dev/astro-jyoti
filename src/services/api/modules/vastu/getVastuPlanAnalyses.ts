import { baseApi } from '../../baseApi';
import { ApiEnvelope, Page, unwrapPage } from '../../types';
import { VastuAnalysis } from './types';

/** GET /vastu/plans/:planId/analyses — analysis history of a plan, newest first. */
export const getVastuPlanAnalysesApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getVastuPlanAnalyses: build.query<Page<VastuAnalysis>, string>({
      query: planId => ({ url: `/vastu/plans/${planId}/analyses`, params: { page: 1, limit: 10 } }),
      transformResponse: (res: ApiEnvelope<VastuAnalysis[]>) => unwrapPage(res),
      providesTags: (_r, _e, planId) => [{ type: 'VastuPlan', id: planId }],
    }),
  }),
});

export const { useGetVastuPlanAnalysesQuery } = getVastuPlanAnalysesApi;
