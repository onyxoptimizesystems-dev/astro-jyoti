import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { VastuProject } from './types';

/** GET /vastu/projects/:id — a project with its floor plans. */
export const getVastuProjectApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getVastuProject: build.query<VastuProject, string>({
      query: id => `/vastu/projects/${id}`,
      transformResponse: (res: ApiEnvelope<VastuProject>) => unwrap(res),
      providesTags: (_r, _e, id) => [{ type: 'VastuProject', id }],
    }),
  }),
});

export const { useGetVastuProjectQuery } = getVastuProjectApi;
