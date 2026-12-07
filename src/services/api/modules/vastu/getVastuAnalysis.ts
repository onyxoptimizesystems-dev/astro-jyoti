import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { VastuAnalysis } from './types';

/** GET /vastu/analyses/:id — status, score, defects with remedies, input model for the map. */
export const getVastuAnalysisApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getVastuAnalysis: build.query<VastuAnalysis, string>({
      query: id => `/vastu/analyses/${id}`,
      transformResponse: (res: ApiEnvelope<VastuAnalysis>) => unwrap(res),
      providesTags: (_r, _e, id) => [{ type: 'VastuAnalysis', id }],
    }),
  }),
});

export const { useGetVastuAnalysisQuery } = getVastuAnalysisApi;
