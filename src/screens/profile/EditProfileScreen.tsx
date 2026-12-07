import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Mail, UserRound } from 'lucide-react-native';
import { AppText, Button, ChipGroup, errorMessage, Header, Input, Screen } from '@/components/common';
import { selectUser, useAppDispatch, useAppSelector } from '@/redux/hooks';
import { Language, setLanguage } from '@/redux/slices/appSlice';
import { useUpdateProfileMutation } from '@/services/api/modules/profile';
import { colors, spacing } from '@/utils/theme';

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
] as const;

export function EditProfileScreen() {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [language, setLang] = useState<Language>(user?.language ?? 'en');
  const [update, { isLoading, error }] = useUpdateProfileMutation();

  const valid = name.trim().length >= 2 && (!email || /^\S+@\S+\.\S+$/.test(email));

  const save = async () => {
    try {
      await update({ name: name.trim(), email: email || null, language }).unwrap();
      dispatch(setLanguage(language));
      navigation.goBack();
    } catch {
      // shown below
    }
  };

  return (
    <Screen
      header={<Header title="Edit profile" />}
      keyboard
      footer={<Button title="Save changes" onPress={save} loading={isLoading} disabled={!valid} />}
    >
      <View style={styles.form}>
        <Input label="Full name" icon={UserRound} value={name} onChangeText={setName} autoCapitalize="words" />
        <Input label="Email" icon={Mail} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <AppText variant="caption" color={colors.textSecondary}>
          Report language
        </AppText>
        <ChipGroup options={LANGUAGES} value={language} onChange={setLang} />
        {error && (
          <AppText variant="small" color={colors.danger}>
            {errorMessage(error)}
          </AppText>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.lg } });
