import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { getVastuPlanApi } from './getVastuPlan';
import { PlanModel, VastuPlan } from './types';

/**
 * PUT /vastu/plans/:id/model — save a drawn or corrected plan (plot, rooms,
 * true north, main door). The plan goes back to "model_draft" until confirmed.
 */
export const saveVastuPlanModelApi = baseApi.injectEndpoints({
  endpoints: build => ({
    saveVastuPlanModel: build.mutation<VastuPlan, { planId: string; model: PlanModel }>({
      query: ({ planId, model }) => ({ url: `/vastu/plans/${planId}/model`, method: 'PUT', body: model }),
      transformResponse: (res: ApiEnvelope<VastuPlan>) => unwrap(res),
      // Show the saved drawing at once on the review screen, without a stale flash.
      async onQueryStarted({ planId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(getVastuPlanApi.util.upsertQueryData('getVastuPlan', planId, data));
        } catch {
          // the screen shows the error
        }
      },
      invalidatesTags: result => (result ? [{ type: 'VastuProject' as const, id: result.projectId }] : []),
    }),
  }),
});

export const { useSaveVastuPlanModelMutation } = saveVastuPlanModelApi;
