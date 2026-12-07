import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { ReviewRuleRequest, Rule } from './types';

/** POST /rules/:id/review — approve, reject or archive a rule. */
export const reviewRuleApi = baseApi.injectEndpoints({
  endpoints: build => ({
    reviewRule: build.mutation<Rule, ReviewRuleRequest>({
      query: ({ id, status }) => ({ url: `/rules/${id}/review`, method: 'POST', body: { status } }),
      transformResponse: (res: ApiEnvelope<Rule>) => unwrap(res),
      // Approving archives the code's other approved version too, so refresh every rule.
      invalidatesTags: (_r, _e, { id, status }) =>
        status === 'approved' ? ['Rules'] : [{ type: 'Rules', id }, { type: 'Rules', id: 'LIST' }],
    }),
  }),
});

export const { useReviewRuleMutation } = reviewRuleApi;
