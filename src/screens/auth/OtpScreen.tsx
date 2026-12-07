import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { AppText, Button, errorMessage, FadeInView, Header, InfoNote, OtpInput, Screen } from '@/components/common';
import { ROUTES } from '@/navigation/routes';
import type { AuthScreenProps } from '@/navigation/types';
import { useSendOtpMutation, useVerifyOtpMutation } from '@/services/api/modules/auth';
import { colors, spacing } from '@/utils/theme';

const RESEND_AFTER = 30;

export function OtpScreen({ route }: AuthScreenProps<typeof ROUTES.OTP>) {
  const { phone } = route.params;
  const [requestId, setRequestId] = useState(route.params.requestId);
  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(RESEND_AFTER);
  const [verifyOtp, verify] = useVerifyOtpMutation();
  const [sendOtp, resend] = useSendOtpMutation();

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const submit = (value = code) => {
    if (value.length === 6) verifyOtp({ requestId, code: value }).catch(() => undefined);
    // On success the root navigator switches to the app (session stored by the endpoint).
  };

  const onChange = (value: string) => {
    setCode(value);
    if (value.length === 6) submit(value);
  };

  const onResend = async () => {
    try {
      const res = await sendOtp({ phone: `91${phone}` }).unwrap();
      setRequestId(res.requestId);
      setSeconds(RESEND_AFTER);
      setCode('');
    } catch {
      // error shown below
    }
  };

  return (
    <Screen
      header={<Header />}
      keyboard
      footer={<Button title="Verify" onPress={() => submit()} loading={verify.isLoading} disabled={code.length !== 6} />}
    >
      <FadeInView style={styles.text}>
        <AppText variant="h1">Enter the code</AppText>
        <AppText variant="body" color={colors.textSecondary}>
          Sent by SMS to +91 {phone.slice(0, 5)} {phone.slice(5)}
        </AppText>
      </FadeInView>
      <FadeInView index={1}>
        <OtpInput value={code} onChange={onChange} error={verify.isError} />
      </FadeInView>
      {(verify.isError || resend.isError) && (
        <AppText variant="small" color={colors.danger}>
          {errorMessage(verify.error ?? resend.error)}
        </AppText>
      )}
      <Pressable disabled={seconds > 0 || resend.isLoading} onPress={onResend} accessibilityRole="button">
        <AppText variant="small" weight="700" color={seconds > 0 ? colors.textMuted : colors.accentDark}>
          {seconds > 0 ? `Resend code in 0:${String(seconds).padStart(2, '0')}` : 'Resend code'}
        </AppText>
      </Pressable>
      {__DEV__ && <InfoNote text="Demo mode: any 6 digits work. 000000 shows the error state." />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { gap: spacing.sm },
});
