/** Tiny in-memory "server" used while backend endpoints are being built. */

export interface MockRequest {
  params: Record<string, string>;
  query: Record<string, string>;
  body: any;
}

export interface MockRoute {
  method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  /** Express-style path, e.g. /vastu/projects/:id */
  path: string;
  handler: (req: MockRequest) => unknown | Promise<unknown>;
}

export class MockHttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code = 'BAD_REQUEST',
  ) {
    super(message);
  }
}

const PAGE = Symbol('page');

export interface PagedResult<T> {
  [PAGE]: true;
  items: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

/** Return this from a handler to get a paginated envelope (data + meta). */
export function paged<T>(all: T[], query: Record<string, string>): PagedResult<T> {
  const page = Math.max(1, Number(query.page ?? 1));
  const limit = Math.max(1, Number(query.limit ?? 20));
  return {
    [PAGE]: true,
    items: all.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total: all.length, totalPages: Math.ceil(all.length / limit) },
  };
}

export const isPaged = (v: unknown): v is PagedResult<unknown> =>
  typeof v === 'object' && v !== null && PAGE in v;

export const route = (
  method: MockRoute['method'],
  path: string,
  handler: MockRoute['handler'],
): MockRoute => ({ method, path, handler });

let seq = 1000;
export const newId = (prefix: string) => `${prefix}_${(seq++).toString(36)}${Date.now().toString(36).slice(-4)}`;

export const daysAgo = (n: number, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
};

export function matchPath(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split('/').filter(Boolean);
  const a = path.split('/').filter(Boolean);
  if (p.length !== a.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(a[i]);
    else if (p[i] !== a[i]) return null;
  }
  return params;
}
