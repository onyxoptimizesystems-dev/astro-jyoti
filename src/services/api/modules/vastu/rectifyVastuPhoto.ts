import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { RectifyPhotoRequest, TraceSetup } from './types';

/**
 * POST /vastu/plans/:id/trace/rectify — straighten the plan photo from the 4 tapped
 * plot corners and the plot size. Discards any earlier trace and model.
 */
export const rectifyVastuPhotoApi = baseApi.injectEndpoints({
  endpoints: build => ({
    rectifyVastuPhoto: build.mutation<TraceSetup, RectifyPhotoRequest>({
      query: ({ planId, ...body }) => ({ url: `/vastu/plans/${planId}/trace/rectify`, method: 'POST', body }),
      transformResponse: (res: ApiEnvelope<TraceSetup>) => unwrap(res),
      invalidatesTags: (_r, _e, { planId }) => [
        { type: 'VastuTrace', id: planId },
        { type: 'VastuPlan', id: planId },
      ],
    }),
  }),
});

export const { useRectifyVastuPhotoMutation } = rectifyVastuPhotoApi;
