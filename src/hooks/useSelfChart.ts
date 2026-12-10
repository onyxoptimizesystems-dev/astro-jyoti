import { useCallback } from 'react';
import { Alert } from 'react-native';
import { errorMessage } from '@/components/common';
import {
  useGetBirthProfilesQuery,
  useGetKundaliQuery,
  useSetSelfProfileMutation,
} from '@/services/api/modules/astrology';
import { selfState } from '@/utils/selfChart';

/** The user's own chart for Home: which profile it is, its kundali, and a way to choose one. */
export function useSelfChart() {
  const profiles = useGetBirthProfilesQuery();
  const state = profiles.data ? selfState(profiles.data) : null;
  const selfId = state?.kind === 'self' ? state.profile.id : undefined;
  const kundali = useGetKundaliQuery(selfId ?? '', { skip: !selfId });
  const [setSelf] = useSetSelfProfileMutation();

  /** Asks which saved profile is the user's own and marks it. */
  const choose = useCallback(() => {
    const list = profiles.data ?? [];
    Alert.alert('Which chart is yours?', 'Home will show its running dasha.', [
      ...list.map(p => ({
        text: p.name,
        onPress: () => {
          setSelf(p.id)
            .unwrap()
            .catch((e: Parameters<typeof errorMessage>[0]) =>
              Alert.alert(
                'Could not save',
                errorMessage(e) ?? 'Please try again.',
              ),
            );
        },
      })),
      { text: 'Cancel', style: 'cancel' as const },
    ]);
  }, [profiles.data, setSelf]);

  return { profiles, state, kundali, choose };
}
