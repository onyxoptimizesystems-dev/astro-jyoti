import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { KpTimeline } from './types';

/** GET /astrology/profiles/:id/kp/timeline?matter= — dasa periods in which a matter can happen. */
export const getKpTimelineApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getKpTimeline: build.query<
      KpTimeline,
      { profileId: string; matter: string }
    >({
      query: ({ profileId, matter }) => ({
        url: `/astrology/profiles/${profileId}/kp/timeline`,
        params: { matter },
      }),
      transformResponse: (res: ApiEnvelope<KpTimeline>) => unwrap(res),
      providesTags: (_r, _e, { profileId, matter }) => [
        { type: 'Kundali', id: `${profileId}-kp-timeline-${matter}` },
      ],
      keepUnusedDataFor: 3600,
    }),
  }),
});

export const { useGetKpTimelineQuery } = getKpTimelineApi;
