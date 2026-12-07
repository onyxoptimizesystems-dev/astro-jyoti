import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { DailyPanchang } from './types';

export interface GetDailyPanchangArgs {
  /** YYYY-MM-DD at the place; omit for today there. */
  date?: string;
  /** GeoNames id; omit for Jaipur. */
  placeId?: string;
}

/** GET /astrology/panchang?date=&placeId= — the day's panchang at sunrise, with Rahu Kaal (public). */
export const getDailyPanchangApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getDailyPanchang: build.query<DailyPanchang, GetDailyPanchangArgs | void>({
      query: args => ({
        url: '/astrology/panchang',
        params: args ?? undefined,
      }),
      transformResponse: (res: ApiEnvelope<DailyPanchang>) => unwrap(res),
    }),
  }),
});

export const { useGetDailyPanchangQuery } = getDailyPanchangApi;
