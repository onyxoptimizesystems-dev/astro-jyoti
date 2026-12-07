import { baseApi } from '../../baseApi';
import { ApiEnvelope, unwrap } from '../../types';
import { DirectionInfo, EntrancePada, PlanTypeInfo, ZoneInfo } from './types';

/**
 * GET /vastu/reference/* — static reference lists (public). The app also bundles
 * them in src/data/vastu/reference.json for offline use.
 */
export const getVastuReferenceApi = baseApi.injectEndpoints({
  endpoints: build => ({
    /** GET /vastu/reference/directions — 8 directions + Brahmasthan with deity, planet and element. */
    getVastuDirections: build.query<DirectionInfo[], void>({
      query: () => '/vastu/reference/directions',
      transformResponse: (res: ApiEnvelope<DirectionInfo[]>) => unwrap(res),
      providesTags: [{ type: 'VastuReference', id: 'directions' }],
    }),
    /** GET /vastu/reference/zones — 16 zones of 22.5°. */
    getVastuZones: build.query<ZoneInfo[], void>({
      query: () => '/vastu/reference/zones',
      transformResponse: (res: ApiEnvelope<ZoneInfo[]>) => unwrap(res),
      providesTags: [{ type: 'VastuReference', id: 'zones' }],
    }),
    /** GET /vastu/reference/entrance-padas — 32 padas of the Vastu Purusha Mandala. */
    getVastuEntrancePadas: build.query<EntrancePada[], void>({
      query: () => '/vastu/reference/entrance-padas',
      transformResponse: (res: ApiEnvelope<EntrancePada[]>) => unwrap(res),
      providesTags: [{ type: 'VastuReference', id: 'padas' }],
    }),
    /** GET /vastu/reference/plan-types */
    getVastuPlanTypes: build.query<PlanTypeInfo[], void>({
      query: () => '/vastu/reference/plan-types',
      transformResponse: (res: ApiEnvelope<PlanTypeInfo[]>) => unwrap(res),
      providesTags: [{ type: 'VastuReference', id: 'planTypes' }],
    }),
    /** GET /vastu/reference/room-types */
    getVastuRoomTypes: build.query<string[], void>({
      query: () => '/vastu/reference/room-types',
      transformResponse: (res: ApiEnvelope<string[]>) => unwrap(res),
      providesTags: [{ type: 'VastuReference', id: 'roomTypes' }],
    }),
    /** GET /vastu/reference/fixture-types */
    getVastuFixtureTypes: build.query<string[], void>({
      query: () => '/vastu/reference/fixture-types',
      transformResponse: (res: ApiEnvelope<string[]>) => unwrap(res),
      providesTags: [{ type: 'VastuReference', id: 'fixtureTypes' }],
    }),
  }),
});

export const {
  useGetVastuDirectionsQuery,
  useGetVastuZonesQuery,
  useGetVastuEntrancePadasQuery,
  useGetVastuPlanTypesQuery,
  useGetVastuRoomTypesQuery,
  useGetVastuFixtureTypesQuery,
} = getVastuReferenceApi;
