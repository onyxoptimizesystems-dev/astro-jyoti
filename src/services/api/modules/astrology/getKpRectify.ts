import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { KpRectification } from './types';

export interface GetKpRectifyArgs {
  profileId: string;
  /** Minutes either side of the saved birth time (5–120; server default 30). */
  windowMinutes?: number;
  /** Device location, where the question is judged; omit for the birthplace. */
  latitude?: number;
  longitude?: number;
}

/**
 * GET /astrology/profiles/:id/kp/rectify?windowMinutes=&latitude=&longitude= — birth times near
 * the saved one whose lagna lords fit the Ruling Planets now. Suggests only; saves nothing.
 */
export const getKpRectifyApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getKpRectify: build.query<KpRectification, GetKpRectifyArgs>({
      query: ({ profileId, ...params }) => ({
        url: `/astrology/profiles/${profileId}/kp/rectify`,
        params,
      }),
      transformResponse: (res: ApiEnvelope<KpRectification>) => unwrap(res),
      providesTags: (_r, _e, { profileId }) => [
        { type: 'Kundali', id: `${profileId}-kp-rectify` },
      ],
      // Judged "now": the Ruling Planets move within minutes.
      keepUnusedDataFor: 60,
    }),
  }),
});

export const { useGetKpRectifyQuery } = getKpRectifyApi;
