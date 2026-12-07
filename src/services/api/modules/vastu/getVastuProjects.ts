import { baseApi } from '../../baseApi';
import { ApiEnvelope, Page, PageArgs, unwrapPage } from '../../types';
import { VastuProject } from './types';

/** GET /vastu/projects — the user's properties. */
export const getVastuProjectsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getVastuProjects: build.query<Page<VastuProject>, PageArgs | void>({
      query: args => ({ url: '/vastu/projects', params: { page: args?.page ?? 1, limit: args?.limit ?? 20 } }),
      transformResponse: (res: ApiEnvelope<VastuProject[]>) => unwrapPage(res),
      providesTags: result => [
        { type: 'VastuProject', id: 'LIST' },
        ...(result?.items.map(p => ({ type: 'VastuProject' as const, id: p.id })) ?? []),
      ],
    }),
  }),
});

export const { useGetVastuProjectsQuery } = getVastuProjectsApi;
