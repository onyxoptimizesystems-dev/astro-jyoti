import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { getVastuPlanApi } from './getVastuPlan';
import { TracePlanInput, VastuPlan } from './types';

/**
 * PUT /vastu/plans/:id/trace — save what the user traced (pixels of the corrected
 * image). The server converts it to real units and saves it as the plan model (model_draft).
 */
export const saveVastuTraceApi = baseApi.injectEndpoints({
  endpoints: build => ({
    saveVastuTrace: build.mutation<VastuPlan, { planId: string; trace: TracePlanInput }>({
      query: ({ planId, trace }) => ({ url: `/vastu/plans/${planId}/trace`, method: 'PUT', body: trace }),
      transformResponse: (res: ApiEnvelope<VastuPlan>) => unwrap(res),
      async onQueryStarted({ planId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(getVastuPlanApi.util.upsertQueryData('getVastuPlan', planId, data));
        } catch {
          // the screen shows the error
        }
      },
      invalidatesTags: (result, _e, { planId }) => [
        { type: 'VastuTrace', id: planId },
        ...(result ? [{ type: 'VastuProject' as const, id: result.projectId }] : []),
      ],
    }),
  }),
});

export const { useSaveVastuTraceMutation } = saveVastuTraceApi;
