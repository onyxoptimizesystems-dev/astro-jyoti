import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { AskPrashnaRequest, PrashnaAnswer } from './types';

/** POST /prashna/questions — casts the Prashna chart for this exact moment. */
export const askPrashnaApi = baseApi.injectEndpoints({
  endpoints: build => ({
    askPrashna: build.mutation<PrashnaAnswer, AskPrashnaRequest>({
      query: body => ({ url: '/prashna/questions', method: 'POST', body }),
      transformResponse: (res: ApiEnvelope<PrashnaAnswer>) => unwrap(res),
      invalidatesTags: [{ type: 'Prashna', id: 'LIST' }, 'Reports', 'Home'],
    }),
  }),
});

export const { useAskPrashnaMutation } = askPrashnaApi;
