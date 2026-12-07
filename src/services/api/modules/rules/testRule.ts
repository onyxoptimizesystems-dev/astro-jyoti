import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { TestRuleRequest, TestRuleResponse } from './types';

/** POST /rules/test — test a JSON-Logic condition against sample facts. */
export const testRuleApi = baseApi.injectEndpoints({
  endpoints: build => ({
    testRule: build.mutation<TestRuleResponse, TestRuleRequest>({
      query: body => ({ url: '/rules/test', method: 'POST', body }),
      transformResponse: (res: ApiEnvelope<TestRuleResponse>) => unwrap(res),
    }),
  }),
});

export const { useTestRuleMutation } = testRuleApi;
