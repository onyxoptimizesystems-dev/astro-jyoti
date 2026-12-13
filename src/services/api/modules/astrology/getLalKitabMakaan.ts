import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { LkMakaan, LkMakaanArgs } from './types';

/** GET /astrology/profiles/:id/lal-kitab/makaan?door=&corners=&shape=&beams=&rooms=&signs= — Lal Kitab house reading (EN/HI, page-cited). */
export const getLalKitabMakaanApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getLalKitabMakaan: build.query<LkMakaan, LkMakaanArgs>({
      query: ({ profileId, door, corners, shape, beams, rooms, signs }) => ({
        url: `/astrology/profiles/${profileId}/lal-kitab/makaan`,
        params: {
          ...(door ? { door } : {}),
          ...(corners ? { corners } : {}),
          ...(shape && shape !== 'regular' ? { shape } : {}),
          ...(beams ? { beams } : {}),
          ...(rooms?.length
            ? { rooms: rooms.map(r => `${r.length}x${r.width}`).join(',') }
            : {}),
          ...(signs?.length ? { signs: signs.join(',') } : {}),
        },
      }),
      transformResponse: (res: ApiEnvelope<LkMakaan>) => unwrap(res),
      providesTags: (_r, _e, { profileId }) => [
        { type: 'Kundali', id: `${profileId}-lal-kitab-makaan` },
      ],
      keepUnusedDataFor: 600,
    }),
  }),
});

export const { useGetLalKitabMakaanQuery } = getLalKitabMakaanApi;
