import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { CreateProjectRequest, VastuProject } from './types';

/** POST /vastu/projects — add a property. */
export const createVastuProjectApi = baseApi.injectEndpoints({
  endpoints: build => ({
    createVastuProject: build.mutation<VastuProject, CreateProjectRequest>({
      query: body => ({ url: '/vastu/projects', method: 'POST', body }),
      transformResponse: (res: ApiEnvelope<VastuProject>) => unwrap(res),
      invalidatesTags: [{ type: 'VastuProject', id: 'LIST' }],
    }),
  }),
});

export const { useCreateVastuProjectMutation } = createVastuProjectApi;
