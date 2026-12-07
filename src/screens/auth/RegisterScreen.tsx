import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Mail, UserRound } from 'lucide-react-native';
import { AppText, Button, ChipGroup, errorMessage, FadeInView, Input, Screen } from '@/components/common';
import { useAppDispatch } from '@/redux/hooks';
import { Language, setLanguage } from '@/redux/slices/appSlice';
import { useRegisterMutation } from '@/services/api/modules/auth';
import { colors, spacing } from '@/utils/theme';

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
] as const;

/** First login only: name and language. Rendered by the root navigator (no back stack). */
export function RegisterScreen() {
  const dispatch = useAppDispatch();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [language, setLang] = useState<Language>('en');
  const [register, { isLoading, error }] = useRegisterMutation();

  const nameValid = name.trim().length >= 2;
  const emailValid = !email || /^\S+@\S+\.\S+$/.test(email);

  const submit = () => {
    dispatch(setLanguage(language));
    register({ name: name.trim(), language, email: email || undefined }).catch(() => undefined);
  };

  return (
    <Screen
      safeTop
      keyboard
      footer={<Button title="Continue" onPress={submit} loading={isLoading} disabled={!nameValid || !emailValid} />}
    >
      <FadeInView style={styles.text}>
        <AppText variant="h1">Tell us about you</AppText>
        <AppText variant="body" color={colors.textSecondary}>
          Your name appears on your reports.
        </AppText>
      </FadeInView>
      <FadeInView index={1} style={styles.form}>
        <Input label="Full name" icon={UserRound} value={name} onChangeText={setName} placeholder="e.g. Aarav Sharma" autoCapitalize="words" textContentType="name" />
        <Input
          label="Email (optional)"
          icon={Mail}
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          error={emailValid ? undefined : 'Enter a valid email'}
        />
        <AppText variant="caption" color={colors.textSecondary}>
          Report language
        </AppText>
        <ChipGroup options={LANGUAGES} value={language} onChange={setLang} />
      </FadeInView>
      {error && (
        <AppText variant="small" color={colors.danger}>
          {errorMessage(error)}
        </AppText>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { gap: spacing.sm },
  form: { gap: spacing.lg },
});
