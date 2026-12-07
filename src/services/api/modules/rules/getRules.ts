import { baseApi } from '../../baseApi';
import { ApiEnvelope, Page, unwrapPage } from '../../types';
import { ListRulesQuery, Rule } from './types';

/** GET /rules — rule review queue (admin / expert), filter by module, status, scope. */
export const getRulesApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getRules: build.query<Page<Rule>, ListRulesQuery | void>({
      query: args => ({ url: '/rules', params: { page: 1, limit: 20, ...(args ?? {}) } }),
      transformResponse: (res: ApiEnvelope<Rule[]>) => unwrapPage(res),
      providesTags: result => [
        { type: 'Rules', id: 'LIST' },
        ...(result?.items.map(r => ({ type: 'Rules' as const, id: r.id })) ?? []),
      ],
    }),
  }),
});

export const { useGetRulesQuery } = getRulesApi;
