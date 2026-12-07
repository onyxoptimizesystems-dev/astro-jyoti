import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { HomeFeed } from './types';

/** GET /home — everything the Home tab shows in one request. */
export const getHomeFeedApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getHomeFeed: build.query<HomeFeed, void>({
      query: () => '/home',
      transformResponse: (res: ApiEnvelope<HomeFeed>) => unwrap(res),
      providesTags: ['Home', 'Reports'],
    }),
  }),
});

export const { useGetHomeFeedQuery } = getHomeFeedApi;
