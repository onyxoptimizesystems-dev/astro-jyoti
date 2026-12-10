import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { Kundali } from './types';

/** GET /astrology/profiles/:id/kundali — D1 chart, planets, dasha, doshas, predictions. */
export const getKundaliApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getKundali: build.query<Kundali, string>({
      query: profileId => `/astrology/profiles/${profileId}/kundali`,
      transformResponse: (res: ApiEnvelope<Kundali>) => unwrap(res),
      providesTags: (_r, _e, id) => [{ type: 'Kundali', id }],
      // A kundali changes only when its profile is edited (that refetches it): keep it an hour.
      keepUnusedDataFor: 3600,
    }),
  }),
});

export const { useGetKundaliQuery } = getKundaliApi;
