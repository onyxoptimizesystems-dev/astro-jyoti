import { useGetLalKitabRemediesQuery } from '@/services/api/modules/astrology';

/** Lal Kitab remedies for one profile; fetches nothing until `enabled` (a remedies section is open). */
export function useLalKitabRemedies(profileId: string, enabled: boolean) {
  return useGetLalKitabRemediesQuery(profileId, { skip: !enabled });
}

export type LalKitabRemediesQuery = ReturnType<typeof useLalKitabRemedies>;
