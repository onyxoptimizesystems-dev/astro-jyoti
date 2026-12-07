import { setUser } from '@/redux/slices/authSlice';
import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { User } from './types';

/** GET /auth/me — the signed-in user (also keeps the auth slice in sync). */
export const getMeApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getMe: build.query<User, void>({
      query: () => '/auth/me',
      transformResponse: (res: ApiEnvelope<User>) => unwrap(res),
      providesTags: ['Me'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data));
        } catch {
          // handled by the screen / 401 logout
        }
      },
    }),
  }),
});

export const { useGetMeQuery } = getMeApi;
