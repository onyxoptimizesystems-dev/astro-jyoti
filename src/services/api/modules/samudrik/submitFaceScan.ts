import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { SamudrikReport, SubmitFaceScanRequest } from './types';

/** POST /samudrik/scans — sends on-device measurements, returns the (processing) report. */
export const submitFaceScanApi = baseApi.injectEndpoints({
  endpoints: build => ({
    submitFaceScan: build.mutation<SamudrikReport, SubmitFaceScanRequest>({
      query: body => ({ url: '/samudrik/scans', method: 'POST', body }),
      transformResponse: (res: ApiEnvelope<SamudrikReport>) => unwrap(res),
      invalidatesTags: [{ type: 'Samudrik', id: 'LIST' }, 'Reports', 'Home'],
    }),
  }),
});

export const { useSubmitFaceScanMutation } = submitFaceScanApi;
