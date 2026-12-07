import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { TraceSuggestResponse } from './types';

/**
 * POST /vastu/plans/:id/trace/suggest — AI (Claude vision, via the backend) proposes
 * rooms, fixtures, entrance and north. Nothing is saved; cached per corrected image
 * unless `refresh` is true (which costs a new AI call).
 */
export const suggestVastuTraceApi = baseApi.injectEndpoints({
  endpoints: build => ({
    suggestVastuTrace: build.mutation<TraceSuggestResponse, { planId: string; refresh?: boolean }>({
      query: ({ planId, refresh }) => ({
        url: `/vastu/plans/${planId}/trace/suggest`,
        method: 'POST',
        body: refresh ? { refresh: true } : {},
      }),
      transformResponse: (res: ApiEnvelope<TraceSuggestResponse>) => unwrap(res),
    }),
  }),
});

export const { useSuggestVastuTraceMutation } = suggestVastuTraceApi;
