import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { PricingCatalog } from './types';

/** GET /billing/catalog — Plus plans, per-report prices and the free tier. */
export const getPricingApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getPricing: build.query<PricingCatalog, void>({
      query: () => '/billing/catalog',
      transformResponse: (res: ApiEnvelope<PricingCatalog>) => unwrap(res),
      providesTags: ['Plans'],
    }),
  }),
});

export const { useGetPricingQuery } = getPricingApi;
