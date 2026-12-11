import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { LkChart } from './types';

/** GET /astrology/profiles/:id/lal-kitab — Lal Kitab fixed-house chart and grammar facts. */
export const getLalKitabApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getLalKitab: build.query<LkChart, string>({
      query: profileId => `/astrology/profiles/${profileId}/lal-kitab`,
      transformResponse: (res: ApiEnvelope<LkChart>) => unwrap(res),
      providesTags: (_r, _e, id) => [{ type: 'Kundali', id: `${id}-lal-kitab` }],
      // Birth data never changes — keep it for the whole session.
      keepUnusedDataFor: 3600,
    }),
  }),
});

export const { useGetLalKitabQuery } = getLalKitabApi;
