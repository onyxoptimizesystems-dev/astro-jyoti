import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { ReportLang, ReportLink } from './types';

/** POST /astrology/profiles/:id/report-link?lang= — a signed 10-minute link to the kundali PDF. */
export const createReportLinkApi = baseApi.injectEndpoints({
  endpoints: build => ({
    createReportLink: build.mutation<
      ReportLink,
      { profileId: string; lang: ReportLang }
    >({
      query: ({ profileId, lang }) => ({
        url: `/astrology/profiles/${profileId}/report-link`,
        method: 'POST',
        params: { lang },
      }),
      transformResponse: (res: ApiEnvelope<ReportLink>) => unwrap(res),
    }),
  }),
});

export const { useCreateReportLinkMutation } = createReportLinkApi;
