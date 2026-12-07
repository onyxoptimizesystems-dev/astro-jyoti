import { Platform } from 'react-native';

/**
 * Core API (astro-backend, NestJS). The Android emulator reaches the host
 * machine at 10.0.2.2; the iOS simulator at localhost.
 */
const DEV_API_HOST =
  Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000';

export const config = {
  apiBaseUrl: __DEV__
    ? `${DEV_API_HOST}/api/v1`
    : 'https://api.vastujyoti.app/api/v1',
  /**
   * Serve requests from local mock data (except liveApiPaths in development). Auth and scans
   * have no backend yet. Must be false for a release build, or users get sample answers.
   */
  useMocks: true,
  /**
   * API paths served by the real backend even while `useMocks` is on (development only,
   * authenticated with DEV_API_TOKEN from `npm run token:app` in astro-backend).
   * Kundali and the home card's daily panchang (`/astrology/panchang`, covered by the
   * `/astrology/` prefix) need the backend: the mock cannot calculate a chart or today's tithi.
   * Prashna too: only the backend casts the chart for the moment the question is asked.
   */
  liveApiPaths: ['/astrology/', '/places', '/prashna/'] as readonly string[],
  /** Artificial latency for mocks, so loading skeletons are visible in development. */
  mockDelayMs: 900,
  requestTimeoutMs: 20_000,
} as const;
