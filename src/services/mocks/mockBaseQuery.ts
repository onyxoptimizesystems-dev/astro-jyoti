import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { config } from '@/utils/config';
import { isPaged, matchPath, MockHttpError, MockRoute } from './core';
import { astrologyRoutes } from './astrology';
import { authRoutes } from './auth';
import { healthRoutes } from './health';
import { homeRoutes } from './home';
import { palmRoutes } from './hastRekha';
import { prashnaRoutes } from './prashna';
import { rulesRoutes } from './rules';
import { samudrikRoutes } from './samudrik';
import { vastuRoutes } from './vastu';

const ROUTES: MockRoute[] = [
  ...authRoutes,
  ...homeRoutes,
  ...vastuRoutes,
  ...prashnaRoutes,
  ...samudrikRoutes,
  ...palmRoutes,
  ...astrologyRoutes,
  ...rulesRoutes,
  ...healthRoutes,
];

/** Mock data is plain JSON, so a JSON round-trip is a complete deep copy. */
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(() => resolve(), ms));

/**
 * Drop-in replacement for fetchBaseQuery: same args, same backend envelope
 * ({ success, data, meta }) and the same error shape, so screens and endpoint
 * files do not change when the real API is switched on.
 */
export const mockBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async args => {
  const req = typeof args === 'string' ? { url: args } : args;
  const method = (req.method ?? 'GET').toUpperCase() as MockRoute['method'];
  const [path, qs] = req.url.split('?');
  const query: Record<string, string> = {
    ...Object.fromEntries(new URLSearchParams(qs ?? '')),
    ...Object.fromEntries(Object.entries(req.params ?? {}).map(([k, v]) => [k, String(v)])),
  };

  // Writes feel snappier than reads; reads stay slow enough to see skeletons.
  await wait(method === 'GET' ? config.mockDelayMs : config.mockDelayMs * 0.6);

  for (const r of ROUTES) {
    if (r.method !== method) continue;
    const params = matchPath(r.path, path);
    if (!params) continue;
    try {
      const out = await r.handler({ params, query, body: req.body });
      const timestamp = new Date().toISOString();
      // Return copies: RTK Query deep-freezes cached data, which would otherwise
      // freeze the mock's in-memory "database" and break later writes.
      if (isPaged(out)) {
        return { data: { success: true, data: clone(out.items), meta: out.meta, timestamp } };
      }
      return { data: { success: true, data: clone(out ?? null), timestamp } };
    } catch (e) {
      const status = e instanceof MockHttpError ? e.status : 500;
      const message = e instanceof Error ? e.message : 'Mock handler failed';
      const code = e instanceof MockHttpError ? e.code : 'INTERNAL_SERVER_ERROR';
      return { error: { status, data: { success: false, error: { statusCode: status, code, message } } } };
    }
  }

  return {
    error: {
      status: 404,
      data: { success: false, error: { statusCode: 404, code: 'NOT_FOUND', message: `No mock for ${method} ${path}` } },
    },
  };
};
