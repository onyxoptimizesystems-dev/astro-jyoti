import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { ReparsePlanRequest, VastuPlan } from './types';

/**
 * POST /vastu/plans/:id/parse — re-run automatic parsing of the uploaded DXF/PDF.
 * Replaces the unconfirmed model; the plan goes back to "parsing" (poll GET /vastu/plans/:id).
 */
export const reparseVastuPlanApi = baseApi.injectEndpoints({
  endpoints: build => ({
    reparseVastuPlan: build.mutation<VastuPlan, ReparsePlanRequest>({
      query: ({ planId, page }) => ({ url: `/vastu/plans/${planId}/parse`, method: 'POST', body: page ? { page } : {} }),
      transformResponse: (res: ApiEnvelope<VastuPlan>) => unwrap(res),
      invalidatesTags: (_r, _e, { planId }) => [{ type: 'VastuPlan', id: planId }],
    }),
  }),
});

export const { useReparseVastuPlanMutation } = reparseVastuPlanApi;
