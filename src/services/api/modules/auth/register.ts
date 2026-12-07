import { setUser } from '@/redux/slices/authSlice';
import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { RegisterRequest, User } from './types';

/** POST /auth/register — completes the profile of a first-time user. */
export const registerApi = baseApi.injectEndpoints({
  endpoints: build => ({
    register: build.mutation<User, RegisterRequest>({
      query: body => ({ url: '/auth/register', method: 'POST', body }),
      transformResponse: (res: ApiEnvelope<User>) => unwrap(res),
      invalidatesTags: ['Me'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(setUser(data));
      },
    }),
  }),
});

export const { useRegisterMutation } = registerApi;
