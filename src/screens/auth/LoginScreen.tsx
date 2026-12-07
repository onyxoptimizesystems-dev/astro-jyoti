import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { ArrowRight, Phone } from 'lucide-react-native';
import { AppText, Button, Divider, errorMessage, FadeInView, Input, Screen } from '@/components/common';
import { Logo } from '@/images';
import { ROUTES } from '@/navigation/routes';
import type { AuthScreenProps } from '@/navigation/types';
import { useSendOtpMutation } from '@/services/api/modules/auth';
import { colors, spacing } from '@/utils/theme';

export function LoginScreen({ navigation }: AuthScreenProps<typeof ROUTES.LOGIN>) {
  const [phone, setPhone] = useState('');
  const [sendOtp, { isLoading, error }] = useSendOtpMutation();
  const valid = /^[6-9]\d{9}$/.test(phone);

  const submit = async () => {
    try {
      const res = await sendOtp({ phone: `91${phone}` }).unwrap();
      navigation.navigate(ROUTES.OTP, { phone, requestId: res.requestId });
    } catch {
      // shown below via `error`
    }
  };

  const comingSoon = (provider: string) =>
    Alert.alert(`${provider} sign-in`, `${provider} sign-in will be available soon. Please use your mobile number.`);

  return (
    <Screen
      safeTop
      keyboard
      footer={
        <Button title="Send OTP" iconRight={ArrowRight} onPress={submit} loading={isLoading} disabled={!valid} />
      }
    >
      <FadeInView style={styles.brand}>
        <Logo size={64} />
        <AppText variant="h1">Welcome</AppText>
        <AppText variant="body" color={colors.textSecondary}>
          Sign in with your mobile number. We will send a one-time code.
        </AppText>
      </FadeInView>

      <FadeInView index={1}>
        <Input
          label="Mobile number"
          prefix="+91"
          icon={Phone}
          value={phone}
          onChangeText={t => setPhone(t.replace(/\D/g, '').slice(0, 10))}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          placeholder="98765 43210"
          maxLength={10}
          returnKeyType="done"
          onSubmitEditing={() => valid && submit()}
          error={errorMessage(error)}
        />
      </FadeInView>

      <FadeInView index={2} style={styles.alt}>
        <View style={styles.orRow}>
          <View style={styles.flex}>
            <Divider />
          </View>
          <AppText variant="caption" color={colors.textMuted}>
            or continue with
          </AppText>
          <View style={styles.flex}>
            <Divider />
          </View>
        </View>
        <View style={styles.socialRow}>
          <Button title="Google" variant="outline" onPress={() => comingSoon('Google')} style={styles.flex} />
          <Button title="Apple" variant="outline" onPress={() => comingSoon('Apple')} style={styles.flex} />
        </View>
      </FadeInView>

      <AppText variant="caption" color={colors.textMuted} align="center">
        By continuing you agree to our Terms and Privacy Policy. Readings are for guidance only.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { gap: spacing.sm, marginTop: spacing.xl },
  alt: { gap: spacing.md },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  socialRow: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
});
