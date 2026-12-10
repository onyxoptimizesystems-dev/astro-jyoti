import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { BirthProfile } from './types';

/** POST /astrology/profiles/:id/self — marks the user's own chart (shown on Home). */
export const setSelfProfileApi = baseApi.injectEndpoints({
  endpoints: build => ({
    setSelfProfile: build.mutation<BirthProfile, string>({
      query: id => ({ url: `/astrology/profiles/${id}/self`, method: 'POST' }),
      transformResponse: (res: ApiEnvelope<BirthProfile>) => unwrap(res),
      invalidatesTags: [{ type: 'BirthProfile', id: 'LIST' }],
    }),
  }),
});

export const { useSetSelfProfileMutation } = setSelfProfileApi;
