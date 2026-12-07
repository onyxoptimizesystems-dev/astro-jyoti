import { baseApi } from '../../baseApi';

/** DELETE /vastu/projects/:id — remove a property with all its floor plans (204, no body). */
export const deleteVastuProjectApi = baseApi.injectEndpoints({
  endpoints: build => ({
    deleteVastuProject: build.mutation<void, string>({
      query: id => ({ url: `/vastu/projects/${id}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, id) => [
        { type: 'VastuProject', id },
        { type: 'VastuProject', id: 'LIST' },
        'Reports',
      ],
    }),
  }),
});

export const { useDeleteVastuProjectMutation } = deleteVastuProjectApi;
