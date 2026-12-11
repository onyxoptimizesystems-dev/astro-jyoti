import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { LkRemedies } from './types';

/** GET /astrology/profiles/:id/lal-kitab/remedies — Lal Kitab remedies chosen for the chart (EN/HI, page-cited). */
export const getLalKitabRemediesApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getLalKitabRemedies: build.query<LkRemedies, string>({
      query: profileId => `/astrology/profiles/${profileId}/lal-kitab/remedies`,
      transformResponse: (res: ApiEnvelope<LkRemedies>) => unwrap(res),
      providesTags: (_r, _e, id) => [
        { type: 'Kundali', id: `${id}-lal-kitab-remedies` },
      ],
      // Birth data never changes — keep it for the whole session.
      keepUnusedDataFor: 3600,
    }),
  }),
});

export const { useGetLalKitabRemediesQuery } = getLalKitabRemediesApi;
