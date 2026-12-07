import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { BirthProfile, CreateBirthProfileRequest } from './types';

/** POST /astrology/profiles — saves birth details; the kundali is computed once and cached. */
export const createBirthProfileApi = baseApi.injectEndpoints({
  endpoints: build => ({
    createBirthProfile: build.mutation<BirthProfile, CreateBirthProfileRequest>(
      {
        query: body => ({ url: '/astrology/profiles', method: 'POST', body }),
        transformResponse: (res: ApiEnvelope<BirthProfile>) => unwrap(res),
        invalidatesTags: [{ type: 'BirthProfile', id: 'LIST' }, 'Reports'],
      },
    ),
  }),
});

export const { useCreateBirthProfileMutation } = createBirthProfileApi;
