import { setUser } from '@/redux/slices/authSlice';
import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import type { User } from '../auth/types';
import { UpdateProfileRequest } from './types';

/** PATCH /users/me — edit name, email or language. */
export const updateProfileApi = baseApi.injectEndpoints({
  endpoints: build => ({
    updateProfile: build.mutation<User, UpdateProfileRequest>({
      query: body => ({ url: '/users/me', method: 'PATCH', body }),
      transformResponse: (res: ApiEnvelope<User>) => unwrap(res),
      invalidatesTags: ['Me', 'Home'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(setUser(data));
      },
    }),
  }),
});

export const { useUpdateProfileMutation } = updateProfileApi;
