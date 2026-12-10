import { useCallback } from 'react';
import { Alert, Linking } from 'react-native';
import { errorMessage } from '@/components/common';
import {
  ReportLang,
  useCreateReportLinkMutation,
} from '@/services/api/modules/astrology';
import { config } from '@/utils/config';
import { REPORT_LANG_CHOICES } from '@/utils/selfChart';

/**
 * Opens the kundali PDF in the system browser (Safari shows it with Share / Save to Files).
 * The server signs a 10-minute link, so no access token leaves the app. `open()` first asks
 * for English or Hindi; `openIn(lang)` skips the question.
 */
export function useOpenKundaliPdf(profileId: string) {
  const [createLink, { isLoading }] = useCreateReportLinkMutation();
  const openIn = useCallback(
    async (lang: ReportLang) => {
      const result = await createLink({ profileId, lang });
      if ('error' in result) {
        Alert.alert(
          'Report not available',
          errorMessage(result.error) ?? 'Please try again.',
        );
        return;
      }
      await Linking.openURL(`${config.apiBaseUrl}${result.data.path}`);
    },
    [createLink, profileId],
  );
  const open = useCallback(() => {
    Alert.alert('Kundali PDF', 'Choose the report language · भाषा चुनें', [
      ...REPORT_LANG_CHOICES.map(c => ({
        text: c.label,
        onPress: () => {
          openIn(c.value);
        },
      })),
      { text: 'Cancel', style: 'cancel' as const },
    ]);
  }, [openIn]);
  return { open, openIn, isLoading };
}
