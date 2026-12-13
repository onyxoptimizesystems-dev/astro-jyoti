import { useGetLalKitabMindQuery } from '@/services/api/modules/astrology';

/** Lal Kitab mind profile; fetches nothing until `enabled` (the Mind section is open). */
export function useLalKitabMind(profileId: string, enabled: boolean) {
  return useGetLalKitabMindQuery(profileId, { skip: !enabled });
}

export type LalKitabMindQuery = ReturnType<typeof useLalKitabMind>;
