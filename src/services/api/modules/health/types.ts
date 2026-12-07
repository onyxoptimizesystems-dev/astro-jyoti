/** Mirrors the @nestjs/terminus result of astro-backend GET /health. */
export type HealthIndicatorStatus = 'up' | 'down';

export interface HealthCheck {
  status: 'ok' | 'error' | 'shutting_down';
  info?: Record<string, { status: HealthIndicatorStatus; [key: string]: unknown }>;
  error?: Record<string, { status: HealthIndicatorStatus; [key: string]: unknown }>;
  details: Record<string, { status: HealthIndicatorStatus; [key: string]: unknown }>;
}
