import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { VastuPlan } from './types';

/** POST /vastu/plans/:planId/upload-complete — DXF/PDF files then parse automatically. */
export const completeVastuUploadApi = baseApi.injectEndpoints({
  endpoints: build => ({
    completeVastuUpload: build.mutation<VastuPlan, string>({
      query: planId => ({ url: `/vastu/plans/${planId}/upload-complete`, method: 'POST' }),
      transformResponse: (res: ApiEnvelope<VastuPlan>) => unwrap(res),
      invalidatesTags: (r, _e, planId) => [
        { type: 'VastuPlan', id: planId },
        ...(r ? [{ type: 'VastuProject' as const, id: r.projectId }] : []),
      ],
    }),
  }),
});

export const { useCompleteVastuUploadMutation } = completeVastuUploadApi;
