import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { AppNotification } from './types';

/** GET /notifications — report-ready alerts, offers and reminders. */
export const getNotificationsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getNotifications: build.query<AppNotification[], void>({
      query: () => '/notifications',
      transformResponse: (res: ApiEnvelope<AppNotification[]>) => unwrap(res),
      providesTags: ['Notifications'],
    }),
  }),
});

export const { useGetNotificationsQuery } = getNotificationsApi;
