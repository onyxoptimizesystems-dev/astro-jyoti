import { useGetLalKitabQuery } from '@/services/api/modules/astrology';

/** Lal Kitab chart for one profile; fetches nothing until `enabled` (the Lal Kitab view is open). */
export function useLalKitab(profileId: string, enabled: boolean) {
  return useGetLalKitabQuery(profileId, { skip: !enabled });
}

export type LalKitabQuery = ReturnType<typeof useLalKitab>;
