import React, { useRef } from 'react';
import { Pressable, StyleSheet, TextInput, TextInputInstance, View } from 'react-native';
import { colors, radius, spacing } from '@/utils/theme';
import { AppText } from './AppText';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: boolean;
  autoFocus?: boolean;
}

/** One hidden input drives the boxes — works with SMS autofill on both platforms. */
export function OtpInput({ value, onChange, length = 6, error, autoFocus = true }: OtpInputProps) {
  const ref = useRef<TextInputInstance>(null);
  const digits = value.split('');

  return (
    <Pressable onPress={() => ref.current?.focus()} accessibilityLabel="One-time password">
      <View style={styles.row}>
        {Array.from({ length }).map((_, i) => {
          const active = i === Math.min(value.length, length - 1);
          return (
            <View
              key={i}
              style={[
                styles.box,
                active && styles.active,
                error && styles.error,
                !!digits[i] && styles.filled,
              ]}
            >
              <AppText variant="h2">{digits[i] ?? ''}</AppText>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={ref}
        value={value}
        onChangeText={t => onChange(t.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus={autoFocus}
        maxLength={length}
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  box: {
    flex: 1,
    aspectRatio: 0.85,
    maxWidth: 54,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: { borderColor: colors.primary },
  filled: { backgroundColor: colors.primaryLight, borderColor: colors.primaryLight },
  error: { borderColor: colors.danger },
  hidden: { position: 'absolute', opacity: 0, width: 1, height: 1 },
});
