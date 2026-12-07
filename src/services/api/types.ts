/** Envelope returned by astro-backend for every success response. */
export interface ApiEnvelope<T> {
  success: true;
  data: T;
  meta?: PageMeta;
  timestamp: string;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Page<T> {
  items: T[];
  meta: PageMeta;
}

export interface ApiErrorBody {
  success: false;
  error: { statusCode: number; code: string; message: string; details?: unknown };
}

/** Unwrap `{ success, data }` → `data`. */
export const unwrap = <T>(res: ApiEnvelope<T>): T => res.data;

/** Unwrap a paginated envelope → `{ items, meta }`. */
export const unwrapPage = <T>(res: ApiEnvelope<T[]>): Page<T> => ({
  items: res.data,
  meta: res.meta ?? { page: 1, limit: res.data.length, total: res.data.length, totalPages: 1 },
});

export interface PageArgs {
  page?: number;
  limit?: number;
}
