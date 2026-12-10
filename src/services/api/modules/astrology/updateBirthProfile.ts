import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { BirthProfile, UpdateBirthProfileRequest } from './types';

/**
 * PATCH /astrology/profiles/:id — edits birth details. Every chart, transit, KP, varshphal and
 * Milan view is computed from them, so all 'Kundali' entries are refetched.
 */
export const updateBirthProfileApi = baseApi.injectEndpoints({
  endpoints: build => ({
    updateBirthProfile: build.mutation<BirthProfile, UpdateBirthProfileRequest>(
      {
        query: ({ id, ...body }) => ({
          url: `/astrology/profiles/${id}`,
          method: 'PATCH',
          body,
        }),
        transformResponse: (res: ApiEnvelope<BirthProfile>) => unwrap(res),
        invalidatesTags: [
          { type: 'BirthProfile', id: 'LIST' },
          'Kundali',
          'Reports',
          'Home',
        ],
      },
    ),
  }),
});

export const { useUpdateBirthProfileMutation } = updateBirthProfileApi;
