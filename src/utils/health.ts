/** Pure helpers for GET /health. */
import type { HealthCheck } from '@/services/api/modules/health/types';

export interface ServerStatus {
  label: string;
  tone: 'success' | 'warning' | 'danger' | 'neutral';
}

/** One badge for the server: checking, online, partly down (e.g. database) or unreachable. */
export function serverStatus(q: {
  data?: HealthCheck;
  isError: boolean;
  isFetching: boolean;
}): ServerStatus {
  if (q.isFetching && !q.data) return { label: 'Checking…', tone: 'neutral' };
  if (q.isError || !q.data) return { label: 'Unreachable', tone: 'danger' };
  if (q.data.status === 'ok') return { label: 'Online', tone: 'success' };
  const down = Object.entries(q.data.details)
    .filter(([, v]) => v.status === 'down')
    .map(([k]) => k);
  return {
    label: down.length ? `${down.join(', ')} down` : 'Degraded',
    tone: 'warning',
  };
}

/** Server status is an admin tool; other users never see or fetch it. */
export const canSeeServerStatus = (role?: string | null): boolean =>
  role === 'admin';
