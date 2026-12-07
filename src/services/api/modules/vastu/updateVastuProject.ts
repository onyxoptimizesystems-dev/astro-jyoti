import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { UpdateProjectRequest, VastuProject } from './types';

/** PATCH /vastu/projects/:id — edit a property (name, address, plot size). */
export const updateVastuProjectApi = baseApi.injectEndpoints({
  endpoints: build => ({
    updateVastuProject: build.mutation<VastuProject, UpdateProjectRequest>({
      query: ({ id, ...body }) => ({ url: `/vastu/projects/${id}`, method: 'PATCH', body }),
      transformResponse: (res: ApiEnvelope<VastuProject>) => unwrap(res),
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'VastuProject', id },
        { type: 'VastuProject', id: 'LIST' },
      ],
    }),
  }),
});

export const { useUpdateVastuProjectMutation } = updateVastuProjectApi;
