import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { TraceSetup } from './types';

/** GET /vastu/plans/:id/trace — corrected image (fresh signed URL), its mapping and the last trace. 409 until rectified. */
export const getVastuTraceApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getVastuTrace: build.query<TraceSetup, string>({
      query: planId => `/vastu/plans/${planId}/trace`,
      transformResponse: (res: ApiEnvelope<TraceSetup>) => unwrap(res),
      providesTags: (_r, _e, planId) => [{ type: 'VastuTrace', id: planId }],
    }),
  }),
});

export const { useGetVastuTraceQuery } = getVastuTraceApi;
