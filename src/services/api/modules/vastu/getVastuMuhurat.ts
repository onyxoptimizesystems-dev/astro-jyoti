import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { MuhuratQuery, MuhuratResult } from './types';

/** GET /vastu/muhurat — day-by-day Muhurat verdicts for one activity, place and range. */
export const getVastuMuhuratApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getVastuMuhurat: build.query<MuhuratResult, MuhuratQuery>({
      // Drop unset fields so neither the API nor the mock sees "undefined".
      query: params => ({
        url: '/vastu/muhurat',
        params: Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined)),
      }),
      transformResponse: (res: ApiEnvelope<MuhuratResult>) => unwrap(res),
      providesTags: ['VastuMuhurat'],
    }),
  }),
});

export const { useGetVastuMuhuratQuery } = getVastuMuhuratApi;
