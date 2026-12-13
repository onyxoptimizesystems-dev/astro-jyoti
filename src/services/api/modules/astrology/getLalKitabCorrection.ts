import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { GrahaCode, LkCorrection, LkCorrectionArgs } from './types';

/** GET /astrology/profiles/:id/lal-kitab/correction?life=&marks=&line= — Lal Kitab chart check against life and palm answers (EN/HI, page-cited). */
export const getLalKitabCorrectionApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getLalKitabCorrection: build.query<LkCorrection, LkCorrectionArgs>({
      query: ({ profileId, life, marks, line }) => {
        const lifeParam = (Object.keys(life) as GrahaCode[])
          .filter(g => life[g])
          .map(g => `${g}:${life[g]}`)
          .join(',');
        return {
          url: `/astrology/profiles/${profileId}/lal-kitab/correction`,
          params: {
            ...(lifeParam ? { life: lifeParam } : {}),
            ...(marks.length ? { marks: marks.join(',') } : {}),
            ...(line ? { line } : {}),
          },
        };
      },
      transformResponse: (res: ApiEnvelope<LkCorrection>) => unwrap(res),
      providesTags: (_r, _e, { profileId }) => [
        { type: 'Kundali', id: `${profileId}-lal-kitab-correction` },
      ],
      keepUnusedDataFor: 600,
    }),
  }),
});

export const { useGetLalKitabCorrectionQuery } = getLalKitabCorrectionApi;
