import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { Rule, UpdateRuleRequest } from './types';

/** PATCH /rules/:id — edit a rule (approved rules get a new draft version). */
export const updateRuleApi = baseApi.injectEndpoints({
  endpoints: build => ({
    updateRule: build.mutation<Rule, UpdateRuleRequest>({
      query: ({ id, ...body }) => ({ url: `/rules/${id}`, method: 'PATCH', body }),
      transformResponse: (res: ApiEnvelope<Rule>) => unwrap(res),
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Rules', id },
        { type: 'Rules', id: 'LIST' },
      ],
    }),
  }),
});

export const { useUpdateRuleMutation } = updateRuleApi;
