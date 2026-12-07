import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { Place } from './types';

/** GET /places?q= — birthplace search with coordinates and historical timezone. */
export const searchPlacesApi = baseApi.injectEndpoints({
  endpoints: build => ({
    searchPlaces: build.query<Place[], string>({
      query: q => ({ url: '/places', params: { q } }),
      transformResponse: (res: ApiEnvelope<Place[]>) => unwrap(res),
    }),
  }),
});

export const { useSearchPlacesQuery } = searchPlacesApi;
