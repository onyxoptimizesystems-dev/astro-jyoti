import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { BirthProfile } from './types';

/** GET /astrology/profiles — saved birth details (self, family). */
export const getBirthProfilesApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getBirthProfiles: build.query<BirthProfile[], void>({
      query: () => '/astrology/profiles',
      transformResponse: (res: ApiEnvelope<BirthProfile[]>) => unwrap(res),
      providesTags: [{ type: 'BirthProfile', id: 'LIST' }],
    }),
  }),
});

export const { useGetBirthProfilesQuery } = getBirthProfilesApi;
