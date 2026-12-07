import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { Varshphal } from './types';

export interface GetVarshphalArgs {
  profileId: string;
  /** Year of the solar return; omit for the running year. */
  year?: number;
}

/** GET /astrology/profiles/:id/varshphal?year= — Tajika annual chart, Muntha, office-bearers. */
export const getVarshphalApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getVarshphal: build.query<Varshphal, GetVarshphalArgs>({
      query: ({ profileId, year }) => ({
        url: `/astrology/profiles/${profileId}/varshphal`,
        params: year ? { year } : undefined,
      }),
      transformResponse: (res: ApiEnvelope<Varshphal>) => unwrap(res),
      providesTags: (_r, _e, { profileId, year }) => [
        { type: 'Kundali', id: `${profileId}-varshphal-${year ?? 'now'}` },
      ],
    }),
  }),
});

export const { useGetVarshphalQuery } = getVarshphalApi;
