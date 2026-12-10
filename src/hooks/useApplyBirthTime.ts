import { useCallback } from 'react';
import { Alert } from 'react-native';
import { errorMessage } from '@/components/common';
import { useUpdateBirthProfileMutation } from '@/services/api/modules/astrology';
import { dateTimeOf } from '@/utils/kpRectify';

/**
 * Saves a suggested birth time on the profile, after asking. Every chart is recomputed from
 * it; the old time can be put back from Edit.
 */
export function useApplyBirthTime(profileId: string) {
  const [update, state] = useUpdateBirthProfileMutation();
  const apply = useCallback(
    (from: string, to: string) => {
      Alert.alert(
        'Change the birth time?',
        `${dateTimeOf(from)} → ${dateTimeOf(
          to,
        )}\n\nEvery chart and reading will be worked out again from the new time. You can change it back from Edit.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Change',
            onPress: () => {
              update({ id: profileId, birthDateTime: to })
                .unwrap()
                .then(() => Alert.alert('Birth time saved', dateTimeOf(to)))
                .catch(e =>
                  Alert.alert(
                    'Something went wrong',
                    errorMessage(e) ?? 'Please try again.',
                  ),
                );
            },
          },
        ],
      );
    },
    [profileId, update],
  );
  return {
    apply,
    saving: state.isLoading,
    savingTime: state.originalArgs?.birthDateTime,
  };
}
