import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { config } from '@/utils/config';
import { DEV_API_TOKEN } from '@/utils/devToken';

const rawDevQuery = fetchBaseQuery({
  baseUrl: config.apiBaseUrl,
  timeout: config.requestTimeoutMs,
  prepareHeaders: headers => {
    if (DEV_API_TOKEN) headers.set('Authorization', `Bearer ${DEV_API_TOKEN}`);
    headers.set('Accept', 'application/json');
    return headers;
  },
});

/**
 * Development only: calls the local astro-backend with the dev token while the app's own
 * login is still mocked. Errors say what to run instead of logging the user out.
 */
export const devNetworkBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  if (!DEV_API_TOKEN) {
    return { error: { status: 'CUSTOM_ERROR', error: 'No dev token: run `npm run token:app` in astro-backend' } };
  }
  const result = await rawDevQuery(args, api, extraOptions);
  if (result.error?.status === 401) {
    return { error: { status: 401, data: { message: 'Dev token expired: run `npm run token:app` in astro-backend' } } };
  }
  if (result.error?.status === 'FETCH_ERROR') {
    return { error: { status: 'CUSTOM_ERROR', error: 'Backend not running: `npm run start:dev` in astro-backend' } };
  }
  return result;
};
