import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector } from '@/redux/hooks';
import { LoginScreen, OnboardingScreen, OtpScreen } from '@/screens/auth';
import { fadeScreen, stackDefaults } from './options';
import { ROUTES } from './routes';
import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  const onboarded = useAppSelector(s => s.auth.onboarded);
  return (
    <Stack.Navigator
      screenOptions={stackDefaults}
      initialRouteName={onboarded ? ROUTES.LOGIN : ROUTES.ONBOARDING}
    >
      <Stack.Screen
        name={ROUTES.ONBOARDING}
        component={OnboardingScreen}
        options={fadeScreen}
      />
      <Stack.Screen
        name={ROUTES.LOGIN}
        component={LoginScreen}
        options={fadeScreen}
      />
      <Stack.Screen name={ROUTES.OTP} component={OtpScreen} />
    </Stack.Navigator>
  );
}
