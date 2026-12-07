import { logout } from '@/redux/slices/authSlice';
import { baseApi } from '../../baseApi';

/** POST /auth/logout — revokes the token on the server, then clears the local session. */
export const logoutApi = baseApi.injectEndpoints({
  endpoints: build => ({
    logout: build.mutation<void, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          // Sign out locally even if the server call fails.
          dispatch(logout());
        }
      },
    }),
  }),
});

export const { useLogoutMutation } = logoutApi;
