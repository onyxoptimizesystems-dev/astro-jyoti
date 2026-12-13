import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { LkLife } from './types';

/** GET /astrology/profiles/:id/lal-kitab/life — Lal Kitab combinations and life areas (EN/HI, page-cited). */
export const getLalKitabLifeApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getLalKitabLife: build.query<LkLife, string>({
      query: profileId => `/astrology/profiles/${profileId}/lal-kitab/life`,
      transformResponse: (res: ApiEnvelope<LkLife>) => unwrap(res),
      providesTags: (_r, _e, id) => [
        { type: 'Kundali', id: `${id}-lal-kitab-life` },
      ],
      // Birth data never changes — keep it for the whole session.
      keepUnusedDataFor: 3600,
    }),
  }),
});

export const { useGetLalKitabLifeQuery } = getLalKitabLifeApi;
