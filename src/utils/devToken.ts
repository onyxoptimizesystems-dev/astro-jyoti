/**
 * Development-only token for the local astro-backend, written by `npm run token:app` in
 * astro-backend (expires 2027-01-10). Used only in __DEV__ for the API paths in
 * config.liveApiPaths while the rest of the app runs on mocks. Never used in release builds.
 */
export const DEV_API_TOKEN: string | null = __DEV__ ? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwMDAwMDAwMC0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMGRlNzAiLCJyb2xlIjoidXNlciIsImlhdCI6MTc5Njk2NzgzMiwiZXhwIjoxNzk5NTU5ODMyLCJpc3MiOiJhc3Ryby1iYWNrZW5kIn0.sBevtxahlw__7GnxbyP_Nt_9gdZnjCgfs-6_VTZYzOQ' : null;
