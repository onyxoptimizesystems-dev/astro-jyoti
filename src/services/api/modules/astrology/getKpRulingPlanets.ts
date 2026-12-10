import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { KpRulingPlanets } from './types';

export interface GetKpRulingPlanetsArgs {
  /** Device location; wins over placeId. */
  latitude?: number;
  longitude?: number;
  /** GeoNames id; omit (with no location) for Jaipur. */
  placeId?: string;
  /** Local YYYY-MM-DDTHH:mm at the place; omit for now. */
  at?: string;
}

/** GET /astrology/kp/ruling-planets?latitude=&longitude=&placeId=&at= — KP Ruling Planets now (public). */
export const getKpRulingPlanetsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getKpRulingPlanets: build.query<
      KpRulingPlanets,
      GetKpRulingPlanetsArgs | void
    >({
      query: args => ({
        url: '/astrology/kp/ruling-planets',
        params: args ?? undefined,
      }),
      transformResponse: (res: ApiEnvelope<KpRulingPlanets>) => unwrap(res),
      // "Now" goes stale quickly: the lagna moves a sub in minutes.
      keepUnusedDataFor: 60,
    }),
  }),
});

export const { useGetKpRulingPlanetsQuery } = getKpRulingPlanetsApi;
