import { useGetLalKitabLifeQuery } from '@/services/api/modules/astrology';

/** Lal Kitab combinations and life areas; fetches nothing until `enabled` (one of those sections is open). */
export function useLalKitabLife(profileId: string, enabled: boolean) {
  return useGetLalKitabLifeQuery(profileId, { skip: !enabled });
}

export type LalKitabLifeQuery = ReturnType<typeof useLalKitabLife>;
