import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { KpHorary } from './types';

export interface GetKpHoraryArgs {
  /** Number 1–249 the querent gave. */
  number: number;
  /** Topic key from kp-horary-options.json. */
  topic: string;
  /** Whose question; omit for self. */
  relation?: string;
  /** Device location, where the question is judged; omit for Jaipur. */
  latitude?: number;
  longitude?: number;
}

/**
 * GET /astrology/kp/horary?number=&topic=&relation=&latitude=&longitude= — KP horary answer from a
 * number 1–249, judged here and now (public). Nothing is stored.
 */
export const getKpHoraryApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getKpHorary: build.query<KpHorary, GetKpHoraryArgs>({
      query: params => ({ url: '/astrology/kp/horary', params }),
      transformResponse: (res: ApiEnvelope<KpHorary>) => unwrap(res),
      // A horary chart is "now": the same number later is a different chart.
      keepUnusedDataFor: 60,
    }),
  }),
});

export const { useGetKpHoraryQuery } = getKpHoraryApi;
