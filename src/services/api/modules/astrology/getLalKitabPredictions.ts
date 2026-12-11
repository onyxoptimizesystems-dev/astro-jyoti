import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { LkPredictions } from './types';

/** GET /astrology/profiles/:id/lal-kitab/predictions — Lal Kitab readings (EN/HI, page-cited). */
export const getLalKitabPredictionsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getLalKitabPredictions: build.query<LkPredictions, string>({
      query: profileId => `/astrology/profiles/${profileId}/lal-kitab/predictions`,
      transformResponse: (res: ApiEnvelope<LkPredictions>) => unwrap(res),
      providesTags: (_r, _e, id) => [{ type: 'Kundali', id: `${id}-lal-kitab-predictions` }],
      // Birth data never changes — keep it for the whole session.
      keepUnusedDataFor: 3600,
    }),
  }),
});

export const { useGetLalKitabPredictionsQuery } = getLalKitabPredictionsApi;
