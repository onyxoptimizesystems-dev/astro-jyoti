import { useGetLalKitabCorrectionQuery } from '@/services/api/modules/astrology';
import type { LkCorrectionAnswers } from '@/services/api/modules/astrology';

/**
 * Lal Kitab chart check for the answers given so far;
 * fetches nothing until `enabled` (the Chart check section is open).
 */
export function useLalKitabCorrection(
  profileId: string,
  answers: LkCorrectionAnswers,
  enabled: boolean,
) {
  return useGetLalKitabCorrectionQuery(
    { profileId, ...answers },
    { skip: !enabled },
  );
}

export type LalKitabCorrectionQuery = ReturnType<typeof useLalKitabCorrection>;
