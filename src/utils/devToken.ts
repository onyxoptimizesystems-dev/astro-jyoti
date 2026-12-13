/**
 * Development-only token for the local astro-backend, written by `npm run token:app` in
 * astro-backend (expires 2027-01-10). Used only in __DEV__ for the API paths in
 * config.liveApiPaths while the rest of the app runs on mocks. Never used in release builds.
 */
export const DEV_API_TOKEN: string | null = __DEV__ ? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwMDAwMDAwMC0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMGRlNzAiLCJyb2xlIjoidXNlciIsImlhdCI6MTc5Njk5MDI4MiwiZXhwIjoxNzk5NTgyMjgyLCJpc3MiOiJhc3Ryby1iYWNrZW5kIn0.TIlp77NSzEg_1054fbVqXLo-1j8FinkGVQNATKv0_xw' : null;
