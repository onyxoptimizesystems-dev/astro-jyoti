import { route } from './core';

export const healthRoutes = [
  route('GET', '/health', () => ({
    status: 'ok',
    info: { database: { status: 'up' } },
    error: {},
    details: { database: { status: 'up' } },
  })),
];
