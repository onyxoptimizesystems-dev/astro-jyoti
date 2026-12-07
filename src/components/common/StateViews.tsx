import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CloudOff, Inbox, LucideIcon } from 'lucide-react-native';
import { colors, radius, spacing } from '@/utils/theme';
import { AppText } from './AppText';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  color?: string;
}

export function EmptyState({
  title,
  message,
  icon: Icon = Inbox,
  actionLabel,
  onAction,
  color = colors.primary,
}: EmptyStateProps) {
  return (
    <View style={styles.box}>
      <View style={[styles.icon, { backgroundColor: colors.surfaceMuted }]}>
        <Icon size={28} color={color} />
      </View>
      <AppText variant="h3" align="center">
        {title}
      </AppText>
      {message && (
        <AppText variant="small" color={colors.textMuted} align="center">
          {message}
        </AppText>
      )}
      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} fullWidth={false} color={color} size="sm" />
      )}
    </View>
  );
}

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <EmptyState
      icon={CloudOff}
      title="Something went wrong"
      message={message ?? 'Please check your connection and try again.'}
      actionLabel={onRetry ? 'Try again' : undefined}
      onAction={onRetry}
      color={colors.danger}
    />
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.huge,
    paddingHorizontal: spacing.xl,
  },
  icon: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
});
