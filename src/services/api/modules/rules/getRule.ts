import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { Rule } from './types';

/** GET /rules/:id — one rule (admin / expert). */
export const getRuleApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getRule: build.query<Rule, string>({
      query: id => `/rules/${id}`,
      transformResponse: (res: ApiEnvelope<Rule>) => unwrap(res),
      providesTags: (_r, _e, id) => [{ type: 'Rules', id }],
    }),
  }),
});

export const { useGetRuleQuery } = getRuleApi;
