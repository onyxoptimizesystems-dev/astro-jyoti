import React, { useContext, useEffect, useState } from 'react';
import { StatusBar, StatusBarStyle } from 'react-native';
import { NavigationContext } from '@react-navigation/native';

/**
 * Status bar style for the focused screen only, so a dark hero's light icons
 * do not leak onto the next (light) screen. Also works outside a navigator
 * (e.g. the Register step), where it is always applied.
 */
export function FocusAwareStatusBar({ barStyle }: { barStyle: StatusBarStyle }) {
  const navigation = useContext(NavigationContext);
  const [focused, setFocused] = useState(navigation ? navigation.isFocused() : true);

  useEffect(() => {
    if (!navigation) return;
    const offFocus = navigation.addListener('focus', () => setFocused(true));
    const offBlur = navigation.addListener('blur', () => setFocused(false));
    return () => {
      offFocus();
      offBlur();
    };
  }, [navigation]);

  return focused ? <StatusBar barStyle={barStyle} animated /> : null;
}
