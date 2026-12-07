import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { Transit } from './types';

export interface GetTransitArgs {
  profileId: string;
  /** YYYY-MM-DD; omit for right now. */
  date?: string;
}

/** GET /astrology/profiles/:id/transit?date= — Gochar: grahas in houses from the natal lagna and Moon. */
export const getTransitApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getTransit: build.query<Transit, GetTransitArgs>({
      query: ({ profileId, date }) => ({
        url: `/astrology/profiles/${profileId}/transit`,
        params: date ? { date } : undefined,
      }),
      transformResponse: (res: ApiEnvelope<Transit>) => unwrap(res),
      providesTags: (_r, _e, { profileId }) => [
        { type: 'Kundali', id: `${profileId}-transit` },
      ],
    }),
  }),
});

export const { useGetTransitQuery } = getTransitApi;
