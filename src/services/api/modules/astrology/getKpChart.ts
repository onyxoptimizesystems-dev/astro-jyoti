import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { KpChart } from './types';

/** GET /astrology/profiles/:id/kp — Placidus cusps, KP lords and significators. */
export const getKpChartApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getKpChart: build.query<KpChart, string>({
      query: profileId => `/astrology/profiles/${profileId}/kp`,
      transformResponse: (res: ApiEnvelope<KpChart>) => unwrap(res),
      providesTags: (_r, _e, id) => [{ type: 'Kundali', id: `${id}-kp` }],
      // Birth data never changes — keep it for the whole session.
      keepUnusedDataFor: 3600,
    }),
  }),
});

export const { useGetKpChartQuery } = getKpChartApi;
