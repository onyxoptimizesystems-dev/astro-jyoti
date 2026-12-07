import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { VastuAnalysis } from './types';

/** POST /vastu/plans/:planId/analyses — queues the analysis (202). Poll getVastuAnalysis. */
export const requestVastuAnalysisApi = baseApi.injectEndpoints({
  endpoints: build => ({
    requestVastuAnalysis: build.mutation<VastuAnalysis, string>({
      query: planId => ({ url: `/vastu/plans/${planId}/analyses`, method: 'POST' }),
      transformResponse: (res: ApiEnvelope<VastuAnalysis>) => unwrap(res),
      invalidatesTags: (_r, _e, planId) => ['Reports', 'Home', { type: 'VastuPlan', id: planId }, { type: 'VastuProject', id: 'LIST' }],
    }),
  }),
});

export const { useRequestVastuAnalysisMutation } = requestVastuAnalysisApi;
