import { baseApi } from '../../baseApi';

/** DELETE /vastu/plans/:id — remove one floor plan and its file (204, no body). */
export const deleteVastuPlanApi = baseApi.injectEndpoints({
  endpoints: build => ({
    deleteVastuPlan: build.mutation<void, { planId: string; projectId: string }>({
      query: ({ planId }) => ({ url: `/vastu/plans/${planId}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, { planId, projectId }) => [
        { type: 'VastuPlan', id: planId },
        { type: 'VastuProject', id: projectId },
        { type: 'VastuProject', id: 'LIST' },
      ],
    }),
  }),
});

export const { useDeleteVastuPlanMutation } = deleteVastuPlanApi;
