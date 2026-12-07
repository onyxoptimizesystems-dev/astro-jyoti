import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { SendOtpRequest, SendOtpResponse } from './types';

/** POST /auth/otp/send — texts a 6-digit code to the phone number. */
export const sendOtpApi = baseApi.injectEndpoints({
  endpoints: build => ({
    sendOtp: build.mutation<SendOtpResponse, SendOtpRequest>({
      query: body => ({ url: '/auth/otp/send', method: 'POST', body }),
      transformResponse: (res: ApiEnvelope<SendOtpResponse>) => unwrap(res),
    }),
  }),
});

export const { useSendOtpMutation } = sendOtpApi;
