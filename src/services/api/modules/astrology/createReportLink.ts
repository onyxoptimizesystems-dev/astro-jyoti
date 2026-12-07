import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { ReportLink } from './types';

/** POST /astrology/profiles/:id/report-link — a signed 10-minute link to the kundali PDF. */
export const createReportLinkApi = baseApi.injectEndpoints({
  endpoints: build => ({
    createReportLink: build.mutation<ReportLink, string>({
      query: profileId => ({
        url: `/astrology/profiles/${profileId}/report-link`,
        method: 'POST',
      }),
      transformResponse: (res: ApiEnvelope<ReportLink>) => unwrap(res),
    }),
  }),
});

export const { useCreateReportLinkMutation } = createReportLinkApi;
