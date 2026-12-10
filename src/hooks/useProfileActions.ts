import { useCallback } from 'react';
import { Alert } from 'react-native';
import { errorMessage } from '@/components/common';
import {
  useDeleteBirthProfileMutation,
  useGetBirthProfilesQuery,
  useSetSelfProfileMutation,
} from '@/services/api/modules/astrology';

const fail = (e: Parameters<typeof errorMessage>[0]) =>
  Alert.alert('Something went wrong', errorMessage(e) ?? 'Please try again.');

/**
 * Edit / delete / "my chart" for one saved profile. Delete asks first and cannot be undone;
 * `onDeleted` runs after the server confirms (e.g. leave the screen).
 */
export function useProfileActions(profileId: string, onDeleted: () => void) {
  const profiles = useGetBirthProfilesQuery();
  const profile = profiles.data?.find(p => p.id === profileId);
  const [remove, removing] = useDeleteBirthProfileMutation();
  const [setSelf] = useSetSelfProfileMutation();

  const markSelf = useCallback(() => {
    setSelf(profileId).unwrap().catch(fail);
  }, [profileId, setSelf]);

  const confirmDelete = useCallback(() => {
    Alert.alert(
      'Delete this profile?',
      `${
        profile?.name ?? 'This profile'
      }'s birth details and chart will be removed for good. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            remove(profileId).unwrap().then(onDeleted).catch(fail);
          },
        },
      ],
    );
  }, [onDeleted, profile?.name, profileId, remove]);

  return {
    profile,
    isSelf: !!profile?.isSelf,
    markSelf,
    confirmDelete,
    deleting: removing.isLoading,
  };
}
