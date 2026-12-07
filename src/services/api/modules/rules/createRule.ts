import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { CreateRuleRequest, Rule } from './types';

/** POST /rules — create a rule (starts as draft). */
export const createRuleApi = baseApi.injectEndpoints({
  endpoints: build => ({
    createRule: build.mutation<Rule, CreateRuleRequest>({
      query: body => ({ url: '/rules', method: 'POST', body }),
      transformResponse: (res: ApiEnvelope<Rule>) => unwrap(res),
      invalidatesTags: [{ type: 'Rules', id: 'LIST' }],
    }),
  }),
});

export const { useCreateRuleMutation } = createRuleApi;
