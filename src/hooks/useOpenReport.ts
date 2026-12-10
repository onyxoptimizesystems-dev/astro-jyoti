import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { ROUTES } from '@/navigation/routes';
import type { ReportSummary } from '@/services/api/modules/reports';

/** Opens the right report screen for any module's report. */
export function useOpenReport() {
  const navigation = useNavigation();
  return useCallback(
    (r: ReportSummary) => {
      switch (r.module) {
        case 'vastu':
          return navigation.navigate(ROUTES.VASTU_ANALYSIS, {
            analysisId: r.targetId,
          });
        case 'prashna':
          return navigation.navigate(ROUTES.PRASHNA_ANSWER, {
            questionId: r.targetId,
          });
        case 'samudrik':
          return navigation.navigate(ROUTES.SAMUDRIK_REPORT, {
            reportId: r.targetId,
          });
        case 'hastRekha':
          return navigation.navigate(ROUTES.PALM_REPORT, {
            reportId: r.targetId,
          });
        case 'astrology':
          return navigation.navigate(ROUTES.KUNDALI, { profileId: r.targetId });
      }
    },
    [navigation],
  );
}
