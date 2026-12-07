import { useCallback } from 'react';
import { Alert, Linking } from 'react-native';
import { errorMessage } from '@/components/common';
import { useCreateReportLinkMutation } from '@/services/api/modules/astrology';
import { config } from '@/utils/config';

/**
 * Opens the kundali PDF in the system browser (Safari shows it with Share / Save to Files).
 * The server signs a 10-minute link, so no access token leaves the app.
 */
export function useOpenKundaliPdf(profileId: string) {
  const [createLink, { isLoading }] = useCreateReportLinkMutation();
  const open = useCallback(async () => {
    const result = await createLink(profileId);
    if ('error' in result) {
      Alert.alert(
        'Report not available',
        errorMessage(result.error) ?? 'Please try again.',
      );
      return;
    }
    await Linking.openURL(`${config.apiBaseUrl}${result.data.path}`);
  }, [createLink, profileId]);
  return { open, isLoading };
}
