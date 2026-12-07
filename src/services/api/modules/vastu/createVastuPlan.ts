import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { CreatePlanRequest, CreatePlanResponse } from './types';

/**
 * POST /vastu/projects/:projectId/plans — add a floor plan. With a file, the
 * response carries a signed S3 URL; the app PUTs the file there, then calls
 * upload-complete (see completeVastuUpload).
 */
export const createVastuPlanApi = baseApi.injectEndpoints({
  endpoints: build => ({
    createVastuPlan: build.mutation<CreatePlanResponse, CreatePlanRequest>({
      query: ({ projectId, ...body }) => ({
        url: `/vastu/projects/${projectId}/plans`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiEnvelope<CreatePlanResponse>) => unwrap(res),
      invalidatesTags: (_r, _e, { projectId }) => [{ type: 'VastuProject', id: projectId }],
    }),
  }),
});

export const { useCreateVastuPlanMutation } = createVastuPlanApi;
