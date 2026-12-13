import { useGetLalKitabMakaanQuery } from '@/services/api/modules/astrology';
import type { LkMakaanAnswers } from '@/services/api/modules/astrology';

/**
 * Lal Kitab makaan reading for the house answers given so far;
 * fetches nothing until `enabled` (the House section is open).
 */
export function useLalKitabMakaan(
  profileId: string,
  answers: LkMakaanAnswers,
  enabled: boolean,
) {
  return useGetLalKitabMakaanQuery(
    { profileId, ...answers },
    { skip: !enabled },
  );
}

export type LalKitabMakaanQuery = ReturnType<typeof useLalKitabMakaan>;
