import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { VastuPlan } from './types';

/**
 * GET /vastu/plans/:id — a floor plan and its (parsed / corrected) model.
 * Pass `pollingInterval` while the status is "parsing".
 */
export const getVastuPlanApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getVastuPlan: build.query<VastuPlan, string>({
      query: id => `/vastu/plans/${id}`,
      transformResponse: (res: ApiEnvelope<VastuPlan>) => unwrap(res),
      providesTags: (_r, _e, id) => [{ type: 'VastuPlan', id }],
    }),
  }),
});

export const { useGetVastuPlanQuery } = getVastuPlanApi;
