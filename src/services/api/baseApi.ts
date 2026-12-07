import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { config } from '@/utils/config';
import { logout } from '@/redux/slices/authSlice';
import { mockBaseQuery } from '../mocks/mockBaseQuery';
import { devNetworkBaseQuery } from './devNetworkBaseQuery';

/** Cache tags — mutations invalidate these so lists refresh automatically. */
export const TAGS = [
  'Me',
  'Home',
  'Reports',
  'Notifications',
  'Plans',
  'VastuProject',
  'VastuPlan',
  'VastuAnalysis',
  'VastuKnowledge',
  'VastuMuhurat',
  'VastuTrace',
  'VastuReference',
  'Rules',
  'Health',
  'Prashna',
  'Samudrik',
  'Palm',
  'BirthProfile',
  'Kundali',
] as const;

const rawBaseQuery = fetchBaseQuery({
  baseUrl: config.apiBaseUrl,
  timeout: config.requestTimeoutMs,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as { auth: { token: string | null } }).auth.token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    headers.set('Accept', 'application/json');
    return headers;
  },
});

/** Real network + automatic logout when the token is rejected. */
const networkBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  if (result.error?.status === 401) api.dispatch(logout());
  return result;
};

const urlOf = (args: string | FetchArgs) => (typeof args === 'string' ? args : args.url);

/**
 * Mocks for everything except `config.liveApiPaths`, which go to the local backend with the
 * development token (and never log the mock session out on a 401).
 */
const devHybridBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = (
  args,
  api,
  extraOptions,
) =>
  config.liveApiPaths.some(p => urlOf(args).startsWith(p))
    ? devNetworkBaseQuery(args, api, extraOptions)
    : mockBaseQuery(args, api, extraOptions);

/**
 * One API slice for the whole app. Each module adds its endpoints from its own
 * files with `baseApi.injectEndpoints` (see services/api/modules/*).
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: !config.useMocks ? networkBaseQuery : __DEV__ ? devHybridBaseQuery : mockBaseQuery,
  tagTypes: TAGS,
  keepUnusedDataFor: 120,
  refetchOnReconnect: true,
  endpoints: () => ({}),
});
