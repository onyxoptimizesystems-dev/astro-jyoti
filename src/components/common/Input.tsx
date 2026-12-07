import React, { forwardRef, useState } from 'react';
import { StyleSheet, TextInput, TextInputInstance, TextInputProps, View } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '@/utils/theme';
import { AppText } from './AppText';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  icon?: LucideIcon;
  /** Fixed text before the input, e.g. "+91". */
  prefix?: string;
}

export const Input = forwardRef<TextInputInstance, InputProps>(function InputField(
  { label, error, hint, icon: Icon, prefix, style, multiline, onFocus, onBlur, ...rest },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;

  return (
    <View style={styles.wrapper}>
      {label && (
        <AppText variant="caption" color={colors.textSecondary}>
          {label}
        </AppText>
      )}
      <View style={[styles.field, { borderColor }, multiline && styles.multiline]}>
        {Icon && <Icon size={18} color={focused ? colors.primary : colors.textMuted} />}
        {prefix && (
          <AppText variant="bodyStrong" color={colors.textSecondary}>
            {prefix}
          </AppText>
        )}
        <TextInput
          ref={ref}
          {...rest}
          multiline={multiline}
          placeholderTextColor={colors.textMuted}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.inputMultiline, style]}
        />
      </View>
      {(error || hint) && (
        <AppText variant="caption" color={error ? colors.danger : colors.textMuted}>
          {error ?? hint}
        </AppText>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 50,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    backgroundColor: colors.surface,
  },
  multiline: { alignItems: 'flex-start', paddingVertical: spacing.sm },
  input: { flex: 1, ...typography.body, color: colors.text, paddingVertical: spacing.sm },
  inputMultiline: { minHeight: 96, textAlignVertical: 'top' },
});
