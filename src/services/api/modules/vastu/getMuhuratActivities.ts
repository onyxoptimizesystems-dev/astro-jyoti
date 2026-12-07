import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { MuhuratActivityInfo } from './types';

/** GET /vastu/muhurat/activities — what a Vastu Muhurat can be found for. */
export const getMuhuratActivitiesApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getMuhuratActivities: build.query<MuhuratActivityInfo[], void>({
      query: () => '/vastu/muhurat/activities',
      transformResponse: (res: ApiEnvelope<MuhuratActivityInfo[]>) => unwrap(res),
      providesTags: ['VastuMuhurat'],
    }),
  }),
});

export const { useGetMuhuratActivitiesQuery } = getMuhuratActivitiesApi;
