import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { VastuPlan } from './types';

/** POST /vastu/plans/:id/confirm — user confirms rooms, north and entrance are right. */
export const confirmVastuPlanApi = baseApi.injectEndpoints({
  endpoints: build => ({
    confirmVastuPlan: build.mutation<VastuPlan, string>({
      query: planId => ({ url: `/vastu/plans/${planId}/confirm`, method: 'POST' }),
      transformResponse: (res: ApiEnvelope<VastuPlan>) => unwrap(res),
      invalidatesTags: (_r, _e, planId) => [{ type: 'VastuPlan', id: planId }],
    }),
  }),
});

export const { useConfirmVastuPlanMutation } = confirmVastuPlanApi;
