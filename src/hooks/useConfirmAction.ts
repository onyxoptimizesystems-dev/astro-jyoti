import { useCallback } from 'react';
import { Alert } from 'react-native';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel: string;
  /** Red, destructive button (delete). */
  destructive?: boolean;
  onConfirm: () => void;
}

/** Native "are you sure?" dialog before an irreversible action. */
export function useConfirmAction() {
  return useCallback(
    ({
      title,
      message,
      confirmLabel,
      destructive = true,
      onConfirm,
    }: ConfirmOptions) => {
      Alert.alert(title, message, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: confirmLabel,
          style: destructive ? 'destructive' : 'default',
          onPress: onConfirm,
        },
      ]);
    },
    [],
  );
}
