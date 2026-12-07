import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import {
  DefaultTheme,
  NavigationContainer,
  Theme,
} from '@react-navigation/native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useMinimumDelay } from '@/hooks/useMinimumDelay';
import { selectAuth, useAppDispatch, useAppSelector } from '@/redux/hooks';
import { hydrateSession } from '@/redux/slices/authSlice';
import { RegisterScreen, SplashScreen } from '@/screens/auth';
import { useGetMeQuery } from '@/services/api/modules/auth';
import { colors } from '@/utils/theme';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

const theme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

/**
 * Decides which app to show:
 *   checking session / loading user → Splash
 *   no token                        → Auth (onboarding, login, OTP)
 *   token but no name yet           → Register (first login)
 *   otherwise                       → Main (tabs + modules)
 * Each switch cross-fades.
 */
export function RootNavigator() {
  const dispatch = useAppDispatch();
  const { status, token, user } = useAppSelector(selectAuth);
  const splashDone = useMinimumDelay(1200);

  useEffect(() => {
    dispatch(hydrateSession());
  }, [dispatch]);

  // Restore the user profile when the app starts with a saved token.
  const me = useGetMeQuery(undefined, { skip: !token || !!user });

  let content: React.ReactNode;
  let key: string;
  if (
    status === 'checking' ||
    !splashDone ||
    (token && !user && me.isLoading)
  ) {
    key = 'splash';
    content = <SplashScreen />;
  } else if (!token) {
    key = 'auth';
    content = <AuthNavigator />;
  } else if (!user?.name) {
    key = 'register';
    content = <RegisterScreen />;
  } else {
    key = 'main';
    content = <MainNavigator />;
  }

  return (
    <NavigationContainer theme={theme}>
      <Animated.View
        key={key}
        style={styles.flex}
        entering={FadeIn.duration(260)}
      >
        {content}
      </Animated.View>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
