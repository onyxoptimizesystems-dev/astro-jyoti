import { useGetLalKitabPredictionsQuery } from '@/services/api/modules/astrology';

/** Lal Kitab readings for one profile; fetches nothing until `enabled` (a reading section is open). */
export function useLalKitabPredictions(profileId: string, enabled: boolean) {
  return useGetLalKitabPredictionsQuery(profileId, { skip: !enabled });
}

export type LalKitabPredictionsQuery = ReturnType<typeof useLalKitabPredictions>;
