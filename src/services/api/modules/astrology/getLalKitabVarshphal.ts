import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { LkVarshphal, LkVarshphalArgs } from './types';

/** GET /astrology/profiles/:id/lal-kitab/varshphal?age= — Lal Kitab yearly chart for a year of life (EN/HI, page-cited). */
export const getLalKitabVarshphalApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getLalKitabVarshphal: build.query<LkVarshphal, LkVarshphalArgs>({
      query: ({ profileId, age }) => ({
        url: `/astrology/profiles/${profileId}/lal-kitab/varshphal`,
        params: age ? { age } : undefined,
      }),
      transformResponse: (res: ApiEnvelope<LkVarshphal>) => unwrap(res),
      providesTags: (_r, _e, { profileId, age }) => [
        {
          type: 'Kundali',
          id: `${profileId}-lal-kitab-varshphal-${age ?? 'now'}`,
        },
      ],
      keepUnusedDataFor: 3600,
    }),
  }),
});

export const { useGetLalKitabVarshphalQuery } = getLalKitabVarshphalApi;
