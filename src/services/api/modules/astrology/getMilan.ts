import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { Milan, MilanArgs } from './types';

/** GET /astrology/milan?boyProfileId=&girlProfileId= — Ashtakoota 36-guna match of two profiles. */
export const getMilanApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getMilan: build.query<Milan, MilanArgs>({
      query: params => ({ url: '/astrology/milan', params }),
      transformResponse: (res: ApiEnvelope<Milan>) => unwrap(res),
      providesTags: (_r, _e, { boyProfileId, girlProfileId }) => [
        { type: 'Kundali', id: `milan-${boyProfileId}-${girlProfileId}` },
      ],
    }),
  }),
});

export const { useGetMilanQuery } = getMilanApi;
