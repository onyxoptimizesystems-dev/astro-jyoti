import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { AnalysisPreview, PreviewAnalysisRequest } from './types';

/** POST /vastu/analyses/preview — free score preview of a plan model (nothing saved, no details). */
export const previewVastuAnalysisApi = baseApi.injectEndpoints({
  endpoints: build => ({
    previewVastuAnalysis: build.mutation<AnalysisPreview, PreviewAnalysisRequest>({
      query: body => ({ url: '/vastu/analyses/preview', method: 'POST', body }),
      transformResponse: (res: ApiEnvelope<AnalysisPreview>) => unwrap(res),
    }),
  }),
});

export const { usePreviewVastuAnalysisMutation } = previewVastuAnalysisApi;
