import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';

/**
 * DELETE /astrology/profiles/:id — removes the profile for good. Its cached chart is left to
 * expire (refetching it now would only 404 on the screen being closed).
 */
export const deleteBirthProfileApi = baseApi.injectEndpoints({
  endpoints: build => ({
    deleteBirthProfile: build.mutation<{ deleted: true }, string>({
      query: id => ({ url: `/astrology/profiles/${id}`, method: 'DELETE' }),
      transformResponse: (res: ApiEnvelope<{ deleted: true }>) => unwrap(res),
      invalidatesTags: [
        { type: 'BirthProfile', id: 'LIST' },
        'Reports',
        'Home',
      ],
    }),
  }),
});

export const { useDeleteBirthProfileMutation } = deleteBirthProfileApi;
