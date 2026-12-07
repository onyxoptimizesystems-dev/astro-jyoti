import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { PalmReport, SubmitPalmScanRequest } from './types';

/** POST /palm/scans — sends on-device hand measurements and confirmed lines. */
export const submitPalmScanApi = baseApi.injectEndpoints({
  endpoints: build => ({
    submitPalmScan: build.mutation<PalmReport, SubmitPalmScanRequest>({
      query: body => ({ url: '/palm/scans', method: 'POST', body }),
      transformResponse: (res: ApiEnvelope<PalmReport>) => unwrap(res),
      invalidatesTags: [{ type: 'Palm', id: 'LIST' }, 'Reports', 'Home'],
    }),
  }),
});

export const { useSubmitPalmScanMutation } = submitPalmScanApi;
