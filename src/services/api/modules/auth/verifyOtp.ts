import { setCredentials } from '@/redux/slices/authSlice';
import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { AuthSession, VerifyOtpRequest } from './types';

/** POST /auth/otp/verify — exchanges the code for an access token and stores the session. */
export const verifyOtpApi = baseApi.injectEndpoints({
  endpoints: build => ({
    verifyOtp: build.mutation<AuthSession, VerifyOtpRequest>({
      query: body => ({ url: '/auth/otp/verify', method: 'POST', body }),
      transformResponse: (res: ApiEnvelope<AuthSession>) => unwrap(res),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(setCredentials({ token: data.accessToken, user: data.user }));
      },
    }),
  }),
});

export const { useVerifyOtpMutation } = verifyOtpApi;
