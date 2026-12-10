import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { KpPromises } from './types';

/** GET /astrology/profiles/:id/kp/promises — whether each life matter is promised, with reasons. */
export const getKpPromisesApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getKpPromises: build.query<KpPromises, string>({
      query: profileId => `/astrology/profiles/${profileId}/kp/promises`,
      transformResponse: (res: ApiEnvelope<KpPromises>) => unwrap(res),
      providesTags: (_r, _e, id) => [
        { type: 'Kundali', id: `${id}-kp-promises` },
      ],
      keepUnusedDataFor: 3600,
    }),
  }),
});

export const { useGetKpPromisesQuery } = getKpPromisesApi;
