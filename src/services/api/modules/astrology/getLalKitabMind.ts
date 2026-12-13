import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { LkMind } from './types';

/** GET /astrology/profiles/:id/lal-kitab/mind — Lal Kitab mind profile from the brain houses (EN/HI, AS p353–355). */
export const getLalKitabMindApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getLalKitabMind: build.query<LkMind, string>({
      query: profileId => `/astrology/profiles/${profileId}/lal-kitab/mind`,
      transformResponse: (res: ApiEnvelope<LkMind>) => unwrap(res),
      providesTags: (_r, _e, profileId) => [
        { type: 'Kundali', id: `${profileId}-lal-kitab-mind` },
      ],
      keepUnusedDataFor: 600,
    }),
  }),
});

export const { useGetLalKitabMindQuery } = getLalKitabMindApi;
