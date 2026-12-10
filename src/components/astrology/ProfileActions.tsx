import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Pencil, Star, Trash2 } from 'lucide-react-native';
import { IconButton } from '@/components/common';
import { colors, spacing } from '@/utils/theme';

const ON_DARK = 'rgba(255,255,255,0.14)';

interface ProfileActionsProps {
  isSelf: boolean;
  onSelf: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/** Kundali header: mark as my chart, edit birth details, delete the profile. */
export function ProfileActions({
  isSelf,
  onSelf,
  onEdit,
  onDelete,
}: ProfileActionsProps) {
  return (
    <View style={styles.row}>
      <IconButton
        icon={Star}
        accessibilityLabel={isSelf ? 'This is your chart' : 'Set as my chart'}
        onPress={onSelf}
        disabled={isSelf}
        color={isSelf ? colors.gold : colors.textOnDark}
        background={ON_DARK}
        size={36}
      />
      <IconButton
        icon={Pencil}
        accessibilityLabel="Edit birth details"
        onPress={onEdit}
        color={colors.textOnDark}
        background={ON_DARK}
        size={36}
      />
      <IconButton
        icon={Trash2}
        accessibilityLabel="Delete this profile"
        onPress={onDelete}
        color={colors.textOnDark}
        background={ON_DARK}
        size={36}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
});
